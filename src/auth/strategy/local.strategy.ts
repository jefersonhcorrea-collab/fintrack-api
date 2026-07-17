import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-local';
import { AuthService } from '../services/auth.service';
import { Usuario } from '../../usuario/entities/usuario.entity';

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly authService: AuthService) {
    super({ usernameField: 'usuario', passwordField: 'senha' });
  }

  async validate(
    usuario: string,
    senha: string,
  ): Promise<Omit<Usuario, 'senha'>> {
    const validaUsuario = await this.authService.validateUser(usuario, senha);

    if (!validaUsuario) {
      throw new UnauthorizedException('Usuario e/ou senha incorretos!');
    }

    return validaUsuario;
  }
}
