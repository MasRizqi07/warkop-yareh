import { describe, it, expect } from 'vitest';
import { FEATURE_FLAGS, type FeatureFlag } from '@warkop-yareh/types';
import { customerCapabilities } from './feature-flags';

describe('public entry points', () => {
  it.each(Array.from({ length: 2 ** FEATURE_FLAGS.length }, (_, i) => i))('applies flag mask %i', (mask) => {
    const flags = Object.fromEntries(FEATURE_FLAGS.map((name, bit) => [name, Boolean(mask & (1 << bit))])) as Record<FeatureFlag, boolean>;
    const result = customerCapabilities(flags);
    expect(result.checkout).toBe(flags.ONLINE_PAYMENT && flags.PUBLIC_ORDERING);
    expect(result.table).toBe(result.checkout && flags.TABLE_ORDERING);
    expect(result.scan).toBe(result.table && flags.QR_ORDERING);
  });
});
