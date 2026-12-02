import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePronunciationCategoryDto } from './dto/create-pronunciation-category.dto';
import { UpdatePronunciationCategoryDto } from './dto/update-pronunciation-category.dto';

@Injectable()
export class PronunciationCategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  private async ensureLanguageExists(languageId: number) {
    const language = await this.prisma.language.findUnique({
      where: { id: languageId },
      select: { id: true },
    });

    if (!language) {
      throw new NotFoundException(`Language #${languageId} not found`);
    }
  }

  async create(dto: CreatePronunciationCategoryDto) {
    await this.ensureLanguageExists(dto.languageId);

    const title = dto.title.trim();

    const duplicate = await this.prisma.pronunciationCategory.findFirst({
      where: {
        languageId: dto.languageId,
        title,
      },
      select: { id: true },
    });

    if (duplicate) {
      throw new ConflictException(
        `PronunciationCategory "${title}" already exists for language #${dto.languageId}`,
      );
    }

    return this.prisma.pronunciationCategory.create({
      data: {
        languageId: dto.languageId,
        title,
        description: dto.description?.trim() || null,
        position: dto.position ?? 1,
      },
      include: {
        language: true,
      },
    });
  }

  async findAll(languageId?: number) {
    return this.prisma.pronunciationCategory.findMany({
      where: languageId !== undefined ? { languageId } : undefined,
      include: {
        language: true,
      },
      orderBy: [{ languageId: 'asc' }, { position: 'asc' }, { id: 'asc' }],
    });
  }

  async findOne(id: number) {
    const category = await this.prisma.pronunciationCategory.findUnique({
      where: { id },
      include: {
        language: true,
      },
    });

    if (!category) {
      throw new NotFoundException(`PronunciationCategory #${id} not found`);
    }

    return category;
  }

  async update(id: number, dto: UpdatePronunciationCategoryDto) {
    const current = await this.findOne(id);
    const nextLanguageId = dto.languageId ?? current.languageId;

    if (dto.languageId !== undefined) {
      await this.ensureLanguageExists(nextLanguageId);
    }

    const nextTitle =
      dto.title !== undefined ? dto.title.trim() : current.title;

    if (dto.title !== undefined || dto.languageId !== undefined) {
      const duplicate = await this.prisma.pronunciationCategory.findFirst({
        where: {
          languageId: nextLanguageId,
          title: nextTitle,
          NOT: { id },
        },
        select: { id: true },
      });

      if (duplicate) {
        throw new ConflictException(
          `PronunciationCategory "${nextTitle}" already exists for language #${nextLanguageId}`,
        );
      }
    }

    const data: {
      languageId?: number;
      title?: string;
      description?: string | null;
      position?: number;
    } = {};

    if (dto.languageId !== undefined) data.languageId = dto.languageId;
    if (dto.title !== undefined) data.title = nextTitle;
    if (dto.description !== undefined) {
      data.description = dto.description.trim() || null;
    }
    if (dto.position !== undefined) data.position = dto.position;

    return this.prisma.pronunciationCategory.update({
      where: { id },
      data,
      include: {
        language: true,
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    const linkedPronunciationsCount = await this.prisma.pronunciation.count({
      where: { categoryId: id },
    });

    if (linkedPronunciationsCount > 0) {
      throw new ConflictException(
        `PronunciationCategory #${id} cannot be deleted because ${linkedPronunciationsCount} pronunciation(s) reference it`,
      );
    }

    return this.prisma.pronunciationCategory.delete({
      where: { id },
    });
  }
}