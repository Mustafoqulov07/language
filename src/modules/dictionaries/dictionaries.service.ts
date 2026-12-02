import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateDictionaryDto } from './dto/create-dictionary.dto';
import { UpdateDictionaryDto } from './dto/update-dictionary.dto';

@Injectable()
export class DictionariesService {
  constructor(private readonly prisma: PrismaService) {}

  private async validateLanguages(
    sourceLanguageId: number,
    targetLanguageId: number,
  ) {
    if (sourceLanguageId === targetLanguageId) {
      throw new BadRequestException(
        'sourceLanguageId and targetLanguageId must be different',
      );
    }

    const [sourceLang, targetLang] = await Promise.all([
      this.prisma.language.findUnique({
        where: { id: sourceLanguageId },
        select: { id: true },
      }),
      this.prisma.language.findUnique({
        where: { id: targetLanguageId },
        select: { id: true },
      }),
    ]);

    if (!sourceLang) {
      throw new NotFoundException(
        `Source language #${sourceLanguageId} not found`,
      );
    }

    if (!targetLang) {
      throw new NotFoundException(
        `Target language #${targetLanguageId} not found`,
      );
    }
  }

  async create(dto: CreateDictionaryDto) {
    await this.validateLanguages(dto.sourceLanguageId, dto.targetLanguageId);

    return this.prisma.dictionary.create({
      data: {
        title: dto.title.trim(),
        description: dto.description?.trim() || null,
        sourceLanguageId: dto.sourceLanguageId,
        targetLanguageId: dto.targetLanguageId,
        isActive: dto.isActive ?? false,
      },
      include: {
        sourceLanguage: true,
        targetLanguage: true,
      },
    });
  }

  async findAll(onlyActive?: boolean) {
    return this.prisma.dictionary.findMany({
      where: onlyActive !== undefined ? { isActive: onlyActive } : undefined,
      include: {
        sourceLanguage: true,
        targetLanguage: true,
      },
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: number) {
    const dictionary = await this.prisma.dictionary.findUnique({
      where: { id },
      include: {
        sourceLanguage: true,
        targetLanguage: true,
        _count: {
          select: { words: true },
        },
      },
    });

    if (!dictionary) {
      throw new NotFoundException(`Dictionary #${id} not found`);
    }

    return dictionary;
  }

  async update(id: number, dto: UpdateDictionaryDto) {
    const current = await this.findOne(id);

    const nextSourceId = dto.sourceLanguageId ?? current.sourceLanguageId;
    const nextTargetId = dto.targetLanguageId ?? current.targetLanguageId;

    if (
      dto.sourceLanguageId !== undefined ||
      dto.targetLanguageId !== undefined
    ) {
      await this.validateLanguages(nextSourceId, nextTargetId);
    }

    const data: {
      title?: string;
      description?: string | null;
      sourceLanguageId?: number;
      targetLanguageId?: number;
      isActive?: boolean;
    } = {};

    if (dto.title !== undefined) data.title = dto.title.trim();
    if (dto.description !== undefined) {
      data.description = dto.description.trim() || null;
    }
    if (dto.sourceLanguageId !== undefined) {
      data.sourceLanguageId = dto.sourceLanguageId;
    }
    if (dto.targetLanguageId !== undefined) {
      data.targetLanguageId = dto.targetLanguageId;
    }
    if (dto.isActive !== undefined) data.isActive = dto.isActive;

    return this.prisma.dictionary.update({
      where: { id },
      data,
      include: {
        sourceLanguage: true,
        targetLanguage: true,
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    return this.prisma.dictionary.delete({
      where: { id },
    });
  }
}