import { Module } from '@nestjs/common';
import { FirebaseModule } from '../firebase/firebase.module';
import { TeamController } from './team.controller';
import { TeamService } from './team.service';

@Module({
  imports: [FirebaseModule],
  controllers: [TeamController],
  providers: [TeamService],
})
export class TeamModule {}
