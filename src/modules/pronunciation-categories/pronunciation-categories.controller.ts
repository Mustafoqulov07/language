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
import { CreatePronunciationCategoryDto } from './dto/create-pronunciation-category.dto';
import { UpdatePronunciationCategoryDto } from './dto/update-pronunciation-category.dto';
import { PronunciationCategoriesService } from './pronunciation-categories.service';

@ApiTags('Pronunciation Categories')
@Controller('pronunciation-categories')
export class PronunciationCategoriesController {
  constructor(
    private readonly pronunciationCategoriesService: PronunciationCategoriesService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @ApiBearerAuth()
  @RequirePermissions({
    resource: 'pronunciation-categories',
    action: 'create',
  })
  @ApiOperation({ summary: 'Create a new pronunciation category' })
  create(@Body() dto: CreatePronunciationCategoryDto) {
    return this.pronunciationCategoriesService.create(dto);
  }

  @Get()
  @ApiQuery({ name: 'languageId', required: false, type: Number })
  @ApiOperation({ summary: 'Get all pronunciation categories' })
  findAll(
    @Query('languageId', new ParseIntPipe({ optional: true }))
    languageId?: number,
  ) {
    return this.pronunciationCategoriesService.findAll(languageId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get pronunciation category by ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.pronunciationCategoriesService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @ApiBearerAuth()
  @RequirePermissions({
    resource: 'pronunciation-categories',
    action: 'update',
  })
  @ApiOperation({ summary: 'Update a pronunciation category' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePronunciationCategoryDto,
  ) {
    return this.pronunciationCategoriesService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @ApiBearerAuth()
  @RequirePermissions({
    resource: 'pronunciation-categories',
    action: 'delete',
  })
  @ApiOperation({ summary: 'Delete a pronunciation category' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.pronunciationCategoriesService.remove(id);
  }
}
