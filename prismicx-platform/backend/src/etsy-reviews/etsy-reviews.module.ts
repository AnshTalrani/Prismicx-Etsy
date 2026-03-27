import { Module } from '@nestjs/common';
import { EtsyReviewsService } from './etsy-reviews.service';
import { EtsyReviewsController } from './etsy-reviews.controller';

@Module({
    controllers: [EtsyReviewsController],
    providers: [EtsyReviewsService],
    exports: [EtsyReviewsService],
})
export class EtsyReviewsModule {}
