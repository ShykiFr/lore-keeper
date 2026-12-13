import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiAuthGuard } from '../common/guards/api-auth.guard.js';
import { AiService } from './ai.service.js';
import { RecommendGameDto } from './dto/recommend-game.dto.js';

@Controller('ai')
@UseGuards(ApiAuthGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('recommend')
  recommend(@Body() dto: RecommendGameDto) {
    return this.aiService.recommendGames(dto);
  }
}