import { Module } from '@nestjs/common';
import { EtsyMarketingService } from './etsy-marketing.service';
import { EtsyMarketingController } from './etsy-marketing.controller';

@Module({
    controllers: [EtsyMarketingController],
    providers: [EtsyMarketingService],
    exports: [EtsyMarketingService],
})
export class EtsyMarketingModule {}
