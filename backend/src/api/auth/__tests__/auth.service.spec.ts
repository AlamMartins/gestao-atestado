import { Test } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { AuthService } from '../auth.service';
import { UsersService } from '../../users/users.service';
import { User } from '../../users/user.schema';

describe('AuthService (unit)', () => {
  let service: AuthService;
  const usersMock = {
    findByEmail: jest.fn(),
    create: jest.fn(),
  };

  const jwtMock = { signAsync: jest.fn().mockResolvedValue('fake.jwt.token') };
  const userModelMock = {}; // não usamos nos testes abaixo

  beforeEach(async () => {
    const mod = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersMock },
        { provide: JwtService, useValue: jwtMock },
        { provide: getModelToken(User.name), useValue: userModelMock },
      ],
    }).compile();

    service = mod.get(AuthService);
    jest.clearAllMocks();
  });

  it('login() → sucesso retorna token', async () => {
    const hash = await bcrypt.hash('admin123', 10);
    usersMock.findByEmail.mockResolvedValue({
      _id: '1',
      email: 'admin@admin.com',
      role: 'admin',
      passwordHash: hash,
    });

    const res = await service.login('admin@admin.com', 'admin123');
    expect(jwtMock.signAsync).toHaveBeenCalled();
    expect(res).toEqual({ access_token: 'fake.jwt.token', expires_in: '4h' });
  });

  it('login() → senha inválida lança Unauthorized', async () => {
    const hash = await bcrypt.hash('correta', 10);
    usersMock.findByEmail.mockResolvedValue({
      _id: '1',
      email: 'x@y.com',
      role: 'user',
      passwordHash: hash,
    });

    await expect(service.login('x@y.com', 'errada')).rejects.toThrow('Credenciais inválidas');
  });

  it('register() → delega para UsersService.create', async () => {
    usersMock.create.mockResolvedValue({ _id: '2', email: 'u@u.com', role: 'user' });
    const res = await service.register('u@u.com', '123456');
    expect(usersMock.create).toHaveBeenCalledWith({ email: 'u@u.com', password: '123456', role: 'user' });
    expect(res).toEqual({ ok: true, user: { _id: '2', email: 'u@u.com', role: 'user' } });
  });
});
