// Test-only bootstrap: real Nest modules, JWT guards, Redis, Prisma and RLS.
// External SDK/email transport is replaced here; never imported by src/main.ts.
import { mkdirSync, appendFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { NestFactory } from '@nestjs/core';
import { VERIFIED_BRANCHES } from '@warkop-yareh/types';
import { ValidationPipe } from '@nestjs/common';
import {
  PrismaClient,
  Role,
  ProductPublicationStatus,
  FactConfidence,
  SourceType,
} from '@warkop-yareh/database';
import * as bcrypt from 'bcrypt';
import * as midtrans from 'midtrans-client';
import cookieParser from 'cookie-parser';
import { AppModule } from '../src/app.module';
import { GlobalExceptionFilter } from '../src/common/filters/global-exception.filter';
import { ResponseInterceptor } from '../src/common/interceptors/response.interceptor';

async function bootstrap() {
  const databaseUrl = new URL(process.env.DATABASE_URL ?? 'invalid:');
  const redisUrl = new URL(process.env.REDIS_URL ?? 'redis://localhost:6379');
  const loopback = ['127.0.0.1', 'localhost'];
  const apiUrl = new URL(process.env.E2E_API_URL ?? 'invalid:');
  const outbox = process.env.E2E_PROVIDER_OUTBOX;
  const email = process.env.E2E_CUSTOMER_EMAIL;
  const password = process.env.E2E_CUSTOMER_PASSWORD;
  const adminEmail = process.env.E2E_ADMIN_EMAIL;
  const adminPassword = process.env.E2E_ADMIN_PASSWORD;
  if (
    process.env.NODE_ENV !== 'test' ||
    !['postgres:', 'postgresql:'].includes(databaseUrl.protocol) ||
    !loopback.includes(databaseUrl.hostname) ||
    databaseUrl.searchParams.has('host') ||
    redisUrl.protocol !== 'redis:' ||
    !loopback.includes(redisUrl.hostname) ||
    redisUrl.searchParams.has('host') ||
    databaseUrl.pathname !== '/warkop_audit' ||
    apiUrl.hostname !== '127.0.0.1' ||
    !outbox ||
    !email ||
    !password ||
    !adminEmail ||
    !adminPassword
  ) {
    throw new Error(
      'Browser fixtures require NODE_ENV=test, local warkop_audit, Redis and API, and explicit fixture configuration',
    );
  }
  mkdirSync(dirname(outbox), { recursive: true });
  writeFileSync(outbox, '');
  const record = (event: unknown) =>
    appendFileSync(outbox, `${JSON.stringify(event)}\n`);

  Object.defineProperty(midtrans.Snap.prototype, 'createTransaction', {
    value: async (parameters: {
      transaction_details: { order_id: string; gross_amount: number };
      item_details: Array<{ price: number; quantity: number }>;
    }) => {
      const { order_id: orderId, gross_amount: amount } =
        parameters.transaction_details;
      const itemTotal = parameters.item_details.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
      );
      if (!Number.isSafeInteger(amount) || amount <= 0 || itemTotal !== amount)
        throw new Error('Midtrans itemization does not match the charge');
      record({ kind: 'midtrans', parameters });
      return {
        token: `browser-${orderId}`,
        redirect_url: `https://app.sandbox.midtrans.com/snap/v2/vtweb/browser-${orderId}`,
      };
    },
  });
  globalThis.fetch = async (input, init) => {
    const targetUrl =
      typeof input === 'string'
        ? input
        : input instanceof URL
          ? input.href
          : input.url;
    if (
      targetUrl !== 'https://api.sendgrid.com/v3/mail/send' ||
      typeof init?.body !== 'string'
    )
      throw new Error('Unexpected external provider request in browser tests');
    const mail = JSON.parse(init.body) as {
      personalizations: Array<{ to: Array<{ email: string }> }>;
      content: Array<{ value: string }>;
    };
    const code = mail.content[0].value.match(/>(\d{6})</)?.[1];
    if (!code) throw new Error('OTP email has no verification code');
    record({ kind: 'otp', email: mail.personalizations[0].to[0].email, code });
    return new Response(null, { status: 202 });
  };

  const prisma = new PrismaClient();
  for (const branch of VERIFIED_BRANCHES) {
    await prisma.branch.upsert({
      where: { id: branch.id },
      update: {},
      create: {
        id: branch.id,
        slug: branch.slug,
        name: branch.name,
        address: branch.address.street,
        city: branch.address.city,
        province: branch.address.province,
        phone: branch.phone,
        isMainBranch: false,
      },
    });
  }
  const branchId = 'browser-branch';
  const productId = 'browser-coffee';
  await prisma.branch.upsert({
    where: { id: branchId },
    update: { capacity: 40 },
    create: {
      id: branchId,
      slug: branchId,
      name: 'Browser Test Cafe',
      address: 'Test street',
      city: 'Surabaya',
      province: 'Jawa Timur',
      isMainBranch: true,
      capacity: 40,
    },
  });
  await prisma.category.upsert({
    where: { id: 'browser-category' },
    update: {},
    create: {
      id: 'browser-category',
      slug: 'browser-coffee',
      name: 'Browser Coffee',
    },
  });
  await prisma.product.upsert({
    where: { id: productId },
    update: {},
    create: {
      id: productId,
      slug: productId,
      name: 'Browser Test Latte',
      description: 'Fresh coffee for isolated checkout tests',
      price: 10000,
      categoryId: 'browser-category',
      image: null,
    },
  });
  const menuFact = await prisma.businessFact.upsert({
    where: { domain_entityKey: { domain: 'menu', entityKey: productId } },
    update: {},
    create: {
      domain: 'menu',
      entityKey: productId,
      claim: 'Disposable browser test product only; no real menu claim',
      value: JSON.stringify({ name: 'Browser Test Latte', price: 10000 }),
      confidence: FactConfidence.VERIFIED,
      capturedAt: new Date(),
      lastVerifiedAt: new Date(),
    },
  });
  const menuSource = await prisma.sourceReference.upsert({
    where: { id: 'browser-menu-source' },
    update: { factId: menuFact.id },
    create: {
      id: 'browser-menu-source',
      factId: menuFact.id,
      sourceType: SourceType.DIRECT_PHYSICAL_AUDIT,
      name: 'Disposable browser-test fixture; no business claim',
      rawExcerpt: 'Synthetic catalog fixture for isolated checkout E2E only',
      capturedAt: new Date(),
      verifiedBy: 'browser-admin',
    },
  });
  await prisma.product.update({
    where: { id: productId },
    data: {
      publicationStatus: ProductPublicationStatus.PUBLISHED,
      verifiedAt: new Date(),
      verifiedById: 'browser-admin',
      sourceReferenceId: menuSource.id,
      publishedAt: new Date(),
    },
  });
  await prisma.branchProduct.upsert({
    where: { branchId_productId: { branchId, productId } },
    update: {
      priceOverride: 12000,
      isAvailable: true,
      stockQuantity: 50,
      stockCapacity: 100,
      stockThreshold: 10,
      stockUnit: 'kg',
      supplier: 'Browser Supplier',
      leadTimeHours: 24,
      burnRatePerDay: 5,
    },
    create: {
      branchId,
      productId,
      priceOverride: 12000,
      isAvailable: true,
      stockQuantity: 50,
      stockCapacity: 100,
      stockThreshold: 10,
      stockUnit: 'kg',
      supplier: 'Browser Supplier',
      leadTimeHours: 24,
      burnRatePerDay: 5,
    },
  });
  const inventoryProductId = 'browser-inventory';
  await prisma.product.upsert({
    where: { id: inventoryProductId },
    update: {},
    create: {
      id: inventoryProductId,
      slug: inventoryProductId,
      name: 'Browser Inventory Item',
      description: 'Private inventory fixture',
      price: 10000,
      categoryId: 'browser-category',
    },
  });
  await prisma.branchProduct.upsert({
    where: { branchId_productId: { branchId, productId: inventoryProductId } },
    update: { stockQuantity: 50, stockCapacity: 100 },
    create: {
      branchId,
      productId: inventoryProductId,
      isAvailable: true,
      stockQuantity: 50,
      stockCapacity: 100,
      stockThreshold: 10,
      stockUnit: 'kg',
    },
  });
  await prisma.table.upsert({
    where: { id: 'browser-table' },
    update: {},
    create: {
      id: 'browser-table',
      branchId,
      number: 'B-01',
      name: 'Browser Table',
      capacity: 4,
      qrCode: 'browser-table-qr',
    },
  });
  await prisma.user.upsert({
    where: { email },
    update: { passwordHash: await bcrypt.hash(password, 12) },
    create: {
      email,
      name: 'Browser Customer',
      passwordHash: await bcrypt.hash(password, 12),
    },
  });
  await prisma.cashierShift.deleteMany({ where: { branchId } });
  await prisma.marketingCampaign.deleteMany({
    where: { createdById: 'browser-admin' },
  });
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: 'Browser Admin',
      passwordHash: await bcrypt.hash(adminPassword, 12),
      role: Role.ADMIN,
      branchId,
      deletedAt: null,
    },
    create: {
      id: 'browser-admin',
      email: adminEmail,
      name: 'Browser Admin',
      passwordHash: await bcrypt.hash(adminPassword, 12),
      role: Role.ADMIN,
      branchId,
    },
  });
  await prisma.$disconnect();

  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn'],
  });
  app.use(cookieParser());
  const allowedOrigins = [
    process.env.E2E_WEB_URL,
    process.env.E2E_ADMIN_URL,
  ].filter((origin): origin is string => Boolean(origin));
  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'Idempotency-Key'],
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
  app.useGlobalFilters(new GlobalExceptionFilter());
  app.useGlobalInterceptors(new ResponseInterceptor());
  app.enableShutdownHooks();
  await app.listen(Number(apiUrl.port), apiUrl.hostname);
}

void bootstrap().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
