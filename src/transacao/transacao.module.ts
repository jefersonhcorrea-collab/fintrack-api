import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoriaModule } from '../categoria/categoria.module';
import { UsuarioModule } from '../usuario/usuario.module';
import { TransacaoController } from './controllers/transacao.controller';
import { Transacao } from './entities/transacao.entity';
import { TransacaoService } from './services/transacao.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Transacao]),
    CategoriaModule,
    UsuarioModule,
  ],
  providers: [TransacaoService],
  controllers: [TransacaoController],
  exports: [TypeOrmModule, TransacaoService],
})
export class TransacaoModule {}
