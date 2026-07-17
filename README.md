# FinTrack API

API REST para um sistema SaaS de Controle Financeiro Pessoal, criada com NestJS 11 e TypeScript, usando arquitetura modular e organizacao por dominio.

## Stack

- Node.js
- TypeScript
- NestJS 11
- Express
- TypeORM
- PostgreSQL em producao
- MySQL em desenvolvimento
- SQLite em memoria para testes
- Passport Local
- Passport JWT
- JWT
- bcrypt
- class-validator
- class-transformer
- Swagger
- Jest
- Supertest
- ESLint
- Prettier
- ConfigModule / dotenv

## Modulos

- `auth`: login, JWT, guards, strategies e bcrypt
- `usuario`: cadastro, listagem, busca e atualizacao de usuarios
- `categoria`: CRUD de categorias financeiras
- `transacao`: CRUD de receitas e despesas
- `dashboard`: consolidacao dos principais indicadores
- `analytics`: consultas agregadas para BI
- `data`: configuracoes de banco para desenvolvimento e producao

## Entidades

### Usuario

- `id`
- `nome`
- `usuario`
- `senha`
- `foto`
- relacionamento 1:N com `Categoria`
- relacionamento 1:N com `Transacao`

### Categoria

- `id`
- `nome`
- `descricao`
- `tipo`: `RECEITA` ou `DESPESA`
- relacionamento N:1 com `Usuario`
- relacionamento 1:N com `Transacao`

### Transacao

- `id`
- `titulo`
- `descricao`
- `valor`
- `tipo`: `RECEITA` ou `DESPESA`
- `data`
- relacionamento N:1 com `Categoria`
- relacionamento N:1 com `Usuario`

## Endpoints Principais

### Usuario/Auth

- `POST /usuarios/cadastrar`
- `POST /usuarios/logar`
- `GET /usuarios/all`
- `GET /usuarios/:id`
- `PUT /usuarios/atualizar`

### Categoria

- `GET /categorias`
- `GET /categorias/:id`
- `GET /categorias/nome/:nome`
- `GET /categorias/tipo/:tipo`
- `POST /categorias`
- `PUT /categorias`
- `DELETE /categorias/:id`

### Transacao

- `GET /transacoes`
- `GET /transacoes/:id`
- `GET /transacoes/tipo/:tipo`
- `GET /transacoes/periodo?inicio=2026-01-01&fim=2026-01-31`
- `POST /transacoes`
- `PUT /transacoes`
- `DELETE /transacoes/:id`

### Dashboard e Analytics

- `GET /dashboard`
- `GET /analytics/resumo`
- `GET /analytics/categorias`
- `GET /analytics/evolucao`
- `GET /analytics/comparativo`
- `GET /analytics/insights`

## Execucao

```bash
npm install
npm run start:dev
```

A API sobe por padrao na porta `4000`.

## Swagger

```text
http://localhost:4000/swagger
```

## Testes

```bash
npm run test:e2e
npm run test
npm run test:cov
```

## Build

```bash
npm run build
npm run start:prod
```
