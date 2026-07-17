import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeleteResult, ILike, Repository } from 'typeorm';
import { Categoria } from '../entities/categoria.entity';

@Injectable()
export class CategoriaService {
  constructor(
    @InjectRepository(Categoria)
    private categoriaRepository: Repository<Categoria>,
  ) {}

  async findAll(usuarioId: number): Promise<Categoria[]> {
    return await this.categoriaRepository.find({
      where: {
        usuario: { id: usuarioId },
      },
      relations: {
        usuario: true,
        transacao: true,
      },
    });
  }

  async findById(id: number, usuarioId: number): Promise<Categoria> {
    const categoria = await this.categoriaRepository.findOne({
      where: { 
        id,
        usuario: { id: usuarioId },
      },
      relations: {
        usuario: true,
        transacao: true,
      },
    });

    if (!categoria)
      throw new HttpException(
        'Categoria nao encontrada!',
        HttpStatus.NOT_FOUND,
      );

    return categoria;
  }

  async findByNome(nome: string, usuarioId: number): Promise<Categoria[]> {
    return await this.categoriaRepository.find({
      where: { 
        nome: ILike(`%${nome}%`),
        usuario: { id: usuarioId },
      },
      relations: {
        usuario: true,
        transacao: true,
      },
    });
  }

  async findByTipo(tipo: string, usuarioId: number): Promise<Categoria[]> {
    return await this.categoriaRepository.find({
      where: { 
        tipo: tipo.toUpperCase(),
        usuario: { id: usuarioId },
      },
      relations: {
        usuario: true,
        transacao: true,
      },
    });
  }

  async create(categoria: Categoria, usuarioId: number): Promise<Categoria> {
    categoria.tipo = categoria.tipo.toUpperCase();
    categoria.usuario = { id: usuarioId } as any;
    return await this.categoriaRepository.save(categoria);
  }

  async update(categoria: Categoria, usuarioId: number): Promise<Categoria> {
    await this.findById(categoria.id, usuarioId);
    categoria.tipo = categoria.tipo.toUpperCase();
    categoria.usuario = { id: usuarioId } as any;
    return await this.categoriaRepository.save(categoria);
  }

  async delete(id: number, usuarioId: number): Promise<DeleteResult> {
    await this.findById(id, usuarioId);
    return await this.categoriaRepository.delete(id);
  }
}
