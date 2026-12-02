import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePartOfSpeechDto } from './dto/create-part-of-speech.dto';
import { UpdatePartOfSpeechDto } from './dto/update-part-of-speech.dto';

@Injectable()
export class PartsOfSpeechService {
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

  async create(dto: CreatePartOfSpeechDto) {
    await this.ensureLanguageExists(dto.languageId);

    const title = dto.title.trim();

    const duplicate = await this.prisma.partOfSpeech.findFirst({
      where: {
        languageId: dto.languageId,
        title,
      },
      select: { id: true },
    });

    if (duplicate) {
      throw new ConflictException(
        `Part of speech "${title}" already exists for language #${dto.languageId}`,
      );
    }

    return this.prisma.partOfSpeech.create({
      data: {
        languageId: dto.languageId,
        title,
        shortTitle: dto.shortTitle?.trim() || null,
        description: dto.description?.trim() || null,
        position: dto.position ?? 1,
      },
      include: {
        language: true,
      },
    });
  }

  async findAll(languageId?: number) {
    return this.prisma.partOfSpeech.findMany({
      where: languageId !== undefined ? { languageId } : undefined,
      include: {
        language: true,
      },
      orderBy: [{ languageId: 'asc' }, { position: 'asc' }, { id: 'asc' }],
    });
  }

  async findOne(id: number) {
    const pos = await this.prisma.partOfSpeech.findUnique({
      where: { id },
      include: {
        language: true,
      },
    });

    if (!pos) {
      throw new NotFoundException(`PartOfSpeech #${id} not found`);
    }

    return pos;
  }

  async update(id: number, dto: UpdatePartOfSpeechDto) {
    const current = await this.findOne(id);
    const nextLanguageId = dto.languageId ?? current.languageId;

    if (dto.languageId !== undefined) {
      await this.ensureLanguageExists(nextLanguageId);
    }

    const nextTitle =
      dto.title !== undefined ? dto.title.trim() : current.title;

    if (dto.title !== undefined || dto.languageId !== undefined) {
      const duplicate = await this.prisma.partOfSpeech.findFirst({
        where: {
          languageId: nextLanguageId,
          title: nextTitle,
          NOT: { id },
        },
        select: { id: true },
      });

      if (duplicate) {
        throw new ConflictException(
          `Part of speech "${nextTitle}" already exists for language #${nextLanguageId}`,
        );
      }
    }

    const data: {
      languageId?: number;
      title?: string;
      shortTitle?: string | null;
      description?: string | null;
      position?: number;
    } = {};

    if (dto.languageId !== undefined) data.languageId = dto.languageId;
    if (dto.title !== undefined) data.title = nextTitle;
    if (dto.shortTitle !== undefined) {
      data.shortTitle = dto.shortTitle.trim() || null;
    }
    if (dto.description !== undefined) {
      data.description = dto.description.trim() || null;
    }
    if (dto.position !== undefined) data.position = dto.position;

    return this.prisma.partOfSpeech.update({
      where: { id },
      data,
      include: {
        language: true,
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    const linkedWordsCount = await this.prisma.word.count({
      where: { partOfSpeechId: id },
    });

    if (linkedWordsCount > 0) {
      throw new ConflictException(
        `PartOfSpeech #${id} cannot be deleted because ${linkedWordsCount} word(s) reference it`,
      );
    }

    return this.prisma.partOfSpeech.delete({
      where: { id },
    });
  }
}