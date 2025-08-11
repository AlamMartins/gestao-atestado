import { Test } from '@nestjs/testing';
import { UsersController } from '../users.controller';
import { UsersService } from '../users.service';

describe('UsersController (unit)', () => {
  let ctrl: UsersController;
  const usersMock = {
    list: jest.fn(),
    create: jest.fn(),
    findById: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const mod = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [{ provide: UsersService, useValue: usersMock }],
    }).compile();

    ctrl = mod.get(UsersController);
  });

  it('health() → { ok: true }', () => {
    expect(ctrl.health()).toEqual({ ok: true });
  });

  it('me() → retorna req.user', () => {
    const req = { user: { userId: '1', email: 'a@a.com', role: 'admin' } } as any;
    expect(ctrl.me(req)).toEqual(req.user);
  });
});
