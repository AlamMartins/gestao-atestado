import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, isValidObjectId, Model } from 'mongoose';
import { Colaborador } from './schemas/colaborador.schema';

@Injectable()
export class ColaboradoresService {
  constructor(@InjectModel(Colaborador.name) private model: Model<Colaborador>) {}

  private normalizeCpf(cpf?: string) {
    return typeof cpf === 'string' ? cpf.replace(/\D/g, '') : cpf;
  }

  async create(data: Partial<Colaborador>) {
    // normaliza CPF para a mesma forma que o schema salva
    const cpf = this.normalizeCpf(data.cpf as unknown as string);

    // checa duplicidade (antes de tentar salvar)
    if (cpf) {
      const exists = await this.model.exists({ cpf });
      if (exists) {
        throw new BadRequestException('Usuário já cadastrado na base');
      }
    }

    try {
      return await this.model.create({ ...data, cpf });
    } catch (err: any) {
      // race condition / índice único
      if (err?.code === 11000 && (err?.keyPattern?.cpf || err?.keyValue?.cpf)) {
        throw new BadRequestException('Usuário já cadastrado na base');
      }
      throw err;
    }
  }

  private ensureValidId(id: string) {
    if (!isValidObjectId(id)) {
      throw new BadRequestException('ID inválido');
    }
  }

  async findById(id: string) {
    this.ensureValidId(id);
    const doc = await this.model.findById(id);
    if (!doc) {
      throw new NotFoundException('Usuário não identificado na base');
    }
    return doc;
  }

  async update(id: string, data: Partial<Colaborador>) {
    this.ensureValidId(id);

    // filtra undefined pra não forçar setters
    const payload = Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined)) as Partial<Colaborador>;

    // se for alterar CPF, normaliza e verifica duplicidade em outro registro
    if (payload.cpf) {
      const newCpf = this.normalizeCpf(payload.cpf as unknown as string);
      const duplicated = await this.model.exists({ _id: { $ne: id }, cpf: newCpf });
      if (duplicated) {
        throw new BadRequestException('Usuário já cadastrado na base');
      }
      payload.cpf = newCpf as any;
    }

    const doc = await this.model.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
    });

    if (!doc) {
      throw new NotFoundException('Usuário não identificado na base');
    }
    return doc;
  }

  async inativar(id: string) {
    this.ensureValidId(id);
    const doc = await this.model.findByIdAndUpdate(
      id,
      { ativo: false },
      { new: true, runValidators: true },
    );

    if (!doc) {
      throw new NotFoundException('Usuário não identificado na base');
    }
    return doc;
  }

  async list(query: { q?: string; ativo?: string; page?: string; limit?: string }) {
    const filter: FilterQuery<Colaborador> = {};
    if (query.q) {
      const q = query.q.trim();
      filter.$or = [{ nome: new RegExp(q, 'i') }, { cpf: new RegExp(this.normalizeCpf(q) ?? '') }];
    }
    if (query.ativo !== undefined) filter.ativo = query.ativo === 'true';

    const page = Math.max(parseInt(query.page ?? '1', 10), 1);
    const limit = Math.min(Math.max(parseInt(query.limit ?? '20', 10), 1), 100);

    const [items, total] = await Promise.all([
      this.model
        .find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      this.model.countDocuments(filter),
    ]);
    return { items, page, limit, total };
  }
}
