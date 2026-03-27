import { Module } from '@nestjs/common';
import { FirebaseModule } from '../firebase/firebase.module';
import { BrandingController } from './branding.controller';
import { BrandingService } from './branding.service';

@Module({
  imports: [FirebaseModule],
  controllers: [BrandingController],
  providers: [BrandingService],
})
export class BrandingModule {}
