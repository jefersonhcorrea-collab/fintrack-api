import { Injectable } from '@nestjs/common';
import { AnalyticsService } from '../../analytics/services/analytics.service';
import { TransacaoService } from '../../transacao/services/transacao.service';

@Injectable()
export class DashboardService {
  constructor(
    private analyticsService: AnalyticsService,
    private transacaoService: TransacaoService,
  ) {}

  async dashboard(usuarioId: number) {
    const resumo = await this.analyticsService.resumo(usuarioId);
    const ultimasTransacoes = await this.transacaoService.ultimasTransacoes(usuarioId);
    const gastosCategoria = await this.analyticsService.categorias(usuarioId);
    const evolucaoMensal = await this.analyticsService.evolucao(usuarioId);
    const insights = await this.analyticsService.insights(usuarioId);

    return {
      saldoAtual: resumo.saldoAtual,
      receitas: resumo.receitasMes,
      despesas: resumo.despesasMes,
      economia: resumo.economiaMes,
      ultimasTransacoes,
      gastosCategoria,
      evolucaoMensal,
      insights,
    };
  }
}
