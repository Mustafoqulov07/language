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
import { CreatePronunciationDto } from './dto/create-pronunciation.dto';
import { UpdatePronunciationDto } from './dto/update-pronunciation.dto';
import { PronunciationsService } from './pronunciations.service';

@ApiTags('Pronunciations')
@Controller('pronunciations')
export class PronunciationsController {
  constructor(private readonly pronunciationsService: PronunciationsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @ApiBearerAuth()
  @RequirePermissions({ resource: 'pronunciations', action: 'create' })
  @ApiOperation({ summary: 'Create a new pronunciation' })
  create(@Body() dto: CreatePronunciationDto) {
    return this.pronunciationsService.create(dto);
  }

  @Get()
  @ApiQuery({ name: 'wordId', required: false, type: Number })
  @ApiQuery({ name: 'categoryId', required: false, type: Number })
  @ApiOperation({ summary: 'Get all pronunciations' })
  findAll(
    @Query('wordId', new ParseIntPipe({ optional: true })) wordId?: number,
    @Query('categoryId', new ParseIntPipe({ optional: true }))
    categoryId?: number,
  ) {
    return this.pronunciationsService.findAll(wordId, categoryId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get pronunciation by ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.pronunciationsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @ApiBearerAuth()
  @RequirePermissions({ resource: 'pronunciations', action: 'update' })
  @ApiOperation({ summary: 'Update a pronunciation' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePronunciationDto,
  ) {
    return this.pronunciationsService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @ApiBearerAuth()
  @RequirePermissions({ resource: 'pronunciations', action: 'delete' })
  @ApiOperation({ summary: 'Delete a pronunciation' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.pronunciationsService.remove(id);
  }
}
