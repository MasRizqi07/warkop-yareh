import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Reflector } from '@nestjs/core';
import type { Server } from 'node:http';
import request from 'supertest';
import { IS_PUBLIC_KEY } from '../../../../common/decorators/public.decorator';
import { OrderingService } from '../../application/services/ordering.service';
import { GuestOrderQuotesController } from './guest-order-quotes.controller';

function getQuoteHandler(): (...args: unknown[]) => unknown {
  const handler = Object.getOwnPropertyDescriptor(
    GuestOrderQuotesController.prototype,
    'quote',
  )?.value as unknown;
  if (typeof handler !== 'function') {
    throw new Error('GuestOrderQuotesController.quote is not a method');
  }
  return handler as (...args: unknown[]) => unknown;
}

describe('GuestOrderQuotesController', () => {
  const originalPublicOrdering = process.env.PUBLIC_ORDERING;
  const originalOnlinePayment = process.env.ONLINE_PAYMENT;
  const originalTableOrdering = process.env.TABLE_ORDERING;
  let app: INestApplication;
  const quoteOrder = jest.fn();

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [GuestOrderQuotesController],
      providers: [
        { provide: OrderingService, useValue: { quoteOrder } },
        Reflector,
      ],
    }).compile();
    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => app.close());

  beforeEach(() => {
    delete process.env.PUBLIC_ORDERING;
    process.env.ONLINE_PAYMENT = 'true';
    delete process.env.TABLE_ORDERING;
    jest.clearAllMocks();
    quoteOrder.mockResolvedValue({
      subtotal: 12_000,
      tax: 1_320,
      serviceFee: 600,
      voucherDiscount: 0,
      pointsDiscount: 0,
      discount: 0,
      loyaltyPointsUsed: 0,
      maxRedeemablePoints: 0,
      total: 13_920,
    });
  });

  afterEach(() => {
    if (originalPublicOrdering === undefined)
      delete process.env.PUBLIC_ORDERING;
    else process.env.PUBLIC_ORDERING = originalPublicOrdering;
    if (originalOnlinePayment === undefined) delete process.env.ONLINE_PAYMENT;
    else process.env.ONLINE_PAYMENT = originalOnlinePayment;
    if (originalTableOrdering === undefined) delete process.env.TABLE_ORDERING;
    else process.env.TABLE_ORDERING = originalTableOrdering;
  });

  it.each([
    ['TAKE_AWAY', 'false'],
    ['DINE_IN', 'true'],
    [undefined, 'true'],
  ])(
    'blocks unavailable mode %s with online payment %s',
    async (type, online) => {
      process.env.PUBLIC_ORDERING = 'true';
      process.env.ONLINE_PAYMENT = online;
      for (const route of ['/api/v1/orders/quote/guest']) {
        await request(app.getHttpServer() as Server)
          .post(route)
          .set('Idempotency-Key', 'public-test-key')
          .send({
            branchId: 'branch-1',
            type,
            items: [{ productId: 'prod-1', quantity: 1 }],
          })
          .expect(403);
      }
      expect(quoteOrder).not.toHaveBeenCalled();
    },
  );

  it('blocks public quote while public ordering is disabled', async () => {
    await request(app.getHttpServer() as Server)
      .post('/api/v1/orders/quote/guest')
      .send({
        branchId: 'branch-1',
        type: 'TAKE_AWAY',
        items: [{ productId: 'prod-1', quantity: 1 }],
      })
      .expect(403);
    expect(quoteOrder).not.toHaveBeenCalled();
  });

  it('is explicitly public and passes only non-personal quote fields', async () => {
    process.env.PUBLIC_ORDERING = 'true';
    const quoteHandler = getQuoteHandler();
    expect(Reflect.getMetadata(IS_PUBLIC_KEY, quoteHandler)).toBe(true);

    await request(app.getHttpServer() as Server)
      .post('/api/v1/orders/quote/guest')
      .send({
        branchId: 'branch-1',
        type: 'TAKE_AWAY',
        items: [{ productId: 'prod-1', quantity: 1 }],
      })
      .expect(200);

    expect(quoteOrder).toHaveBeenCalledWith({
      branchId: 'branch-1',
      items: [{ productId: 'prod-1', quantity: 1 }],
      type: 'TAKE_AWAY',
      tableId: undefined,
      notes: undefined,
    });
  });

  it.each([
    { userId: 'user-1' },
    { voucherCode: 'PRIVATE' },
    { loyaltyPointsUsed: 10 },
    { expectedTotal: 1 },
  ])('rejects account-specific or stale-price field %p', async (extra) => {
    await request(app.getHttpServer() as Server)
      .post('/api/v1/orders/quote/guest')
      .send({
        branchId: 'branch-1',
        type: 'TAKE_AWAY',
        items: [{ productId: 'prod-1', quantity: 1 }],
        ...extra,
      })
      .expect(400);

    expect(quoteOrder).not.toHaveBeenCalled();
  });
});
