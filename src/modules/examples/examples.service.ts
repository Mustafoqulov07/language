import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateExampleDto } from './dto/create-example.dto';
import { UpdateExampleDto } from './dto/update-example.dto';

@Injectable()
export class ExamplesService {
  constructor(private readonly prisma: PrismaService) {}

  private async ensureMeaningExists(meaningId: number) {
    const meaning = await this.prisma.meaning.findUnique({
      where: { id: meaningId },
      select: { id: true },
    });

    if (!meaning) {
      throw new NotFoundException(`Meaning #${meaningId} not found`);
    }
  }

  async create(dto: CreateExampleDto) {
    await this.ensureMeaningExists(dto.meaningId);

    return this.prisma.example.create({
      data: {
        meaningId: dto.meaningId,
        value: dto.value.trim(),
        usage: dto.usage?.trim() ?? '',
      },
      include: {
        meaning: true,
      },
    });
  }

  async findAll(meaningId?: number) {
    return this.prisma.example.findMany({
      where: meaningId !== undefined ? { meaningId } : undefined,
      include: {
        meaning: true,
      },
      orderBy: [{ id: 'asc' }],
    });
  }

  async findOne(id: number) {
    const example = await this.prisma.example.findUnique({
      where: { id },
      include: {
        meaning: true,
      },
    });

    if (!example) {
      throw new NotFoundException(`Example #${id} not found`);
    }

    return example;
  }

  async update(id: number, dto: UpdateExampleDto) {
    await this.findOne(id);

    if (dto.meaningId !== undefined) {
      await this.ensureMeaningExists(dto.meaningId);
    }

    const data: {
      meaningId?: number;
      value?: string;
      usage?: string;
    } = {};

    if (dto.meaningId !== undefined) data.meaningId = dto.meaningId;
    if (dto.value !== undefined) data.value = dto.value.trim();
    if (dto.usage !== undefined) {
      data.usage = dto.usage.trim();
    }

    return this.prisma.example.update({
      where: { id },
      data,
      include: {
        meaning: true,
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    return this.prisma.example.delete({
      where: { id },
    });
  }
}
