'use client';

import Link from 'next/link';
import { capabilities } from '@/lib/access';
import {
  DataPanel,
  PageHeading,
  formatDateTime,
  formatRupiah,
  useAsyncResource,
} from '@/components/management/page-kit';
import {
  getBranchProducts,
  getOperationalBranchScope,
  getRevenueAnalytics,
} from '@/lib/operations-api';
import { getOrders } from '@/lib/management-api';

async function loadOverview() {
  const scope = await getOperationalBranchScope();
  const branchId = scope.user.branchId ?? scope.branches[0]?.id;
  if (!branchId) throw new Error('Belum ada cabang aktif untuk ditampilkan.');

  const [orders, inventory, revenue] = await Promise.all([
    getOrders({ branchId, limit: 8 }),
    getBranchProducts(branchId),
    capabilities.analytics && scope.canAccessManagement
      ? getRevenueAnalytics(branchId)
      : Promise.resolve(null),
  ]);
  return { scope, branchId, orders, inventory, revenue };
}

export default function AdminDashboard() {
  const resource = useAsyncResource(loadOverview);
  const overview = resource.data;
  const lowStock =
    overview?.inventory.filter((item) => {
      if (item.stockQuantity == null || item.stockThreshold == null)
        return false;
      const quantity = Number(item.stockQuantity);
      const threshold = Number(item.stockThreshold);
      return (
        Number.isFinite(quantity) &&
        Number.isFinite(threshold) &&
        quantity <= threshold
      );
    }) ?? [];
  const branch = overview?.scope.branches.find(
    (item) => item.id === overview.branchId
  );

  return (
    <div className="mx-auto max-w-7xl space-y-8 p-5 sm:p-8">
      <PageHeading
        eyebrow={branch?.name}
        title="Ringkasan operasional"
        description="Pantau delapan pesanan terbaru dan persediaan yang perlu diisi ulang."
        actions={
          <button
            type="button"
            onClick={() => void resource.reload()}
            className="rounded-xl border border-border-subtle bg-surface-card px-4 py-2 text-sm font-semibold"
          >
            Muat ulang
          </button>
        }
      />

      <DataPanel
        loading={resource.loading}
        error={resource.error}
        empty={!overview}
        onRetry={() => void resource.reload()}
      >
        {overview ? (
          <>
            {overview.revenue && (
              <p className="flex flex-wrap items-baseline gap-x-4">
                Pendapatan pesanan selesai
                <strong className="text-2xl tabular-nums">
                  {formatRupiah(overview.revenue.totalRevenue)}
                </strong>
                <Link href="/analytics" className="text-accent underline">
                  Laporan penjualan
                </Link>
              </p>
            )}

            <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
              <section className="overflow-hidden rounded-2xl border border-border-subtle bg-surface-card">
                <div className="flex items-center justify-between border-b border-border-subtle p-5">
                  <div>
                    <h2 className="font-bold">Pesanan terbaru</h2>
                    <p className="text-xs text-text-secondary">
                      {
                        overview.scope.branches.find(
                          (branch) => branch.id === overview.branchId
                        )?.name
                      }
                    </p>
                  </div>
                  <Link
                    href="/orders"
                    className="text-sm font-semibold text-accent"
                  >
                    Lihat semua
                  </Link>
                </div>
                {overview.orders.data.length === 0 ? (
                  <p className="p-8 text-center text-sm text-text-secondary">
                    Belum ada pesanan.
                  </p>
                ) : (
                  <ul className="divide-y divide-border-subtle">
                    {overview.orders.data.map((order) => (
                      <li
                        key={order.id}
                        className="flex flex-wrap items-center justify-between gap-3 p-4"
                      >
                        <div>
                          <p className="font-semibold">{order.orderNumber}</p>
                          <p className="text-xs text-text-secondary">
                            {formatDateTime(order.createdAt)} ·{' '}
                            {order.items.length} item
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">
                            {formatRupiah(order.total)}
                          </p>
                          <p className="text-xs text-text-secondary">
                            {order.status} / {order.paymentStatus}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="rounded-2xl border border-border-subtle bg-surface-card p-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-bold">
                    Stok menipis ({lowStock.length})
                  </h2>
                  <Link
                    href="/inventory"
                    className="text-sm font-semibold text-accent"
                  >
                    Kelola
                  </Link>
                </div>
                {lowStock.length === 0 ? (
                  <p className="mt-8 text-sm text-text-secondary">
                    Tidak ada produk yang melewati ambang stok.
                  </p>
                ) : (
                  <ul className="mt-4 space-y-3">
                    {lowStock.slice(0, 8).map((item) => (
                      <li
                        key={item.id}
                        className="rounded-xl border border-border-subtle p-3"
                      >
                        <p className="font-semibold">{item.product.name}</p>
                        <p className="text-xs text-text-secondary">
                          {item.stockQuantity ?? 'Belum diisi'}{' '}
                          {item.stockUnit ?? ''} · batas{' '}
                          {item.stockThreshold ?? 'belum diisi'}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </>
        ) : null}
      </DataPanel>
    </div>
  );
}
