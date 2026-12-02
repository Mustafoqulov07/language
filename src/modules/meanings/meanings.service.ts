import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateMeaningDto } from './dto/create-meaning.dto';
import { UpdateMeaningDto } from './dto/update-meaning.dto';

@Injectable()
export class MeaningsService {
  constructor(private readonly prisma: PrismaService) {}

  private normalize(text: string): string {
    return text.trim().toLowerCase();
  }

  private async ensureWordExists(wordId: number) {
    const word = await this.prisma.word.findUnique({
      where: { id: wordId },
      select: { id: true },
    });

    if (!word) {
      throw new NotFoundException(`Word #${wordId} not found`);
    }
  }

  private async ensurePropertiesExist(propertyIds: number[]) {
    if (!propertyIds.length) return;

    const uniqueIds = Array.from(new Set(propertyIds));
    const found = await this.prisma.property.findMany({
      where: { id: { in: uniqueIds } },
      select: { id: true },
    });

    if (found.length !== uniqueIds.length) {
      const foundIds = new Set(found.map((p) => p.id));
      const missing = uniqueIds.filter((id) => !foundIds.has(id));
      throw new BadRequestException(
        `Invalid property IDs: ${missing.join(', ')}`,
      );
    }
  }

  async create(dto: CreateMeaningDto) {
    await this.ensureWordExists(dto.wordId);

    if (dto.propertyIds?.length) {
      await this.ensurePropertiesExist(dto.propertyIds);
    }

    const value = dto.value.trim();
    const normalizedValue =
      dto.normalizedValue?.trim() || this.normalize(value);
    const uniquePropertyIds = dto.propertyIds
      ? Array.from(new Set(dto.propertyIds))
      : [];

    return this.prisma.meaning.create({
      data: {
        wordId: dto.wordId,
        shortValue: dto.shortValue?.trim() || null,
        value,
        normalizedValue,
        notes: dto.notes?.trim() || null,
        cefrLevel: dto.cefrLevel ?? null,
        position: dto.position ?? 1,
        properties: uniquePropertyIds.length
          ? {
              create: uniquePropertyIds.map((propertyId) => ({ propertyId })),
            }
          : undefined,
      },
      include: {
        word: true,
        examples: true,
        properties: {
          include: { property: true },
        },
      },
    });
  }

  async findAll(wordId?: number) {
    return this.prisma.meaning.findMany({
      where: wordId !== undefined ? { wordId } : undefined,
      include: {
        word: true,
        examples: true,
        properties: {
          include: { property: true },
        },
      },
      orderBy: [{ wordId: 'asc' }, { position: 'asc' }, { id: 'asc' }],
    });
  }

  async findOne(id: number) {
    const meaning = await this.prisma.meaning.findUnique({
      where: { id },
      include: {
        word: true,
        examples: true,
        properties: {
          include: { property: true },
        },
      },
    });

    if (!meaning) {
      throw new NotFoundException(`Meaning #${id} not found`);
    }

    return meaning;
  }

  async update(id: number, dto: UpdateMeaningDto) {
    const current = await this.findOne(id);

    if (dto.wordId !== undefined) {
      await this.ensureWordExists(dto.wordId);
    }

    if (dto.propertyIds !== undefined) {
      await this.ensurePropertiesExist(dto.propertyIds);
    }

    const nextValue =
      dto.value !== undefined ? dto.value.trim() : current.value;

    const data: {
      wordId?: number;
      shortValue?: string | null;
      value?: string;
      normalizedValue?: string | null;
      notes?: string | null;
      cefrLevel?: typeof current.cefrLevel;
      position?: number;
    } = {};

    if (dto.wordId !== undefined) data.wordId = dto.wordId;
    if (dto.shortValue !== undefined) {
      data.shortValue = dto.shortValue.trim() || null;
    }
    if (dto.value !== undefined) data.value = nextValue;
    if (dto.normalizedValue !== undefined) {
      data.normalizedValue = dto.normalizedValue.trim() || null;
    } else if (dto.value !== undefined) {
      data.normalizedValue = this.normalize(nextValue);
    }
    if (dto.notes !== undefined) {
      data.notes = dto.notes.trim() || null;
    }
    if (dto.cefrLevel !== undefined) data.cefrLevel = dto.cefrLevel;
    if (dto.position !== undefined) data.position = dto.position;

    if (dto.propertyIds !== undefined) {
      const uniquePropertyIds = Array.from(new Set(dto.propertyIds));
      const [, updated] = await this.prisma.$transaction([
        this.prisma.meaningProperty.deleteMany({
          where: { meaningId: id },
        }),
        this.prisma.meaning.update({
          where: { id },
          data: {
            ...data,
            properties: uniquePropertyIds.length
              ? {
                  create: uniquePropertyIds.map((propertyId) => ({
                    propertyId,
                  })),
                }
              : undefined,
          },
          include: {
            word: true,
            examples: true,
            properties: {
              include: { property: true },
            },
          },
        }),
      ]);

      return updated;
    }

    return this.prisma.meaning.update({
      where: { id },
      data,
      include: {
        word: true,
        examples: true,
        properties: {
          include: { property: true },
        },
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    return this.prisma.meaning.delete({
      where: { id },
    });
  }
}