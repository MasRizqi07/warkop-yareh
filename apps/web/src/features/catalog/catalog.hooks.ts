'use client';

import { useQuery } from '@tanstack/react-query';
import { getBranches, getCatalog, toUiProduct } from './catalog.api';
import { resolveBranch } from './selection';
import { useBranchStore } from '@/stores/branch.store';
import { TEST_CATALOG_ENABLED } from '@/lib/test-catalog';

export const catalogKeys = {
  branches: ['branches'] as const,
  catalog: (branchId: string) => ['catalog', branchId] as const,
};

export function useBranches(enabled = true) {
  return useQuery({
    queryKey: catalogKeys.branches,
    queryFn: ({signal}) => getBranches(signal),
    enabled, retry: false,
    staleTime: 5 * 60_000,
  });
}

export function useActiveBranch(enabled = true, explicitId?: string) {
  const query = useBranches(enabled);
  const saved = useBranchStore(s => s.activeBranchId);
  const activeBranch = query.isError ? null : resolveBranch(query.data ?? [], explicitId ?? saved, TEST_CATALOG_ENABLED);
  return { ...query, activeBranch };
}

export function useCatalog(branchId: string | null | undefined, enabled = true) {
  return useQuery({
    queryKey: catalogKeys.catalog(branchId ?? 'none'),
    queryFn: ({signal}) => getCatalog(branchId!, signal),
    enabled: enabled && Boolean(branchId),
    retry: false,
    select: (catalog) => ({
      ...catalog,
      products: catalog.products.map((product) => toUiProduct(product, branchId!)),
    }),
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
}
