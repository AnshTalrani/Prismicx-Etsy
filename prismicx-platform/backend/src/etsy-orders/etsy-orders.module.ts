import { Module } from '@nestjs/common';
import { EtsyOrdersService } from './etsy-orders.service';
import { EtsyOrdersController } from './etsy-orders.controller';

@Module({
    controllers: [EtsyOrdersController],
    providers: [EtsyOrdersService],
    exports: [EtsyOrdersService],
})
export class EtsyOrdersModule {}
