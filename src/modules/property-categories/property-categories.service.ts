import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePropertyCategoryDto } from './dto/create-property-category.dto';
import { UpdatePropertyCategoryDto } from './dto/update-property-category.dto';

@Injectable()
export class PropertyCategoriesService {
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

  async create(dto: CreatePropertyCategoryDto) {
    await this.ensureLanguageExists(dto.languageId);

    const title = dto.title.trim();

    const duplicate = await this.prisma.propertyCategory.findFirst({
      where: {
        languageId: dto.languageId,
        title,
      },
      select: { id: true },
    });

    if (duplicate) {
      throw new ConflictException(
        `Property category "${title}" already exists for language #${dto.languageId}`,
      );
    }

    return this.prisma.propertyCategory.create({
      data: {
        languageId: dto.languageId,
        title,
        description: dto.description?.trim() || null,
        isMutuallyExclusive: dto.isMutuallyExclusive ?? false,
        position: dto.position ?? 1,
      },
      include: {
        language: true,
        properties: {
          orderBy: [{ position: 'asc' }, { id: 'asc' }],
        },
      },
    });
  }

  async findAll(languageId?: number) {
    return this.prisma.propertyCategory.findMany({
      where: languageId !== undefined ? { languageId } : undefined,
      include: {
        language: true,
        properties: {
          orderBy: [{ position: 'asc' }, { id: 'asc' }],
        },
      },
      orderBy: [{ languageId: 'asc' }, { position: 'asc' }, { id: 'asc' }],
    });
  }

  async findOne(id: number) {
    const category = await this.prisma.propertyCategory.findUnique({
      where: { id },
      include: {
        language: true,
        properties: {
          orderBy: [{ position: 'asc' }, { id: 'asc' }],
        },
      },
    });

    if (!category) {
      throw new NotFoundException(`PropertyCategory #${id} not found`);
    }

    return category;
  }

  async update(id: number, dto: UpdatePropertyCategoryDto) {
    const current = await this.findOne(id);
    const nextLanguageId = dto.languageId ?? current.languageId;

    if (dto.languageId !== undefined) {
      await this.ensureLanguageExists(nextLanguageId);
    }

    const nextTitle =
      dto.title !== undefined ? dto.title.trim() : current.title;

    if (dto.title !== undefined || dto.languageId !== undefined) {
      const duplicate = await this.prisma.propertyCategory.findFirst({
        where: {
          languageId: nextLanguageId,
          title: nextTitle,
          NOT: { id },
        },
        select: { id: true },
      });

      if (duplicate) {
        throw new ConflictException(
          `Property category "${nextTitle}" already exists for language #${nextLanguageId}`,
        );
      }
    }

    const data: {
      languageId?: number;
      title?: string;
      description?: string | null;
      isMutuallyExclusive?: boolean;
      position?: number;
    } = {};

    if (dto.languageId !== undefined) data.languageId = dto.languageId;
    if (dto.title !== undefined) data.title = nextTitle;
    if (dto.description !== undefined) {
      data.description = dto.description.trim() || null;
    }
    if (dto.isMutuallyExclusive !== undefined) {
      data.isMutuallyExclusive = dto.isMutuallyExclusive;
    }
    if (dto.position !== undefined) data.position = dto.position;

    return this.prisma.propertyCategory.update({
      where: { id },
      data,
      include: {
        language: true,
        properties: {
          orderBy: [{ position: 'asc' }, { id: 'asc' }],
        },
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    const linkedPosCount = await this.prisma.posPropertyCategory.count({
      where: { propertyCategoryId: id },
    });

    if (linkedPosCount > 0) {
      throw new ConflictException(
        `PropertyCategory #${id} cannot be deleted because ${linkedPosCount} part(s) of speech reference it`,
      );
    }

    return this.prisma.propertyCategory.delete({
      where: { id },
    });
  }
}