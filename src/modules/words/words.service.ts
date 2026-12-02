import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateWordDto } from './dto/create-word.dto';
import { UpdateWordDto } from './dto/update-word.dto';

@Injectable()
export class WordsService {
  constructor(private readonly prisma: PrismaService) {}

  private normalize(text: string): string {
    return text.trim().toLowerCase();
  }

  private async ensureDictionaryExists(dictionaryId: number) {
    const dictionary = await this.prisma.dictionary.findUnique({
      where: { id: dictionaryId },
      select: { id: true, wordCount: true },
    });

    if (!dictionary) {
      throw new NotFoundException(`Dictionary #${dictionaryId} not found`);
    }

    return dictionary;
  }

  private async ensurePartOfSpeechExists(partOfSpeechId: number) {
    const pos = await this.prisma.partOfSpeech.findUnique({
      where: { id: partOfSpeechId },
      select: { id: true },
    });

    if (!pos) {
      throw new NotFoundException(`PartOfSpeech #${partOfSpeechId} not found`);
    }
  }

  async create(dto: CreateWordDto) {
    await Promise.all([
      this.ensureDictionaryExists(dto.dictionaryId),
      this.ensurePartOfSpeechExists(dto.partOfSpeechId),
    ]);

    const value = dto.value.trim();
    const normalizedValue =
      dto.normalizedValue?.trim() || this.normalize(value);

    const duplicate = await this.prisma.word.findFirst({
      where: {
        dictionaryId: dto.dictionaryId,
        partOfSpeechId: dto.partOfSpeechId,
        normalizedValue,
      },
      select: { id: true },
    });

    if (duplicate) {
      throw new ConflictException(
        `Word "${value}" already exists in dictionary #${dto.dictionaryId} for partOfSpeech #${dto.partOfSpeechId}`,
      );
    }

    const [created] = await this.prisma.$transaction([
      this.prisma.word.create({
        data: {
          dictionaryId: dto.dictionaryId,
          partOfSpeechId: dto.partOfSpeechId,
          value,
          normalizedValue,
        },
        include: {
          dictionary: true,
          partOfSpeech: true,
          meanings: {
            orderBy: [{ position: 'asc' }, { id: 'asc' }],
          },
          pronunciations: true,
        },
      }),
      this.prisma.dictionary.update({
        where: { id: dto.dictionaryId },
        data: {
          wordCount: { increment: 1 },
        },
      }),
    ]);

    return created;
  }

  async findAll(
    dictionaryId?: number,
    partOfSpeechId?: number,
    search?: string,
  ) {
    const trimmedSearch = search?.trim();
    const normalizedSearch = trimmedSearch?.toLowerCase();

    return this.prisma.word.findMany({
      where: {
        ...(dictionaryId !== undefined ? { dictionaryId } : {}),
        ...(partOfSpeechId !== undefined ? { partOfSpeechId } : {}),
        ...(normalizedSearch && trimmedSearch
          ? {
              OR: [
                { normalizedValue: { contains: normalizedSearch } },
                { value: { contains: trimmedSearch } },
              ],
            }
          : {}),
      },
      include: {
        dictionary: true,
        partOfSpeech: true,
        meanings: {
          orderBy: [{ position: 'asc' }, { id: 'asc' }],
        },
        pronunciations: true,
      },
      orderBy: [{ id: 'desc' }],
    });
  }

  async findOne(id: number) {
    const word = await this.prisma.word.findUnique({
      where: { id },
      include: {
        dictionary: true,
        partOfSpeech: true,
        meanings: {
          orderBy: [{ position: 'asc' }, { id: 'asc' }],
          include: {
            examples: true,
            properties: {
              include: { property: true },
            },
          },
        },
        pronunciations: {
          include: { category: true },
        },
      },
    });

    if (!word) {
      throw new NotFoundException(`Word #${id} not found`);
    }

    return word;
  }

  async update(id: number, dto: UpdateWordDto) {
    const current = await this.findOne(id);
    const nextDictionaryId = dto.dictionaryId ?? current.dictionaryId;
    const nextPartOfSpeechId = dto.partOfSpeechId ?? current.partOfSpeechId;

    const nextDictionary =
      dto.dictionaryId !== undefined
        ? await this.ensureDictionaryExists(nextDictionaryId)
        : null;

    if (dto.partOfSpeechId !== undefined) {
      await this.ensurePartOfSpeechExists(nextPartOfSpeechId);
    }

    const nextValue =
      dto.value !== undefined ? dto.value.trim() : current.value;
    const nextNormalizedValue =
      dto.normalizedValue !== undefined
        ? dto.normalizedValue.trim() || this.normalize(nextValue)
        : dto.value !== undefined
          ? this.normalize(nextValue)
          : current.normalizedValue;

    const duplicate = await this.prisma.word.findFirst({
      where: {
        dictionaryId: nextDictionaryId,
        partOfSpeechId: nextPartOfSpeechId,
        normalizedValue: nextNormalizedValue,
        NOT: { id },
      },
      select: { id: true },
    });

    if (duplicate) {
      throw new ConflictException(
        `Word "${nextValue}" already exists in dictionary #${nextDictionaryId} for partOfSpeech #${nextPartOfSpeechId}`,
      );
    }

    const data: {
      dictionaryId?: number;
      partOfSpeechId?: number;
      value?: string;
      normalizedValue?: string;
    } = {};

    if (dto.dictionaryId !== undefined) data.dictionaryId = dto.dictionaryId;
    if (dto.partOfSpeechId !== undefined) {
      data.partOfSpeechId = dto.partOfSpeechId;
    }
    if (dto.value !== undefined) data.value = nextValue;
    if (dto.normalizedValue !== undefined || dto.value !== undefined) {
      data.normalizedValue = nextNormalizedValue;
    }

    if (nextDictionaryId !== current.dictionaryId) {
      const oldDict = await this.prisma.dictionary.findUnique({
        where: { id: current.dictionaryId },
        select: { wordCount: true },
      });
      const safeDecremented = Math.max(0, (oldDict?.wordCount ?? 1) - 1);

      const [updated] = await this.prisma.$transaction([
        this.prisma.word.update({
          where: { id },
          data,
          include: {
            dictionary: true,
            partOfSpeech: true,
          },
        }),
        this.prisma.dictionary.update({
          where: { id: current.dictionaryId },
          data: { wordCount: safeDecremented },
        }),
        this.prisma.dictionary.update({
          where: { id: nextDictionaryId },
          data: {
            wordCount: (nextDictionary?.wordCount ?? 0) + 1,
          },
        }),
      ]);

      return updated;
    }

    return this.prisma.word.update({
      where: { id },
      data,
      include: {
        dictionary: true,
        partOfSpeech: true,
      },
    });
  }

  async remove(id: number) {
    const word = await this.findOne(id);
    const dict = await this.prisma.dictionary.findUnique({
      where: { id: word.dictionaryId },
      select: { wordCount: true },
    });
    const safeDecremented = Math.max(0, (dict?.wordCount ?? 1) - 1);

    const [deleted] = await this.prisma.$transaction([
      this.prisma.word.delete({
        where: { id },
      }),
      this.prisma.dictionary.update({
        where: { id: word.dictionaryId },
        data: { wordCount: safeDecremented },
      }),
    ]);

    return deleted;
  }
}