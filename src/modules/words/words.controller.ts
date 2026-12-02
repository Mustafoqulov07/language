import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { CreateWordDto } from './dto/create-word.dto';
import { UpdateWordDto } from './dto/update-word.dto';
import { WordsService } from './words.service';

@ApiTags('Words')
@Controller('words')
export class WordsController {
  constructor(private readonly wordsService: WordsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @ApiBearerAuth()
  @RequirePermissions({ resource: 'words', action: 'create' })
  @ApiOperation({ summary: 'Create a new word' })
  create(@Body() dto: CreateWordDto) {
    return this.wordsService.create(dto);
  }

  @Get()
  @ApiQuery({ name: 'dictionaryId', required: false, type: Number })
  @ApiQuery({ name: 'partOfSpeechId', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiOperation({ summary: 'Get all words' })
  findAll(
    @Query('dictionaryId', new ParseIntPipe({ optional: true }))
    dictionaryId?: number,
    @Query('partOfSpeechId', new ParseIntPipe({ optional: true }))
    partOfSpeechId?: number,
    @Query('search') search?: string,
  ) {
    return this.wordsService.findAll(dictionaryId, partOfSpeechId, search);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get word by ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.wordsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @ApiBearerAuth()
  @RequirePermissions({ resource: 'words', action: 'update' })
  @ApiOperation({ summary: 'Update a word' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateWordDto) {
    return this.wordsService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @ApiBearerAuth()
  @RequirePermissions({ resource: 'words', action: 'delete' })
  @ApiOperation({ summary: 'Delete a word' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.wordsService.remove(id);
  }
}
