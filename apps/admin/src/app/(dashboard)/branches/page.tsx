'use client';

import { useMemo, useState } from 'react';
import {
  getOperationalBranchScope,
  getBranchProducts,
  type BranchProductRecord,
} from '@/lib/operations-api';
import {
  PageHeading,
  DataPanel,
  fieldClass,
  formatRupiah,
  useAsyncResource,
} from '@/components/management/page-kit';
import { BranchPrice } from '@/features/branches/BranchPrice';
import { BranchCapacity } from '@/features/branches/BranchCapacity';

async function loadBranches() {
  const [scope, items] = await Promise.all([
    getOperationalBranchScope(),
    getBranchProducts(),
  ]);
  const matrix = new Map<string, Map<string, BranchProductRecord>>();
  for (const item of items) {
    const locations =
      matrix.get(item.productId) ?? new Map<string, BranchProductRecord>();
    locations.set(item.branchId, item);
    matrix.set(item.productId, locations);
  }
  return {
    scope,
    products: Array.from(matrix.values(), (locations) => ({
      product: locations.values().next().value!.product,
      locations,
    })),
  };
}

export default function BranchesPage() {
  const resource = useAsyncResource(loadBranches);
  const [search, setSearch] = useState('');
  const scope = resource.data?.scope;
  const q = search.trim().toLocaleLowerCase('id-ID');
  const matches = useMemo(
    () =>
      (resource.data?.products ?? []).map(({ product, locations }) => ({
        product,
        locations,
        visible: [product.name, product.category.name].some((text) =>
          text.toLocaleLowerCase('id-ID').includes(q)
        ),
      })),
    [q, resource.data]
  );
  return (
    <div className="mx-auto max-w-7xl space-y-7 p-5 sm:p-8">
      <PageHeading
        title="Data cabang"
        description="Kapasitas di sini dipakai untuk operasional. Informasi cabang di situs publik memerlukan verifikasi terpisah."
      />
      <DataPanel
        loading={resource.loading}
        error={resource.error}
        empty={!scope?.branches.length}
        onRetry={resource.reload}
      >
        {scope && (
          <>
            <section
              className="grid gap-x-8 md:grid-cols-2 xl:grid-cols-3"
              aria-label="Kapasitas cabang"
            >
              {scope.branches.map((branch) => (
                <BranchCapacity
                  key={branch.id}
                  branch={branch}
                  editable={scope.canUpdateBranch}
                />
              ))}
            </section>
            <section className="space-y-4">
              <h2 className="text-xl font-bold">Harga dan ketersediaan</h2>
              {scope.canUpdateBranchProducts && (
                <p className="text-sm text-text-secondary">
                  Kosongkan harga untuk memakai harga dasar. Simpan harga
                  sebelum mengubah ketersediaan.
                </p>
              )}
              <label className="block max-w-md text-sm font-semibold">
                Cari produk atau kategori
                <input
                  type="search"
                  className={fieldClass + ' mt-1'}
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </label>
              {!matches.some((row) => row.visible) && (
                <p role="status">Tidak ada produk yang cocok.</p>
              )}
              <div
                tabIndex={0}
                role="region"
                aria-label="Harga per cabang"
                className="overflow-x-auto rounded-lg border border-border-subtle"
              >
                <table className="w-full text-left text-sm">
                  <thead className="bg-surface-card">
                    <tr>
                      <th scope="col" className="p-3">
                        Produk
                      </th>
                      <th scope="col" className="p-3">
                        Harga dasar
                      </th>
                      {scope.branches.map((branch) => (
                        <th key={branch.id} scope="col" className="p-3">
                          {branch.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {matches.map(({ product, locations, visible }) => (
                      <tr
                        key={product.id}
                        hidden={!visible}
                        className="border-t border-border-subtle"
                      >
                        <th scope="row" className="p-3">
                          {product.name}
                          <span className="block font-normal">
                            {product.category.name}
                          </span>
                        </th>
                        <td className="p-3 whitespace-nowrap">
                          {formatRupiah(product.price)}
                        </td>
                        {scope.branches.map((branch) => {
                          const item = locations.get(branch.id);
                          return (
                            <td key={branch.id} className="p-3">
                              {item ? (
                                <BranchPrice
                                  item={item}
                                  editable={scope.canUpdateBranchProducts}
                                />
                              ) : (
                                'Belum terdaftar'
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </DataPanel>
    </div>
  );
}
