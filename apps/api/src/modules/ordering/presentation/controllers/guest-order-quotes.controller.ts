import {
  Body,
  Controller,
  ForbiddenException,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { isFeatureEnabled } from '@warkop-yareh/types';
import { OrderType } from '@warkop-yareh/database';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../../../common/decorators/public.decorator';
import { OrderingService } from '../../application/services/ordering.service';
import { GuestOrderQuoteDto } from '../dtos/order.dto';

@ApiTags('orders')
@Controller('api/v1/orders')
export class GuestOrderQuotesController {
  constructor(private readonly orderingService: OrderingService) {}

  @Post('quote/guest')
  @HttpCode(HttpStatus.OK)
  @Public()
  @ApiOperation({
    summary:
      'Calculate public branch prices and fees without account-specific discounts',
  })
  async quote(@Body() body: GuestOrderQuoteDto) {
    if (
      !isFeatureEnabled('PUBLIC_ORDERING', process.env) ||
      !isFeatureEnabled('ONLINE_PAYMENT', process.env)
    ) {
      throw new ForbiddenException('Public ordering is not available');
    }
    if (
      (body.tableId || body.type !== OrderType.TAKE_AWAY) &&
      !isFeatureEnabled('TABLE_ORDERING', process.env)
    ) {
      throw new ForbiddenException('Table ordering is not available');
    }
    return {
      data: await this.orderingService.quoteOrder({
        branchId: body.branchId,
        items: body.items,
        type: body.type,
        tableId: body.tableId,
        notes: body.notes,
      }),
    };
  }
}
