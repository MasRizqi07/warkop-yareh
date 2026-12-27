-- Historical orders never deducted stock and must not put it back.
ALTER TABLE "order_items" ADD COLUMN "stockUnitReserved" TEXT;
