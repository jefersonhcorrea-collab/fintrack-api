import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transacao } from '../../transacao/entities/transacao.entity';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(Transacao)
    private transacaoRepository: Repository<Transacao>,
  ) {}

  async resumo(usuarioId: number) {
    const transacoes = await this.buscarTransacoes(usuarioId);
    const hoje = new Date();
    const mesAtual = hoje.getMonth();
    const anoAtual = hoje.getFullYear();
    const transacoesMes = transacoes.filter((transacao) => {
      const data = new Date(transacao.data);
      return data.getMonth() === mesAtual && data.getFullYear() === anoAtual;
    });

    const receitasMes = this.somarPorTipo(transacoesMes, 'RECEITA');
    const despesasMes = this.somarPorTipo(transacoesMes, 'DESPESA');

    return {
      saldoAtual: this.saldo(transacoes),
      receitasMes,
      despesasMes,
      economiaMes: receitasMes - despesasMes,
    };
  }

  async categorias(usuarioId: number) {
    const despesas = (await this.buscarTransacoes(usuarioId)).filter(
      (transacao) => transacao.tipo === 'DESPESA',
    );
    const total = this.somar(despesas);
    const mapa = new Map<string, number>();

    despesas.forEach((transacao) => {
      const categoria = transacao.categoria?.nome ?? 'Sem categoria';
      mapa.set(categoria, (mapa.get(categoria) ?? 0) + Number(transacao.valor));
    });

    return Array.from(mapa.entries()).map(([categoria, valor]) => ({
      categoria,
      valor,
      percentual: total > 0 ? Number(((valor / total) * 100).toFixed(2)) : 0,
    }));
  }

  async evolucao(usuarioId: number) {
    const transacoes = await this.buscarTransacoes(usuarioId);
    const mapa = new Map<string, { receitas: number; despesas: number }>();

    transacoes.forEach((transacao) => {
      const data = new Date(transacao.data);
      const mes = `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}`;
      const atual = mapa.get(mes) ?? { receitas: 0, despesas: 0 };

      if (transacao.tipo === 'RECEITA')
        atual.receitas += Number(transacao.valor);
      if (transacao.tipo === 'DESPESA')
        atual.despesas += Number(transacao.valor);

      mapa.set(mes, atual);
    });

    return Array.from(mapa.entries())
      .map(([mes, valores]) => ({
        mes,
        receitas: valores.receitas,
        despesas: valores.despesas,
        saldo: valores.receitas - valores.despesas,
      }))
      .sort((a, b) => a.mes.localeCompare(b.mes));
  }

  async comparativo(usuarioId: number) {
    const transacoes = await this.buscarTransacoes(usuarioId);

    return {
      receitas: this.somarPorTipo(transacoes, 'RECEITA'),
      despesas: this.somarPorTipo(transacoes, 'DESPESA'),
    };
  }

  async insights(usuarioId: number) {
    const transacoes = await this.buscarTransacoes(usuarioId);
    const categorias = await this.categorias(usuarioId);
    const maiorDespesa = this.maiorPorTipo(transacoes, 'DESPESA');
    const maiorReceita = this.maiorPorTipo(transacoes, 'RECEITA');
    const principalCategoria = categorias.sort((a, b) => b.valor - a.valor)[0];
    const insights: string[] = [];

    if (principalCategoria)
      insights.push(
        `Sua maior categoria de gasto foi ${principalCategoria.categoria}.`,
      );

    if (maiorDespesa)
      insights.push(`Sua maior despesa foi ${maiorDespesa.titulo}.`);

    if (maiorReceita)
      insights.push(`Sua maior receita foi ${maiorReceita.titulo}.`);

    insights.push(`Seu saldo atual e R$${this.saldo(transacoes).toFixed(2)}.`);

    return insights;
  }

  private async buscarTransacoes(usuarioId: number): Promise<Transacao[]> {
    return await this.transacaoRepository.find({
      where: {
        usuario: { id: usuarioId },
      },
      relations: {
        categoria: true,
        usuario: true,
      },
      order: { data: 'DESC' },
    });
  }

  private somar(transacoes: Transacao[]): number {
    return transacoes.reduce(
      (total, transacao) => total + Number(transacao.valor),
      0,
    );
  }

  private somarPorTipo(transacoes: Transacao[], tipo: string): number {
    return this.somar(
      transacoes.filter((transacao) => transacao.tipo === tipo),
    );
  }

  private saldo(transacoes: Transacao[]): number {
    return (
      this.somarPorTipo(transacoes, 'RECEITA') -
      this.somarPorTipo(transacoes, 'DESPESA')
    );
  }

  private maiorPorTipo(
    transacoes: Transacao[],
    tipo: string,
  ): Transacao | undefined {
    return transacoes
      .filter((transacao) => transacao.tipo === tipo)
      .sort((a, b) => Number(b.valor) - Number(a.valor))[0];
  }
}
