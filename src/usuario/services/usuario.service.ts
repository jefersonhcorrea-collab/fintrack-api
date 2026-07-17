import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Usuario } from '../entities/usuario.entity';
import { Repository } from 'typeorm';
import { Bcrypt } from '../../auth/bcrypt/bcrypt';

@Injectable()
export class UsuarioService {
  constructor(
    @InjectRepository(Usuario)
    private usuarioRepository: Repository<Usuario>,
    private bcrypt: Bcrypt,
  ) {}

  async findByUsuario(usuario: string): Promise<Usuario | null> {
    //ATENÇÃO UNDEFINED POR NULL
    return await this.usuarioRepository.findOne({
      where: {
        usuario: usuario,
      },
    });
  }

  async findAll(): Promise<Usuario[]> {
    return await this.usuarioRepository.find();
  }

  async findById(id: number): Promise<Usuario> {
    const usuario = await this.usuarioRepository.findOne({
      where: {
        id,
      },
    });

    if (!usuario)
      throw new HttpException('Usuario não encontrado!', HttpStatus.NOT_FOUND);

    return usuario;
  }

  async create(usuario: Usuario): Promise<Usuario> {
    const buscaUsuario = await this.findByUsuario(usuario.usuario);

    if (buscaUsuario)
      throw new HttpException('O usuário já existe!', HttpStatus.BAD_REQUEST);

    usuario.senha = await this.bcrypt.criptografarSenha(usuario.senha);
    return await this.usuarioRepository.save(usuario);
  }

  async update(usuario: Usuario): Promise<Usuario> {
    const usuarioExistente = await this.findById(usuario.id);

    if (usuario.usuario) {
      const buscaUsuario = await this.findByUsuario(usuario.usuario);

      if (buscaUsuario && buscaUsuario.id !== usuario.id)
        throw new HttpException(
          'Usuário (e-mail) já Cadastrado!',
          HttpStatus.BAD_REQUEST,
        );
    }

    const dadosAtualizacao: Partial<Usuario> = {
      ...usuario,
      nome: usuario.nome ?? usuarioExistente.nome,
      usuario: usuario.usuario ?? usuarioExistente.usuario,
      foto: usuario.foto ?? usuarioExistente.foto,
    };

    if (usuario.senha && usuario.senha.trim() !== '') {
      dadosAtualizacao.senha = await this.bcrypt.criptografarSenha(usuario.senha);
    } else {
      dadosAtualizacao.senha = usuarioExistente.senha;
    }

    return await this.usuarioRepository.save({
      ...usuarioExistente,
      ...dadosAtualizacao,
    });
  }
}
