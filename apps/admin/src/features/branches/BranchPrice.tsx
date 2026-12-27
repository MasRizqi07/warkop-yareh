'use client';

import { useState } from 'react';
import {
  getBranchProducts,
  updateBranchProduct,
  type BranchProductRecord,
} from '@/lib/operations-api';
import { useUnsavedChanges } from '@/features/reality/use-reality-resource';
import {
  Notice,
  fieldClass,
  secondaryButtonClass,
} from '@/components/management/page-kit';

export function BranchPrice({
  item,
  editable,
}: {
  item: BranchProductRecord;
  editable: boolean;
}) {
  const [record, setRecord] = useState(item);
  const [draft, setDraft] = useState(String(item.priceOverride ?? ''));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const dirty = draft !== String(record.priceOverride ?? '');
  useUnsavedChanges(dirty);
  const label = item.product.name + ' price at ' + item.branch.name;

  async function save(action: 'price' | 'availability') {
    if (busy || !editable) return;
    const price = draft.trim() ? Number(draft) : null;
    if (
      action === 'price' &&
      price !== null &&
      (!Number.isSafeInteger(price) || price < 0)
    )
      return setError('Harga harus berupa rupiah bulat, minimal nol.');
    setBusy(true);
    setError('');
    setSaved(false);
    try {
      const input =
        action === 'price'
          ? { priceOverride: price }
          : { isAvailable: !record.isAvailable };
      await updateBranchProduct(record.branchId, record.productId, {
        ...input,
        expectedInventoryUpdatedAt: record.inventoryUpdatedAt,
      });
      const fresh = (await getBranchProducts(record.branchId)).find(
        (row) => row.id === item.id
      );
      if (
        !fresh ||
        (action === 'price'
          ? fresh.priceOverride !== price
          : fresh.isAvailable === record.isAvailable)
      )
        throw new Error(
          'Data cabang sudah berubah. Muat ulang sebelum mengubah lagi.'
        );
      setRecord(fresh);
      setDraft(String(fresh.priceOverride ?? ''));
      setSaved(true);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Perubahan belum dapat dikonfirmasi. Muat ulang halaman.'
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div
      className="min-w-52 space-y-2"
      data-testid={'branch-product-' + item.id}
    >
      <form
        className="grid grid-cols-[minmax(0,1fr)_auto] gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void save('price');
        }}
      >
        <label htmlFor={'price-' + item.id} className="col-span-2">
          Harga cabang (Rp)
        </label>
        <input
          id={'price-' + item.id}
          type="number"
          min={0}
          step={1}
          aria-label={label}
          disabled={!editable || busy}
          className={fieldClass}
          placeholder={String(record.product.price)}
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value);
            setSaved(false);
            setError('');
          }}
        />
        {editable && (
          <button
            disabled={busy || !dirty}
            className={secondaryButtonClass}
            aria-label={'Save ' + label}
          >
            Simpan
          </button>
        )}
      </form>
      <button
        type="button"
        className="text-sm font-semibold text-accent"
        aria-pressed={record.isAvailable}
        disabled={!editable || busy || dirty}
        onClick={() => void save('availability')}
      >
        {record.isAvailable ? 'Tersedia' : 'Tidak tersedia'}
      </button>
      {error && <Notice tone="error">{error}</Notice>}
      {saved && <Notice tone="success">Perubahan tersimpan.</Notice>}
    </div>
  );
}
