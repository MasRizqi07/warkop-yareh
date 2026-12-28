'use client';

import { useEffect, useRef, useState } from 'react';
import { useUnsavedChanges } from '@/features/reality/use-reality-resource';
import {
  updateBranchProduct,
  getBranchProducts,
  type BranchProductRecord,
} from '@/lib/operations-api';
import {
  fieldClass,
  primaryButtonClass,
  secondaryButtonClass,
  Notice,
} from '@/components/management/page-kit';

const fields = [
  ['stockQuantity', 'Current quantity', 'number'],
  ['stockCapacity', 'Capacity', 'number'],
  ['stockThreshold', 'Low-stock threshold', 'number'],
  ['stockUnit', 'Unit (kg, L, pcs)', 'text'],
  ['supplier', 'Supplier', 'text'],
  ['leadTimeHours', 'Lead time (hours)', 'number'],
  ['burnRatePerDay', 'Burn rate / day', 'number'],
] as const;

export function InventoryEditor({
  item,
  close,
  onSaved,
}: {
  item: BranchProductRecord;
  close: () => void;
  onSaved: (items: BranchProductRecord[]) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  useUnsavedChanges(dirty);
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);

  function cancel() {
    if (!saving && (!dirty || window.confirm('Buang perubahan stok?'))) close();
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const form = new FormData(event.currentTarget);
    const text = (key: string) => String(form.get(key) ?? '').trim() || null;
    const number = (key: string) =>
      text(key) === null ? null : Number(text(key));
    const stockQuantity = number('stockQuantity');
    const stockCapacity = number('stockCapacity');
    const stockThreshold = number('stockThreshold');
    if (stockCapacity !== null && (stockQuantity ?? 0) > stockCapacity)
      return setError('Jumlah stok melebihi kapasitas.');
    if (stockCapacity !== null && (stockThreshold ?? 0) > stockCapacity)
      return setError('Batas stok melebihi kapasitas.');
    setSaving(true);
    setError('');
    try {
      await updateBranchProduct(item.branchId, item.productId, {
        stockQuantity,
        stockCapacity,
        stockThreshold,
        stockUnit: text('stockUnit'),
        supplier: text('supplier'),
        leadTimeHours: number('leadTimeHours'),
        burnRatePerDay: number('burnRatePerDay'),
        expectedInventoryUpdatedAt: item.inventoryUpdatedAt,
      });
      const rows = await getBranchProducts(item.branchId);
      const updated = rows.find((row) => row.id === item.id);
      if (
        !updated ||
        fields.some(([key, , type]) => {
          const value = updated[key] ?? null;
          return type === 'number' && value != null
            ? Number(value) !== number(key)
            : value !== text(key);
        })
      )
        throw new Error(
          'Data terbaru berbeda. Tutup editor dan muat ulang sebelum mengubah stok lagi.'
        );
      onSaved(rows);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Stok belum dapat dikonfirmasi. Muat ulang persediaan.'
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="inventory-editor-title"
      onCancel={(event) => {
        event.preventDefault();
        cancel();
      }}
      className="m-auto max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-xl border border-border-subtle bg-surface-card p-5 text-text-primary backdrop:bg-black/60"
    >
      <h2 id="inventory-editor-title" className="text-xl font-bold">
        {item.product.name}
      </h2>
      <p className="mt-1 text-sm text-text-secondary">{item.branch.name}</p>
      <form
        onSubmit={save}
        onChange={() => setDirty(true)}
        className="mt-5 space-y-5"
      >
        <fieldset disabled={saving} className="grid gap-4 sm:grid-cols-2">
          {fields.map(([key, label, type]) => (
            <label key={key} className="text-sm font-semibold">
              {label}
              <input
                className={fieldClass + ' mt-1'}
                type={type}
                name={key}
                defaultValue={item[key] ?? ''}
                min={
                  type === 'text'
                    ? undefined
                    : key === 'stockCapacity'
                      ? 0.001
                      : 0
                }
                step={
                  type === 'number'
                    ? key === 'leadTimeHours'
                      ? 1
                      : 0.001
                    : undefined
                }
              />
            </label>
          ))}
        </fieldset>
        {error && <Notice tone="error">{error}</Notice>}
        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            disabled={saving}
            className={secondaryButtonClass}
            onClick={cancel}
          >
            Batal
          </button>
          <button className={primaryButtonClass} disabled={saving}>
            {saving ? 'Menyimpan…' : 'Save inventory'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
