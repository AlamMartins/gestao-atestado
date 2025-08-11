// src/api/auth/auth.service.ts
import {
  Injectable,
  Logger,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { addMinutes } from 'date-fns';

import { UsersService } from '../users/users.service';
import { User, UserDocument } from '../users/user.schema';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>, // ✅ tipagem de documento
  ) {}

  /** Auto-registro (role=user) */
  async register(email: string, password: string) {
    const created = await this.users.create({ email, password, role: 'user' });
    this.logger.log(`Registro OK: ${created.email} (role=${created.role})`);
    return { ok: true, user: created };
  }

  /** Login (JWT 4h) */
  async login(email: string, password: string) {
    const user = await this.users.findByEmail(email); // retorna objeto "lean"
    if (!user) {
      this.logger.warn(`Login falhou (email não encontrado): ${email}`);
      throw new UnauthorizedException('Credenciais inválidas');
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      this.logger.warn(`Login falhou (senha incorreta): ${email}`);
      throw new UnauthorizedException('Credenciais inválidas');
    }

    const payload = { sub: user._id, email: user.email, role: user.role };
    const token = await this.jwt.signAsync(payload);
    this.logger.log(`Login OK: ${email} (role=${user.role})`);
    return { access_token: token, expires_in: '4h' };
  }

  /** Gera token de reset (5 min) e persiste hash/expiração */
  async createResetToken(email: string) {
    const norm = email.trim().toLowerCase();
    const user = await this.userModel.findOne({ email: norm }).exec(); // ✅ documento mongoose

    if (!user) {
      this.logger.warn(`Solicitação de reset para e-mail inexistente: ${norm}`);
      return null; // não vaza existência
    }

    const token = crypto.randomBytes(32).toString('hex');
    const hash = await bcrypt.hash(token, 10);

    user.resetTokenHash = hash;
    user.resetTokenExpires = addMinutes(new Date(), 5);
    await user.save(); // ✅ existe porque é UserDocument

    this.logger.log(`Token de reset gerado para ${norm} (expira em 5min)`);
    return { token, email: user.email, userId: String(user._id) };
  }

  /** Aplica nova senha a partir de um token válido */
  async resetPassword(token: string, newPassword: string) {
    if (!token || !newPassword) {
      throw new BadRequestException('Dados inválidos');
    }

    const candidates = await this.userModel
      .find({
        resetTokenExpires: { $gt: new Date() },
        resetTokenHash: { $exists: true, $ne: null },
      })
      .exec();

    let user: UserDocument | undefined;
    for (const u of candidates) {
      if (u.resetTokenHash && (await bcrypt.compare(token, u.resetTokenHash))) {
        user = u;
        break;
      }
    }

    if (!user) {
      this.logger.warn('Tentativa de reset com token inválido/expirado');
      throw new BadRequestException('Token inválido ou expirado');
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    user.resetTokenHash = undefined;
    user.resetTokenExpires = undefined;
    await user.save();

    this.logger.log(`Senha redefinida com sucesso para ${user.email}`);
    return { ok: true };
  }
}
