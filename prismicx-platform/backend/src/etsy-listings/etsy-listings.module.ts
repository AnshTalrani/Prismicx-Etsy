import { Module } from '@nestjs/common';
import { EtsyListingsService } from './etsy-listings.service';
import { EtsyListingsController } from './etsy-listings.controller';

@Module({
    controllers: [EtsyListingsController],
    providers: [EtsyListingsService],
    exports: [EtsyListingsService],
})
export class EtsyListingsModule {}
