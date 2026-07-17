import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guard';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { AnalyticsService } from '../services/analytics.service';

@ApiTags('Analytics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('/analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('/resumo')
  @HttpCode(HttpStatus.OK)
  resumo(@CurrentUser() user: any) {
    return this.analyticsService.resumo(user.id);
  }

  @Get('/categorias')
  @HttpCode(HttpStatus.OK)
  categorias(@CurrentUser() user: any) {
    return this.analyticsService.categorias(user.id);
  }

  @Get('/evolucao')
  @HttpCode(HttpStatus.OK)
  evolucao(@CurrentUser() user: any) {
    return this.analyticsService.evolucao(user.id);
  }

  @Get('/comparativo')
  @HttpCode(HttpStatus.OK)
  comparativo(@CurrentUser() user: any) {
    return this.analyticsService.comparativo(user.id);
  }

  @Get('/insights')
  @HttpCode(HttpStatus.OK)
  insights(@CurrentUser() user: any) {
    return this.analyticsService.insights(user.id);
  }
}
