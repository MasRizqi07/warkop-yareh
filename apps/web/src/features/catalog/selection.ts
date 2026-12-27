import { VERIFIED_BRANCHES } from '@warkop-yareh/types';
import type { BranchDto } from '@/features/api/contracts';
import { useBranchStore, useCartStore, useCheckoutStore } from '@/stores';

export function resolveBranch(branches: BranchDto[], id: string | null, fixture: boolean) {
  const target = id ?? (fixture ? branches.find(b => b.isMainBranch)?.id : VERIFIED_BRANCHES[0].id);
  const canonical = VERIFIED_BRANCHES.find(b => b.id === target);
  if (!fixture && !canonical) return null;
  return branches.find(b => b.id === target && (fixture || b.slug === canonical?.slug)) ?? null;
}

export function selectBranch(id: string) {
  const store = useBranchStore.getState();
  if (id === store.activeBranchId) return true;
  const cart = useCartStore.getState();
  if (cart.items.some(item => !item.product.branchAvailability?.includes(id))) {
    if (!window.confirm('Ganti cabang dan kosongkan keranjang? Harga dan menu tiap cabang bisa berbeda.')) return false;
    cart.clearCart();
  }
  useCheckoutStore.getState().resetCheckout();
  store.setActiveBranchId(id);
  return true;
}
