import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateLanguageDto } from './dto/create-language.dto';
import { UpdateLanguageDto } from './dto/update-language.dto';

@Injectable()
export class LanguagesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateLanguageDto) {
    const title = dto.title.trim();
    const nativeTitle = dto.nativeTitle.trim();
    const shortCode = dto.shortCode.trim().toLowerCase();

    const existing = await this.prisma.language.findFirst({
      where: {
        OR: [{ title }, { nativeTitle }, { shortCode }],
      },
      select: { id: true },
    });

    if (existing) {
      throw new ConflictException(
        'Language with same title, nativeTitle, or shortCode already exists',
      );
    }

    return this.prisma.language.create({
      data: {
        title,
        nativeTitle,
        shortCode,
        isRtl: dto.isRtl ?? false,
      },
    });
  }

  async findAll() {
    return this.prisma.language.findMany({
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: number) {
    const language = await this.prisma.language.findUnique({
      where: { id },
      include: {
        partsOfSpeech: { orderBy: { position: 'asc' } },
        pronunciationCategories: { orderBy: { position: 'asc' } },
        propertyCategories: { orderBy: { position: 'asc' } },
      },
    });

    if (!language) {
      throw new NotFoundException(`Language #${id} not found`);
    }

    return language;
  }

  async update(id: number, dto: UpdateLanguageDto) {
    await this.findOne(id);

    const title = dto.title !== undefined ? dto.title.trim() : undefined;
    const nativeTitle =
      dto.nativeTitle !== undefined ? dto.nativeTitle.trim() : undefined;
    const shortCode =
      dto.shortCode !== undefined
        ? dto.shortCode.trim().toLowerCase()
        : undefined;

    const orConditions: Array<{
      title?: string;
      nativeTitle?: string;
      shortCode?: string;
    }> = [];

    if (title !== undefined) orConditions.push({ title });
    if (nativeTitle !== undefined) orConditions.push({ nativeTitle });
    if (shortCode !== undefined) orConditions.push({ shortCode });

    if (orConditions.length > 0) {
      const duplicate = await this.prisma.language.findFirst({
        where: {
          id: { not: id },
          OR: orConditions,
        },
        select: { id: true },
      });

      if (duplicate) {
        throw new ConflictException(
          'Language with same title, nativeTitle, or shortCode already exists',
        );
      }
    }

    const data: {
      title?: string;
      nativeTitle?: string;
      shortCode?: string;
      isRtl?: boolean;
    } = {};

    if (title !== undefined) data.title = title;
    if (nativeTitle !== undefined) data.nativeTitle = nativeTitle;
    if (shortCode !== undefined) data.shortCode = shortCode;
    if (dto.isRtl !== undefined) data.isRtl = dto.isRtl;

    return this.prisma.language.update({
      where: { id },
      data,
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    const usedInDictionary = await this.prisma.dictionary.findFirst({
      where: {
        OR: [{ sourceLanguageId: id }, { targetLanguageId: id }],
      },
      select: { id: true },
    });

    if (usedInDictionary) {
      throw new BadRequestException(
        `Cannot delete language #${id} because it is used in one or more dictionaries`,
      );
    }

    return this.prisma.language.delete({
      where: { id },
    });
  }
}