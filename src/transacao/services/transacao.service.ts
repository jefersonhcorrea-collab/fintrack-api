import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, DeleteResult, Repository } from 'typeorm';
import { CategoriaService } from '../../categoria/services/categoria.service';
import { UsuarioService } from '../../usuario/services/usuario.service';
import { Transacao } from '../entities/transacao.entity';

@Injectable()
export class TransacaoService {
  constructor(
    @InjectRepository(Transacao)
    private transacaoRepository: Repository<Transacao>,
    private categoriaService: CategoriaService,
    private usuarioService: UsuarioService,
  ) {}

  async findAll(usuarioId: number): Promise<Transacao[]> {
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

  async findById(id: number, usuarioId: number): Promise<Transacao> {
    const transacao = await this.transacaoRepository.findOne({
      where: { 
        id,
        usuario: { id: usuarioId },
      },
      relations: {
        categoria: true,
        usuario: true,
      },
    });

    if (!transacao)
      throw new HttpException(
        'Transacao nao encontrada!',
        HttpStatus.NOT_FOUND,
      );

    return transacao;
  }

  async findByTipo(tipo: string, usuarioId: number): Promise<Transacao[]> {
    return await this.transacaoRepository.find({
      where: { 
        tipo: tipo.toUpperCase(),
        usuario: { id: usuarioId },
      },
      relations: {
        categoria: true,
        usuario: true,
      },
      order: { data: 'DESC' },
    });
  }

  async findByPeriodo(
    inicio: string,
    fim: string,
    usuarioId: number,
  ): Promise<Transacao[]> {
    if (!inicio || !fim)
      throw new HttpException(
        'Informe inicio e fim do periodo!',
        HttpStatus.BAD_REQUEST,
      );

    return await this.transacaoRepository.find({
      where: {
        data: Between(new Date(inicio), new Date(fim)),
        usuario: { id: usuarioId },
      },
      relations: {
        categoria: true,
        usuario: true,
      },
      order: { data: 'DESC' },
    });
  }

  async create(transacao: Transacao, usuarioId: number): Promise<Transacao> {
    await this.validarRelacionamentos(transacao, usuarioId);
    transacao.tipo = transacao.tipo.toUpperCase();
    transacao.usuario = { id: usuarioId } as any;
    return await this.transacaoRepository.save(transacao);
  }

  async update(transacao: Transacao, usuarioId: number): Promise<Transacao> {
    await this.findById(transacao.id, usuarioId);
    await this.validarRelacionamentos(transacao, usuarioId);
    transacao.tipo = transacao.tipo.toUpperCase();
    transacao.usuario = { id: usuarioId } as any;
    return await this.transacaoRepository.save(transacao);
  }

  async delete(id: number, usuarioId: number): Promise<DeleteResult> {
    await this.findById(id, usuarioId);
    return await this.transacaoRepository.delete(id);
  }

  async ultimasTransacoes(usuarioId: number, limite = 5): Promise<Transacao[]> {
    return await this.transacaoRepository.find({
      where: {
        usuario: { id: usuarioId },
      },
      relations: {
        categoria: true,
        usuario: true,
      },
      order: { data: 'DESC' },
      take: limite,
    });
  }

  private async validarRelacionamentos(
    transacao: Transacao,
    usuarioId: number,
  ): Promise<void> {
    if (transacao.categoria) {
      const categoria = await this.categoriaService.findById(
        transacao.categoria.id,
        usuarioId,
      );

      if (!categoria)
        throw new HttpException(
          'Categoria nao encontrada!',
          HttpStatus.NOT_FOUND,
        );
    }

    if (transacao.usuario) {
      const usuario = await this.usuarioService.findById(transacao.usuario.id);

      if (!usuario || usuario.id !== usuarioId)
        throw new HttpException(
          'Usuario nao encontrado ou nao autorizado!',
          HttpStatus.NOT_FOUND,
        );
    }
  }
}
