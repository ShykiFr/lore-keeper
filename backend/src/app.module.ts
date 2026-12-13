import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module.js';
import { GamesModule } from './games/games.module.js';
import { AiModule } from './ai/ai.module.js';

@Module({
  imports: [PrismaModule, GamesModule, AiModule],
})
export class AppModule {}