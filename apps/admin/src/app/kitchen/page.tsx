'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { io } from 'socket.io-client';
import { getAdminToken } from '@/lib/api';
import {
  getOrders,
  updateOrderStatus,
  type OrderRecord,
  type OrderStatus,
} from '@/lib/management-api';
import { getOperationalBranchScope } from '@/lib/operations-api';
import {
  DataPanel,
  Notice,
  fieldClass,
  useAsyncResource,
  primaryButtonClass,
  secondaryButtonClass,
} from '@/components/management/page-kit';

const SOCKET_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'
).replace(/\/api\/v1\/?$/, '');
const COLUMNS = [
  {
    status: 'PENDING',
    label: 'Baru',
    next: 'PREPARING',
    action: 'Mulai siapkan',
  },
  {
    status: 'CONFIRMED',
    label: 'Terkonfirmasi',
    next: 'PREPARING',
    action: 'Mulai siapkan',
  },
  {
    status: 'PREPARING',
    label: 'Disiapkan',
    next: 'READY',
    action: 'Tandai siap',
  },
  {
    status: 'READY',
    label: 'Siap diantar',
    next: 'SERVED',
    action: 'Tandai disajikan',
  },
] as const;

async function loadKitchen(branchId: string) {
  const batches = await Promise.all(
    COLUMNS.map(async ({ status }) => {
      const first = await getOrders({ branchId, status, limit: 100 });
      const orders = [...first.data];
      for (let page = 2; page <= first.meta.totalPages; page++) {
        orders.push(
          ...(await getOrders({ branchId, status, page, limit: 100 })).data
        );
      }
      return orders;
    })
  );
  const unique = new Map(batches.flat().map((order) => [order.id, order]));
  return {
    orders: [...unique.values()].sort(
      (a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt)
    ),
    at: new Date(),
  };
}

function KitchenQueue({ branchId }: { branchId: string }) {
  const resource = useAsyncResource(() => loadKitchen(branchId));
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    tone: 'success' | 'error';
    text: string;
  } | null>(null);
  const [connected, setConnected] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const reloadOrders = resource.reload;
  useEffect(() => {
    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      tryAllTransports: true,
      auth: (callback) => callback({ token: getAdminToken() }),
    });
    let refresh = 0;
    const schedule = () => {
      if (refresh) return;
      refresh = window.setTimeout(() => {
        refresh = 0;
        void reloadOrders();
      }, 300);
    };
    socket.on('connect', () => {
      socket
        .timeout(5000)
        .emit(
          'joinKitchen',
          { branchId },
          (error: Error | null, reply?: { room: string }) => {
            if (!socket.connected) return;
            setConnected(!error && reply?.room === 'kitchen:' + branchId);
            schedule();
          }
        );
    });
    socket.on('disconnect', () => setConnected(false));
    socket.on('order.created', schedule);
    socket.on('order.updated', schedule);
    const clock = window.setInterval(() => setNow(Date.now()), 15000);
    window.addEventListener('online', schedule);
    return () => {
      socket.removeAllListeners();
      socket.disconnect();
      window.clearTimeout(refresh);
      window.clearInterval(clock);
      window.removeEventListener('online', schedule);
    };
  }, [branchId, reloadOrders]);

  useEffect(() => {
    if (connected) return;
    const timer = window.setInterval(() => void reloadOrders(), 30000);
    return () => window.clearInterval(timer);
  }, [connected, reloadOrders]);

  async function advance(order: OrderRecord, status: OrderStatus) {
    if (busyId) return;
    setBusyId(order.id);
    setNotice(null);
    try {
      await updateOrderStatus(order.id, status);
      setNotice({ tone: 'success', text: order.orderNumber + ' diperbarui.' });
    } catch (reason) {
      setNotice({
        tone: 'error',
        text:
          reason instanceof Error
            ? reason.message
            : 'Status gagal diperbarui. Periksa antrean terbaru.',
      });
    } finally {
      await reloadOrders();
      setBusyId(null);
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-text-secondary">
          {connected
            ? 'Pembaruan langsung aktif'
            : 'Menunggu sambungan langsung. Antrean dimuat ulang tiap 30 detik.'}
          {resource.data &&
            ' · Terakhir diperiksa ' +
              resource.data.at.toLocaleTimeString('id-ID', {
                timeZone: 'Asia/Jakarta',
              }) +
              ' WIB'}
        </p>
        <button
          type="button"
          disabled={resource.loading}
          onClick={() => void reloadOrders()}
          className={secondaryButtonClass}
        >
          Muat ulang
        </button>
      </div>
      {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}
      <DataPanel
        loading={resource.loading}
        error={resource.error}
        empty={!resource.data}
        onRetry={() => void reloadOrders()}
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {COLUMNS.map((column) => {
            const orders = (resource.data?.orders ?? []).filter(
              (order) => order.status === column.status
            );
            return (
              <section
                key={column.status}
                className="min-w-0 border-t-2 border-accent"
              >
                <h2 className="flex justify-between py-4 font-bold">
                  {column.label}
                  <span>{orders.length}</span>
                </h2>
                {orders.length === 0 ? (
                  <p className="text-sm text-text-secondary">
                    Belum ada pesanan.
                  </p>
                ) : (
                  <ul className="space-y-3">
                    {orders.map((order) => {
                      const minutes = Math.max(
                        0,
                        Math.floor((now - Date.parse(order.createdAt)) / 60000)
                      );
                      return (
                        <li
                          key={order.id}
                          className="break-words rounded-lg border border-border-subtle bg-surface-card p-4"
                        >
                          <h3 className="font-bold">{order.orderNumber}</h3>
                          <p className="text-sm text-text-secondary">
                            {order.type} · {minutes} menit
                          </p>
                          <ul className="my-4 space-y-2 border-y border-border-subtle py-3">
                            {order.items.map((item) => (
                              <li key={item.id} className="flex gap-3">
                                <strong className="text-accent">
                                  {item.quantity}×
                                </strong>
                                <span>
                                  {item.snapshotName}
                                  {item.notes && (
                                    <span className="block text-sm text-text-secondary">
                                      {item.notes}
                                    </span>
                                  )}
                                </span>
                              </li>
                            ))}
                          </ul>
                          <button
                            type="button"
                            disabled={!!busyId}
                            onClick={() => void advance(order, column.next)}
                            className={primaryButtonClass + ' w-full'}
                          >
                            {busyId === order.id ? 'Menyimpan…' : column.action}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      </DataPanel>
    </>
  );
}

export default function KitchenPage() {
  const scope = useAsyncResource(getOperationalBranchScope);
  const [selected, setSelected] = useState('');
  const branchId =
    selected || scope.data?.user.branchId || scope.data?.branches[0]?.id;
  return (
    <main className="mx-auto max-w-[1800px] space-y-5 p-4 sm:p-7">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border-subtle pb-5">
        <h1 className="text-3xl font-bold">Antrean dapur</h1>
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-sm font-semibold">
            Cabang
            <select
              disabled={!scope.data?.canViewAllBranches}
              className={fieldClass + ' mt-2'}
              value={branchId ?? ''}
              onChange={(event) => setSelected(event.target.value)}
            >
              {scope.data?.branches.map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                </option>
              ))}
            </select>
          </label>
          <Link href="/" className={secondaryButtonClass}>
            Ringkasan
          </Link>
        </div>
      </header>
      <DataPanel
        loading={scope.loading}
        error={scope.error}
        empty={!branchId}
        onRetry={scope.reload}
      >
        {branchId && <KitchenQueue key={branchId} branchId={branchId} />}
      </DataPanel>
    </main>
  );
}
