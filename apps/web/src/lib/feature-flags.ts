import { isFeatureEnabled } from '@warkop-yareh/types';

export const PUBLIC_ORDERING_ENABLED = isFeatureEnabled('PUBLIC_ORDERING', {
  PUBLIC_ORDERING: process.env.NEXT_PUBLIC_PUBLIC_ORDERING,
});

export const QR_ORDERING_ENABLED = isFeatureEnabled('QR_ORDERING', {
  QR_ORDERING: process.env.NEXT_PUBLIC_QR_ORDERING,
});

export const TABLE_ORDERING_ENABLED = isFeatureEnabled('TABLE_ORDERING', {
  TABLE_ORDERING: process.env.NEXT_PUBLIC_TABLE_ORDERING,
});

export const OPERATIONS_ENABLED = isFeatureEnabled('OPERATIONS', {
  OPERATIONS: process.env.NEXT_PUBLIC_OPERATIONS,
});

export const ONLINE_PAYMENT_ENABLED = isFeatureEnabled('ONLINE_PAYMENT', {
  ONLINE_PAYMENT: process.env.NEXT_PUBLIC_ONLINE_PAYMENT,
});

export function customerCapabilities(flags: Record<import('@warkop-yareh/types').FeatureFlag, boolean>) {
  // Online payment is currently the only supported customer checkout.
  const checkout = flags.PUBLIC_ORDERING && flags.ONLINE_PAYMENT;
  const table = checkout && flags.TABLE_ORDERING;
  return { checkout, table, scan: table && flags.QR_ORDERING };
}

export const customer = customerCapabilities({
  PUBLIC_ORDERING: PUBLIC_ORDERING_ENABLED,
  ONLINE_PAYMENT: ONLINE_PAYMENT_ENABLED,
  TABLE_ORDERING: TABLE_ORDERING_ENABLED,
  QR_ORDERING: QR_ORDERING_ENABLED,
  OPERATIONS: OPERATIONS_ENABLED,
  ANALYTICS: process.env.NEXT_PUBLIC_ANALYTICS === 'true',
});
