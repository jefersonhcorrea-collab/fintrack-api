import { Module } from '@nestjs/common';
import { AnalyticsModule } from '../analytics/analytics.module';
import { TransacaoModule } from '../transacao/transacao.module';
import { DashboardController } from './controllers/dashboard.controller';
import { DashboardService } from './services/dashboard.service';

@Module({
  imports: [AnalyticsModule, TransacaoModule],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
