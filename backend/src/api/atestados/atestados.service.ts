import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, isValidObjectId, Model } from 'mongoose';
import { Atestado } from './schemas/atestado.schema';
import { Colaborador } from '../colaboradores/schemas/colaborador.schema';

@Injectable()
export class AtestadosService {
  constructor(
    @InjectModel(Atestado.name) private atestadoModel: Model<Atestado>,
    @InjectModel(Colaborador.name) private colabModel: Model<Colaborador>,
  ) {}

  private async ensureColaborador(id: string) {
    if (!isValidObjectId(id)) throw new BadRequestException('ID de colaborador inválido');
    const exists = await this.colabModel.exists({ _id: id, ativo: true });
    if (!exists) throw new NotFoundException('Colaborador não encontrado ou inativo');
  }

  async create(data: {
    colaboradorId: string;
    dataHora: Date;
    diasAfastamento: number;
    cid: { code: string; title: string; id?: string };
    observacoes?: string;
  }) {
    await this.ensureColaborador(data.colaboradorId);
    return this.atestadoModel.create({
      colaborador: data.colaboradorId,
      dataHora: data.dataHora,
      diasAfastamento: data.diasAfastamento,
      cid: data.cid,
      observacoes: data.observacoes,
    });
  }

  async findById(id: string) {
    if (!isValidObjectId(id)) throw new BadRequestException('ID inválido');
    const doc = await this.atestadoModel
      .findById(id)
      .populate('colaborador', 'nome cpf cargo ativo');
    if (!doc) throw new NotFoundException('Atestado não encontrado');
    return doc;
  }

  async list(query: {
    colaboradorId?: string;
    inicio?: string; // ISO
    fim?: string;    // ISO
    cidCode?: string;
    page?: string;
    limit?: string;
    order?: 'asc' | 'desc';
  }) {
    const filter: FilterQuery<Atestado> = {};

    if (query.colaboradorId) {
      if (!isValidObjectId(query.colaboradorId)) {
        throw new BadRequestException('ID de colaborador inválido');
      }
      filter.colaborador = query.colaboradorId;
    }

    if (query.cidCode) {
      filter['cid.code'] = new RegExp(`^${query.cidCode.trim()}`, 'i');
    }

    if (query.inicio || query.fim) {
      filter.dataHora = {};
      if (query.inicio) filter.dataHora.$gte = new Date(query.inicio);
      if (query.fim) filter.dataHora.$lte = new Date(query.fim);
    }

    const page = Math.max(parseInt(query.page ?? '1', 10), 1);
    const limit = Math.min(Math.max(parseInt(query.limit ?? '20', 10), 1), 100);
    const sortDir = (query.order ?? 'desc') === 'asc' ? 1 : -1;

    const [items, total] = await Promise.all([
      this.atestadoModel
        .find(filter)
        .populate('colaborador', 'nome cpf cargo ativo')
        .sort({ dataHora: sortDir })
        .skip((page - 1) * limit)
        .limit(limit),
      this.atestadoModel.countDocuments(filter),
    ]);

    return { items, page, limit, total };
  }
}
