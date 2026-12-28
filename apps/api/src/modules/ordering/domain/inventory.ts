import { ConflictException } from '@nestjs/common';
import type { PricedProduct } from './repositories/ordering.repository.interface';

export function reservableUnit(
  { stockQuantity, stockUnit }: PricedProduct,
  quantity: number,
): string | undefined {
  if (stockQuantity === undefined) return;
  if (stockQuantity <= 0) throw new ConflictException('Insufficient stock');
  // Raw ingredients have no recipe conversion to servings.
  if (!stockUnit || !['pcs', 'porsi', 'unit'].includes(stockUnit)) return;
  if (stockQuantity < quantity)
    throw new ConflictException('Insufficient stock');
  return stockUnit;
}
