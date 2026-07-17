import { UsuarioService } from './usuario.service';
import { Usuario } from '../entities/usuario.entity';

describe('UsuarioService', () => {
  let service: UsuarioService;
  let usuarioRepository: {
    findOne: jest.Mock;
    save: jest.Mock;
    find: jest.Mock;
  };
  let bcrypt: {
    criptografarSenha: jest.Mock;
  };

  beforeEach(() => {
    usuarioRepository = {
      findOne: jest.fn(),
      save: jest.fn(),
      find: jest.fn(),
    };

    bcrypt = {
      criptografarSenha: jest.fn(),
    };

    service = new UsuarioService(usuarioRepository as any, bcrypt as any);
  });

  it('deve preservar a senha atual quando a atualização não enviar uma nova senha', async () => {
    const usuarioExistente = {
      id: 1,
      nome: 'Maria',
      usuario: 'maria@email.com',
      senha: 'hash-antigo',
    } as Usuario;

    usuarioRepository.findOne.mockResolvedValueOnce(usuarioExistente);
    usuarioRepository.save.mockResolvedValueOnce(usuarioExistente);

    const resultado = await service.update({
      id: 1,
      nome: 'Maria Silva',
      usuario: 'maria@email.com',
    } as Usuario);

    expect(bcrypt.criptografarSenha).not.toHaveBeenCalled();
    expect(usuarioRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({ senha: 'hash-antigo' }),
    );
    expect(resultado.senha).toBe('hash-antigo');
  });
});
