'use client';

import { useState } from 'react';
import { InventoryEditor } from '@/features/inventory/InventoryEditor';
import {
  getBranchProducts,
  getOperationalBranchScope,
  type BranchProductRecord,
} from '@/lib/operations-api';
import {
  PageHeading,
  DataPanel,
  Notice,
  fieldClass,
  secondaryButtonClass,
  useAsyncResource,
} from '@/components/management/page-kit';

const number = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 3 });
function display(value: number | string | null) {
  return value == null ? 'Belum diisi' : number.format(Number(value));
}
function health(item: BranchProductRecord) {
  if (item.stockQuantity == null || item.stockThreshold == null)
    return 'Belum diatur';
  const quantity = Number(item.stockQuantity);
  const threshold = Number(item.stockThreshold);
  if (quantity <= threshold) return 'Kritis';
  return quantity <= threshold * 1.5 ? 'Menipis' : 'Cukup';
}

export default function InventoryPage() {
  const scope = useAsyncResource(getOperationalBranchScope);
  const [selected, setSelected] = useState('');
  const branchId =
    selected ||
    scope.data?.branches.find(
      (branch) => branch.id === scope.data?.user.branchId
    )?.id ||
    scope.data?.branches[0]?.id ||
    '';
  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8">
      <PageHeading
        title="Persediaan cabang"
        description="Periksa jumlah stok, batas pengisian ulang, dan waktu pasok."
      />
      <DataPanel
        loading={scope.loading}
        empty={!branchId}
        error={scope.error}
        onRetry={scope.reload}
      >
        <label className="block max-w-sm text-sm font-semibold">
          Cabang
          <select
            className={fieldClass}
            value={branchId}
            disabled={!scope.data?.canViewAllBranches}
            onChange={(event) => setSelected(event.target.value)}
          >
            {scope.data?.branches.map((branch) => (
              <option key={branch.id} value={branch.id}>
                {branch.name}
              </option>
            ))}
          </select>
        </label>
        {branchId && (
          <InventoryList
            key={branchId}
            branchId={branchId}
            editable={!!scope.data?.canUpdateBranchProducts}
          />
        )}
      </DataPanel>
    </div>
  );
}

function InventoryList({
  branchId,
  editable,
}: {
  branchId: string;
  editable: boolean;
}) {
  const resource = useAsyncResource(() => getBranchProducts(branchId));
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const [editing, setEditing] = useState<BranchProductRecord | null>(null);
  const [notice, setNotice] = useState('');
  const q = search.trim().toLocaleLowerCase('id-ID');
  const rows = (resource.data ?? []).filter(
    (item) =>
      (!filter || filter === health(item)) &&
      [item.product.name, item.product.slug, item.supplier].some((text) =>
        text?.toLocaleLowerCase('id-ID').includes(q)
      )
  );
  return (
    <>
      <div className="grid items-end gap-3 sm:grid-cols-[1fr_12rem_auto]">
        <label className="text-sm font-semibold">
          Cari produk atau pemasok
          <input
            type="search"
            className={fieldClass}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <label className="text-sm font-semibold">
          Kondisi
          <select
            className={fieldClass}
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="">Semua</option>
            {['Kritis', 'Menipis', 'Cukup', 'Belum diatur'].map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </label>
        <button
          className={secondaryButtonClass}
          disabled={resource.loading}
          onClick={() => {
            setNotice('');
            void resource.reload();
          }}
        >
          Muat ulang
        </button>
      </div>
      {notice && <Notice tone="success">{notice}</Notice>}
      <DataPanel
        loading={resource.loading}
        error={resource.error}
        empty={!rows.length}
        onRetry={resource.reload}
      >
        <div
          className="overflow-x-auto rounded-lg border border-border-subtle"
          role="region"
          aria-label="Persediaan"
          tabIndex={0}
        >
          <table className="w-full min-w-[750px] text-left text-sm">
            <thead className="bg-surface-card">
              <tr>
                {[
                  'Produk',
                  'Stok / kapasitas',
                  'Batas stok',
                  'Sisa hari',
                  'Pemasok',
                  'Kondisi',
                  ...(editable ? ['Tindakan'] : []),
                ].map((title) => (
                  <th scope="col" key={title} className="p-3">
                    {title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((item) => (
                <tr
                  key={item.id}
                  data-testid={'inventory-row-' + item.productId}
                  className="border-t border-border-subtle"
                >
                  <th scope="row" className="p-3">
                    {item.product.name}
                    {!item.isAvailable && (
                      <span className="block font-normal">Tidak tersedia</span>
                    )}
                  </th>
                  <td className="p-3 tabular-nums">
                    {display(item.stockQuantity)} /{' '}
                    {display(item.stockCapacity)} {item.stockUnit}
                  </td>
                  <td className="p-3">
                    {display(item.stockThreshold)} {item.stockUnit}
                  </td>
                  <td className="p-3">
                    {item.stockQuantity != null &&
                    Number(item.burnRatePerDay) > 0
                      ? display(
                          Number(item.stockQuantity) /
                            Number(item.burnRatePerDay)
                        )
                      : 'Belum dihitung'}
                  </td>
                  <td className="p-3">
                    {item.supplier ?? 'Belum diisi'}
                    {item.leadTimeHours != null && (
                      <span className="block">{item.leadTimeHours} jam</span>
                    )}
                  </td>
                  <td className="p-3">{health(item)}</td>
                  {editable && (
                    <td className="p-3">
                      <button
                        className={secondaryButtonClass}
                        onClick={() => {
                          setNotice('');
                          setEditing(item);
                        }}
                      >
                        Adjust
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DataPanel>
      {editing && (
        <InventoryEditor
          item={editing}
          close={() => setEditing(null)}
          onSaved={(items) => {
            resource.setData(items);
            setNotice(editing.product.name + ' inventory persisted.');
            setEditing(null);
          }}
        />
      )}
    </>
  );
}
