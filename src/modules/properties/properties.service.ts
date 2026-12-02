import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePropertyDto } from './dto/create-property.dto';
import { UpdatePropertyDto } from './dto/update-property.dto';

@Injectable()
export class PropertiesService {
  constructor(private readonly prisma: PrismaService) {}

  private async ensureCategoryExists(categoryId: number) {
    const category = await this.prisma.propertyCategory.findUnique({
      where: { id: categoryId },
      select: { id: true },
    });

    if (!category) {
      throw new NotFoundException(`PropertyCategory #${categoryId} not found`);
    }
  }

  async create(dto: CreatePropertyDto) {
    await this.ensureCategoryExists(dto.categoryId);

    const value = dto.value.trim();

    const duplicate = await this.prisma.property.findFirst({
      where: {
        categoryId: dto.categoryId,
        value,
      },
      select: { id: true },
    });

    if (duplicate) {
      throw new ConflictException(
        `Property "${value}" already exists for category #${dto.categoryId}`,
      );
    }

    return this.prisma.property.create({
      data: {
        categoryId: dto.categoryId,
        value,
        description: dto.description?.trim() || null,
        position: dto.position ?? 1,
      },
      include: {
        category: true,
      },
    });
  }

  async findAll(categoryId?: number) {
    return this.prisma.property.findMany({
      where: categoryId !== undefined ? { categoryId } : undefined,
      include: {
        category: true,
      },
      orderBy: [{ categoryId: 'asc' }, { position: 'asc' }, { id: 'asc' }],
    });
  }

  async findOne(id: number) {
    const property = await this.prisma.property.findUnique({
      where: { id },
      include: {
        category: true,
      },
    });

    if (!property) {
      throw new NotFoundException(`Property #${id} not found`);
    }

    return property;
  }

  async update(id: number, dto: UpdatePropertyDto) {
    const current = await this.findOne(id);
    const nextCategoryId = dto.categoryId ?? current.categoryId;

    if (dto.categoryId !== undefined) {
      await this.ensureCategoryExists(nextCategoryId);
    }

    const nextValue =
      dto.value !== undefined ? dto.value.trim() : current.value;

    if (dto.value !== undefined || dto.categoryId !== undefined) {
      const duplicate = await this.prisma.property.findFirst({
        where: {
          categoryId: nextCategoryId,
          value: nextValue,
          NOT: { id },
        },
        select: { id: true },
      });

      if (duplicate) {
        throw new ConflictException(
          `Property "${nextValue}" already exists for category #${nextCategoryId}`,
        );
      }
    }

    const data: {
      categoryId?: number;
      value?: string;
      description?: string | null;
      position?: number;
    } = {};

    if (dto.categoryId !== undefined) data.categoryId = dto.categoryId;
    if (dto.value !== undefined) data.value = nextValue;
    if (dto.description !== undefined) {
      data.description = dto.description.trim() || null;
    }
    if (dto.position !== undefined) data.position = dto.position;

    return this.prisma.property.update({
      where: { id },
      data,
      include: {
        category: true,
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    const linkedMeaningsCount = await this.prisma.meaningProperty.count({
      where: { propertyId: id },
    });

    if (linkedMeaningsCount > 0) {
      throw new ConflictException(
        `Property #${id} cannot be deleted because ${linkedMeaningsCount} meaning(s) reference it`,
      );
    }

    return this.prisma.property.delete({
      where: { id },
    });
  }
}