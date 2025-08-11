// src/api/users/users.service.ts
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, isValidObjectId, Model } from 'mongoose';
import * as bcrypt from 'bcrypt';

import { User, UserDocument } from './user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private readonly model: Model<UserDocument>) {}

  async findAll() {
    const items = await this.model
      .find({}, { email: 1, role: 1, createdAt: 1 })
      .sort({ createdAt: -1 })
      .lean();

    return items.map(({ _id, email, role, createdAt }) => ({
      _id,
      email,
      role,
      createdAt,
    }));
  }

  async findOne(id: string) {
    const user = await this.model
      .findById(id, { email: 1, role: 1, createdAt: 1 })
      .lean();
    if (!user) throw new NotFoundException('Usuário não encontrado');

    const { _id, email, role, createdAt } = user;
    return { _id, email, role, createdAt };
  }

  async findByEmail(email: string) {
    const norm = email.trim().toLowerCase();
    return this.model.findOne({ email: norm }).lean(); // mantém passwordHash para login
  }

  async ensureAdmin(email: string, password: string) {
    const norm = email.trim().toLowerCase();
    const exists = await this.model.findOne({ email: norm });
    if (exists) return;
    const passwordHash = await bcrypt.hash(password, 10);
    await this.model.create({ email: norm, passwordHash, role: 'admin' });
  }

  async create(dto: CreateUserDto) {
    const email = dto.email.trim().toLowerCase();
    const exists = await this.model.findOne({ email });
    if (exists) throw new BadRequestException('E-mail já cadastrado');

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.model.create({
      email,
      passwordHash,
      role: dto.role ?? 'user',
    });

    return { _id: user._id, email: user.email, role: user.role };
  }

  async list(query: { q?: string; page?: string; limit?: string }) {
    const filter: FilterQuery<User> = {};
    if (query.q) {
      const q = query.q.trim().toLowerCase();
      filter.email = new RegExp(q, 'i');
    }
    const page = Math.max(parseInt(query.page ?? '1', 10), 1);
    const limit = Math.min(Math.max(parseInt(query.limit ?? '20', 10), 1), 100);

    const [items, total] = await Promise.all([
      this.model
        .find(filter, { email: 1, role: 1, createdAt: 1 })
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      this.model.countDocuments(filter),
    ]);

    const sanitized = items.map(({ _id, email, role, createdAt }) => ({
      _id,
      email,
      role,
      createdAt,
    }));
    return { items: sanitized, page, limit, total };
  }

  async findById(id: string) {
    if (!isValidObjectId(id)) throw new BadRequestException('ID inválido');
    const user = await this.model
      .findById(id, { email: 1, role: 1, createdAt: 1 })
      .lean();
    if (!user) throw new NotFoundException('Usuário não encontrado');
    const { _id, email, role, createdAt } = user;
    return { _id, email, role, createdAt };
  }

  async update(id: string, dto: UpdateUserDto) {
    if (!isValidObjectId(id)) throw new BadRequestException('ID inválido');

    const payload: Partial<User> = {};
    if (dto.email) {
      const email = dto.email.trim().toLowerCase();
      const dup = await this.model.exists({ _id: { $ne: id }, email });
      if (dup) throw new BadRequestException('E-mail já cadastrado');
      payload.email = email as any;
    }
    if (dto.role) payload.role = dto.role;
    if (dto.password) payload.passwordHash = await bcrypt.hash(dto.password, 10);

    const updated = await this.model.findByIdAndUpdate(id, payload, { new: true });
    if (!updated) throw new NotFoundException('Usuário não encontrado');

    return { _id: updated._id, email: updated.email, role: updated.role };
  }

  async remove(id: string) {
    if (!isValidObjectId(id)) throw new BadRequestException('ID inválido');
    const deleted = await this.model.findByIdAndDelete(id);
    if (!deleted) throw new NotFoundException('Usuário não encontrado');
    return { ok: true };
  }
}
