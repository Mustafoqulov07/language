import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { PartsOfSpeechController } from './parts-of-speech.controller';
import { PartsOfSpeechService } from './parts-of-speech.service';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [PartsOfSpeechController],
  providers: [PartsOfSpeechService],
  exports: [PartsOfSpeechService],
})
export class PartsOfSpeechModule {}
