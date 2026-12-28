'use client';

import { useState } from 'react';
import {
  createCampaign,
  dispatchCampaign,
  getCampaigns,
  getMarketingProviderStatus,
  getOperationalBranchScope,
  testCampaign,
  updateCampaign,
  type CampaignInput,
  type MarketingCampaign,
} from '@/lib/operations-api';
import {
  DataPanel,
  Notice,
  PageHeading,
  fieldClass,
  formatDateTime,
  primaryButtonClass,
  secondaryButtonClass,
  useAsyncResource,
} from '@/components/management/page-kit';
import { useUnsavedChanges } from '@/features/reality/use-reality-resource';
import {
  audiences,
  draftFor,
  editable,
  objectives,
} from '@/features/marketing/draft';

async function loadPage(page: number) {
  const [scope, history, provider] = await Promise.all([
    getOperationalBranchScope(),
    getCampaigns({ page, limit: 20 }),
    getMarketingProviderStatus(),
  ]);
  return { scope, history, configured: provider.configured };
}

export default function Marketing() {
  const [page, setPage] = useState(1);
  const resource = useAsyncResource(() => loadPage(page), page);
  const [version, setVersion] = useState<MarketingCampaign>();
  const [draft, setDraft] = useState<CampaignInput>(() => draftFor());
  const [phone, setPhone] = useState('');
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{
    tone: 'success' | 'error';
    text: string;
  }>();
  useUnsavedChanges(dirty);
  const data = resource.data;
  const canSend =
    !!version && editable(version) && data?.configured && !dirty && !busy;
  function change(values: Partial<CampaignInput>) {
    setDirty(true);
    setNotice(undefined);
    setDraft((previous) => ({ ...previous, ...values }));
  }
  function edit(campaign?: MarketingCampaign) {
    if (dirty && !window.confirm('Buang perubahan yang belum disimpan?'))
      return;
    setVersion(campaign);
    setDraft(draftFor(campaign));
    setDirty(false);
    setNotice(undefined);
    setPhone('');
    document.getElementById('campaign-name')?.focus();
  }
  async function run(action: 'save' | 'test' | 'dispatch') {
    if (busy || !data) return;
    if (
      action !== 'save' &&
      (!canSend ||
        !version ||
        !window.confirm(
          action === 'test'
            ? 'Kirim pesan uji ke nomor yang telah memberi izin?'
            : 'Kirim kampanye tersimpan ke penerima yang memberi izin dalam cakupan cabang ini?'
        ))
    )
      return;
    setBusy(true);
    setNotice(undefined);
    try {
      if (action === 'save') {
        const payload = {
          ...draft,
          name: draft.name.trim(),
          message: draft.message.trim(),
          branchId: data.scope.canViewAllBranches
            ? draft.branchId
            : (data.scope.user.branchId ?? undefined),
        };
        if (payload.name.length < 3 || payload.message.length < 10)
          throw new Error('Isi nama minimal 3 dan pesan minimal 10 karakter.');
        const saved = version
          ? await updateCampaign(version.id, {
              ...payload,
              expectedUpdatedAt: version.updatedAt,
            })
          : await createCampaign(payload);
        setVersion(saved);
        setDirty(false);
        const readBack = await getCampaigns({ limit: 20 });
        if (
          readBack.data.some(
            (row) => row.id === saved.id && row.updatedAt === saved.updatedAt
          )
        ) {
          setNotice({
            tone: 'success',
            text: 'Draft persisted and reloaded from the API.',
          });
        } else {
          setNotice({
            tone: 'success',
            text: 'Draf tersimpan. Muat ulang riwayat untuk memeriksa versi terbaru.',
          });
        }
        setPage(1);
      } else if (action === 'test' && version) {
        await testCampaign(version.id, phone.trim());
        setNotice({
          tone: 'success',
          text: 'Penyedia menerima permintaan pesan uji.',
        });
      } else if (version) {
        const result = await dispatchCampaign(version.id);
        setVersion(result);
        setNotice({
          tone: result.status === 'FAILED' ? 'error' : 'success',
          text:
            'Status pengiriman ' +
            result.status +
            '. Muat ulang untuk melihat hasil.',
        });
      }
      await resource.reload();
    } catch (reason) {
      setNotice({
        tone: 'error',
        text:
          reason instanceof Error
            ? reason.message
            : 'Permintaan gagal. Periksa riwayat sebelum mengulangi.',
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-8">
      <PageHeading
        title="Kampanye WhatsApp"
        description="Periksa sasaran dan pesan sebelum mengirim ke pelanggan yang memberi izin."
        actions={
          <button
            className={secondaryButtonClass}
            disabled={busy || resource.loading}
            onClick={() => void resource.reload()}
          >
            Muat ulang
          </button>
        }
      />
      {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}
      <DataPanel
        error={resource.error}
        loading={resource.loading}
        empty={!data}
        onRetry={resource.reload}
      >
        {data && (
          <div className="grid items-start gap-8 xl:grid-cols-[1.2fr_1fr]">
            <section className="space-y-6">
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void run('save');
                }}
              >
                <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
                  <legend className="mb-4 text-xl font-bold">
                    {version ? 'Sunting draf' : 'Draf baru'}
                  </legend>
                  <label className="sm:col-span-2">
                    Campaign name
                    <input
                      className={fieldClass}
                      id="campaign-name"
                      value={draft.name}
                      onChange={(e) => change({ name: e.target.value })}
                      required
                      minLength={3}
                      maxLength={160}
                    />
                  </label>
                  <label>
                    Tujuan
                    <select
                      value={draft.objective}
                      className={fieldClass}
                      onChange={(e) => change({ objective: e.target.value })}
                    >
                      {Object.entries(objectives).map(([key, label]) => (
                        <option key={key} value={key}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Penerima
                    <select
                      value={draft.audience}
                      className={fieldClass}
                      onChange={(e) => change({ audience: e.target.value })}
                    >
                      {Object.entries(audiences).map(([key, label]) => (
                        <option key={key} value={key}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="sm:col-span-2">
                    Cabang
                    <select
                      className={fieldClass}
                      value={draft.branchId ?? ''}
                      onChange={(e) =>
                        change({ branchId: e.target.value || undefined })
                      }
                    >
                      <option value="">
                        {data.scope.canViewAllBranches
                          ? 'Semua cabang'
                          : 'Cabang penugasan'}
                      </option>
                      {data.scope.branches.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Diskon (%)
                    <input
                      type="number"
                      className={fieldClass}
                      value={draft.discountPercent}
                      required
                      min={0}
                      max={100}
                      onChange={(e) =>
                        change({ discountPercent: Number(e.target.value) })
                      }
                    />
                  </label>
                  <label>
                    Berlaku (jam)
                    <input
                      type="number"
                      className={fieldClass}
                      value={draft.expiresInHours}
                      required
                      min={1}
                      max={720}
                      onChange={(e) =>
                        change({ expiresInHours: Number(e.target.value) })
                      }
                    />
                  </label>
                  <label className="sm:col-span-2">
                    Pesan
                    <textarea
                      rows={4}
                      className={fieldClass}
                      required
                      minLength={10}
                      maxLength={1000}
                      value={draft.message}
                      onChange={(e) => change({ message: e.target.value })}
                    />
                  </label>
                  <button
                    type="submit"
                    className={primaryButtonClass}
                    disabled={!!version && !editable(version)}
                  >
                    Save draft
                  </button>
                  <button
                    type="button"
                    className={secondaryButtonClass}
                    onClick={() => edit()}
                  >
                    Draf baru
                  </button>
                </fieldset>
              </form>
              {data.configured ? (
                <fieldset
                  disabled={!canSend}
                  className="grid gap-3 border-t border-border-subtle pt-4"
                >
                  <label>
                    Nomor uji berizin
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className={fieldClass}
                    />
                  </label>
                  <button
                    className={secondaryButtonClass}
                    disabled={!phone.trim()}
                    onClick={() => void run('test')}
                  >
                    Kirim pesan uji
                  </button>
                  <button
                    className={primaryButtonClass}
                    onClick={() => void run('dispatch')}
                  >
                    Kirim kampanye tersimpan
                  </button>
                </fieldset>
              ) : (
                <Notice>
                  Penyedia WhatsApp belum dikonfigurasi. Draf tetap dapat
                  disimpan.
                </Notice>
              )}
            </section>
            <section className="rounded-xl border border-border-subtle bg-surface-card p-5">
              <h2 className="text-xl font-bold">Riwayat kampanye</h2>
              {!data.history.data.length && (
                <p className="mt-4">Belum ada kampanye. Simpan draf pertama.</p>
              )}
              <ul className="divide-y divide-border-subtle">
                {data.history.data.map((row) => (
                  <li
                    key={row.id}
                    data-testid={'campaign-row-' + row.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-4"
                  >
                    <div>
                      <strong>{row.name}</strong>
                      <p className="text-sm">
                        {row.status} · {formatDateTime(row.updatedAt)} WIB
                      </p>
                      <p className="text-sm text-text-secondary">
                        {row.recipientCount} penerima · {row._count.deliveries}{' '}
                        catatan pengiriman
                      </p>
                    </div>
                    {editable(row) && (
                      <button
                        className={secondaryButtonClass}
                        disabled={busy}
                        onClick={() => edit(row)}
                      >
                        Sunting
                      </button>
                    )}
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-2">
                {page > 1 && (
                  <button
                    disabled={busy}
                    className={secondaryButtonClass}
                    onClick={() => setPage(page - 1)}
                  >
                    Sebelumnya
                  </button>
                )}
                {data.history.meta.hasNext && (
                  <button
                    disabled={busy}
                    className={secondaryButtonClass}
                    onClick={() => setPage(page + 1)}
                  >
                    Berikutnya
                  </button>
                )}
              </div>
            </section>
          </div>
        )}
      </DataPanel>
    </div>
  );
}
