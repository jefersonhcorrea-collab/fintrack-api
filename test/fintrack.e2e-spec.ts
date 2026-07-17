import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../src/auth/auth.module';
import { UsuarioModule } from '../src/usuario/usuario.module';
import { CategoriaModule } from '../src/categoria/categoria.module';
import { TransacaoModule } from '../src/transacao/transacao.module';
import { DashboardModule } from '../src/dashboard/dashboard.module';
import { AnalyticsModule } from '../src/analytics/analytics.module';
import { Usuario } from '../src/usuario/entities/usuario.entity';
import { Categoria } from '../src/categoria/entities/categoria.entity';
import { Transacao } from '../src/transacao/entities/transacao.entity';

describe('FinTrack API (e2e)', () => {
  let app: INestApplication<App>;
  let usuarioId: number;
  let categoriaReceitaId: number;
  let categoriaDespesaId: number;
  let transacaoId: number;
  let token: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'sqlite',
          database: ':memory:',
          entities: [Usuario, Categoria, Transacao],
          synchronize: true,
          dropSchema: true,
        }),
        UsuarioModule,
        AuthModule,
        CategoriaModule,
        TransacaoModule,
        AnalyticsModule,
        DashboardModule,
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('1 - Deve cadastrar um novo Usuario', async () => {
    const resposta = await request(app.getHttpServer())
      .post('/usuarios/cadastrar')
      .send({
        nome: 'Maria Financas',
        usuario: 'maria@fintrack.com',
        senha: 'maria123',
        foto: 'https://i.imgur.com/zEM4Z3S.jpeg',
      })
      .expect(201);

    usuarioId = (resposta.body as { id: number }).id;
  });

  it('2 - Nao deve cadastrar um Usuario duplicado', async () => {
    await request(app.getHttpServer())
      .post('/usuarios/cadastrar')
      .send({
        nome: 'Maria Financas',
        usuario: 'maria@fintrack.com',
        senha: 'maria123',
        foto: 'https://i.imgur.com/zEM4Z3S.jpeg',
      })
      .expect(400);
  });

  it('3 - Deve autenticar o Usuario', async () => {
    const resposta = await request(app.getHttpServer())
      .post('/usuarios/logar')
      .send({
        usuario: 'maria@fintrack.com',
        senha: 'maria123',
      })
      .expect(200);

    token = (resposta.body as { token: string }).token;
  });

  it('4 - Deve cadastrar categorias', async () => {
    const receita = await request(app.getHttpServer())
      .post('/categorias')
      .set('Authorization', token)
      .send({
        nome: 'Salario',
        descricao: 'Receita mensal principal',
        tipo: 'RECEITA',
        usuario: { id: usuarioId },
      })
      .expect(201);

    const despesa = await request(app.getHttpServer())
      .post('/categorias')
      .set('Authorization', token)
      .send({
        nome: 'Alimentacao',
        descricao: 'Gastos com mercado e restaurantes',
        tipo: 'DESPESA',
        usuario: { id: usuarioId },
      })
      .expect(201);

    categoriaReceitaId = (receita.body as { id: number }).id;
    categoriaDespesaId = (despesa.body as { id: number }).id;
  });

  it('5 - Deve listar categorias por tipo', async () => {
    await request(app.getHttpServer())
      .get('/categorias/tipo/DESPESA')
      .set('Authorization', token)
      .expect(200);
  });

  it('6 - Deve cadastrar transacoes', async () => {
    await request(app.getHttpServer())
      .post('/transacoes')
      .set('Authorization', token)
      .send({
        titulo: 'Salario mensal',
        descricao: 'Pagamento do mes',
        valor: 7850,
        tipo: 'RECEITA',
        categoria: { id: categoriaReceitaId },
        usuario: { id: usuarioId },
      })
      .expect(201);

    const despesa = await request(app.getHttpServer())
      .post('/transacoes')
      .set('Authorization', token)
      .send({
        titulo: 'Compras do mes',
        descricao: 'Mercado',
        valor: 3200,
        tipo: 'DESPESA',
        categoria: { id: categoriaDespesaId },
        usuario: { id: usuarioId },
      })
      .expect(201);

    transacaoId = (despesa.body as { id: number }).id;
  });

  it('7 - Deve atualizar uma transacao', async () => {
    await request(app.getHttpServer())
      .put('/transacoes')
      .set('Authorization', token)
      .send({
        id: transacaoId,
        titulo: 'Compras atualizadas',
        descricao: 'Mercado e feira',
        valor: 3000,
        tipo: 'DESPESA',
        categoria: { id: categoriaDespesaId },
        usuario: { id: usuarioId },
      })
      .expect(200);
  });

  it('8 - Deve consultar dashboard', async () => {
    const resposta = await request(app.getHttpServer())
      .get('/dashboard')
      .set('Authorization', token)
      .expect(200);

    expect(resposta.body).toHaveProperty('saldoAtual');
    expect(resposta.body).toHaveProperty('ultimasTransacoes');
    expect(resposta.body).toHaveProperty('gastosCategoria');
    expect(resposta.body).toHaveProperty('evolucaoMensal');
    expect(resposta.body).toHaveProperty('insights');
  });

  it('9 - Deve consultar analytics', async () => {
    await request(app.getHttpServer())
      .get('/analytics/resumo')
      .set('Authorization', token)
      .expect(200);

    await request(app.getHttpServer())
      .get('/analytics/categorias')
      .set('Authorization', token)
      .expect(200);

    await request(app.getHttpServer())
      .get('/analytics/evolucao')
      .set('Authorization', token)
      .expect(200);

    await request(app.getHttpServer())
      .get('/analytics/comparativo')
      .set('Authorization', token)
      .expect(200);

    await request(app.getHttpServer())
      .get('/analytics/insights')
      .set('Authorization', token)
      .expect(200);
  });
});
