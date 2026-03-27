import { Module } from '@nestjs/common';
import { EtsyInventoryService } from './etsy-inventory.service';
import { EtsyInventoryController } from './etsy-inventory.controller';

@Module({
    controllers: [EtsyInventoryController],
    providers: [EtsyInventoryService],
    exports: [EtsyInventoryService],
})
export class EtsyInventoryModule {}
