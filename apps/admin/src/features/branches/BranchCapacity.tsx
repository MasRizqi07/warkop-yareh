'use client';

import { useState } from 'react';
import { useUnsavedChanges } from '@/features/reality/use-reality-resource';
import {
  getBranches,
  updateBranch,
  type BranchRecord,
} from '@/lib/operations-api';
import {
  Notice,
  fieldClass,
  primaryButtonClass,
} from '@/components/management/page-kit';

export function BranchCapacity({
  branch,
  editable,
}: {
  branch: BranchRecord;
  editable: boolean;
}) {
  const [current, setCurrent] = useState(branch.capacity);
  const [draft, setDraft] = useState(String(branch.capacity ?? ''));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const dirty = draft !== String(current ?? '');
  useUnsavedChanges(dirty);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!editable || busy) return;
    const capacity = Number(draft);
    if (!draft.trim() || !Number.isSafeInteger(capacity) || capacity < 0)
      return setError('Masukkan kapasitas dalam bilangan bulat, minimal nol.');
    setBusy(true);
    setError('');
    setSaved(false);
    try {
      await updateBranch(branch.id, {
        capacity,
        expectedCapacity: current ?? null,
      });
      const fresh = (await getBranches()).find((item) => item.id === branch.id);
      if (fresh?.capacity !== capacity)
        throw new Error(
          'Kapasitas terbaru berbeda. Muat ulang sebelum mencoba lagi.'
        );
      setCurrent(capacity);
      setDraft(String(capacity));
      setSaved(true);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Kapasitas belum dapat dikonfirmasi. Muat ulang halaman.'
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="space-y-3 border-t border-border-subtle py-4">
      <h2 className="font-bold">{branch.name}</h2>
      <p className="text-sm text-text-secondary">
        {branch.address}, {branch.city}
      </p>
      <dl className="space-y-1 text-sm">
        <div className="flex justify-between gap-3">
          <dt>Hari kerja</dt>
          <dd>{branch.weekdayHours || 'Belum diisi'}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Akhir pekan</dt>
          <dd>{branch.weekendHours || 'Belum diisi'}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Kapasitas</dt>
          <dd>{current ?? 'Belum diisi'}</dd>
        </div>
      </dl>
      {editable && (
        <form
          onSubmit={save}
          className="grid grid-cols-[1fr_auto] items-center gap-3"
        >
          <label
            htmlFor={'capacity-' + branch.id}
            className="col-span-2 text-sm"
          >
            Kapasitas baru
          </label>
          <input
            id={'capacity-' + branch.id}
            type="number"
            required
            min={0}
            step={1}
            className={fieldClass}
            aria-label={branch.name + ' capacity'}
            disabled={busy}
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              setSaved(false);
              setError('');
            }}
          />
          <button type="submit" className={primaryButtonClass} disabled={busy}>
            {busy ? 'Menyimpan…' : 'Save'}
          </button>
        </form>
      )}
      {error && <Notice tone="error">{error}</Notice>}
      {saved && (
        <Notice tone="success">{branch.name} capacity persisted.</Notice>
      )}
    </article>
  );
}
