import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePronunciationDto } from './dto/create-pronunciation.dto';
import { UpdatePronunciationDto } from './dto/update-pronunciation.dto';

@Injectable()
export class PronunciationsService {
  constructor(private readonly prisma: PrismaService) {}

  private async ensureWordExists(wordId: number) {
    const word = await this.prisma.word.findUnique({
      where: { id: wordId },
      select: { id: true },
    });

    if (!word) {
      throw new NotFoundException(`Word #${wordId} not found`);
    }
  }

  private async ensureCategoryExists(categoryId: number) {
    const category = await this.prisma.pronunciationCategory.findUnique({
      where: { id: categoryId },
      select: { id: true },
    });

    if (!category) {
      throw new NotFoundException(
        `PronunciationCategory #${categoryId} not found`,
      );
    }
  }

  async create(dto: CreatePronunciationDto) {
    await Promise.all([
      this.ensureWordExists(dto.wordId),
      this.ensureCategoryExists(dto.categoryId),
    ]);

    return this.prisma.pronunciation.create({
      data: {
        wordId: dto.wordId,
        categoryId: dto.categoryId,
        value: dto.value.trim(),
        audio: dto.audio?.trim() || null,
      },
      include: {
        word: true,
        category: true,
      },
    });
  }

  async findAll(wordId?: number, categoryId?: number) {
    return this.prisma.pronunciation.findMany({
      where: {
        ...(wordId !== undefined ? { wordId } : {}),
        ...(categoryId !== undefined ? { categoryId } : {}),
      },
      include: {
        word: true,
        category: true,
      },
      orderBy: [{ id: 'asc' }],
    });
  }

  async findOne(id: number) {
    const pronunciation = await this.prisma.pronunciation.findUnique({
      where: { id },
      include: {
        word: true,
        category: true,
      },
    });

    if (!pronunciation) {
      throw new NotFoundException(`Pronunciation #${id} not found`);
    }

    return pronunciation;
  }

  async update(id: number, dto: UpdatePronunciationDto) {
    await this.findOne(id);

    if (dto.wordId !== undefined) {
      await this.ensureWordExists(dto.wordId);
    }

    if (dto.categoryId !== undefined) {
      await this.ensureCategoryExists(dto.categoryId);
    }

    const data: {
      wordId?: number;
      categoryId?: number;
      value?: string;
      audio?: string | null;
    } = {};

    if (dto.wordId !== undefined) data.wordId = dto.wordId;
    if (dto.categoryId !== undefined) data.categoryId = dto.categoryId;
    if (dto.value !== undefined) data.value = dto.value.trim();
    if (dto.audio !== undefined) {
      data.audio = dto.audio.trim() || null;
    }

    return this.prisma.pronunciation.update({
      where: { id },
      data,
      include: {
        word: true,
        category: true,
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    return this.prisma.pronunciation.delete({
      where: { id },
    });
  }
}