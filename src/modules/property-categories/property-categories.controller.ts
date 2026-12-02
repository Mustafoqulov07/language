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
import { CreatePropertyCategoryDto } from './dto/create-property-category.dto';
import { UpdatePropertyCategoryDto } from './dto/update-property-category.dto';
import { PropertyCategoriesService } from './property-categories.service';

@ApiTags('Property Categories')
@Controller('property-categories')
export class PropertyCategoriesController {
  constructor(
    private readonly propertyCategoriesService: PropertyCategoriesService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @ApiBearerAuth()
  @RequirePermissions({ resource: 'property-categories', action: 'create' })
  @ApiOperation({ summary: 'Create a new property category' })
  create(@Body() dto: CreatePropertyCategoryDto) {
    return this.propertyCategoriesService.create(dto);
  }

  @Get()
  @ApiQuery({ name: 'languageId', required: false, type: Number })
  @ApiOperation({ summary: 'Get all property categories' })
  findAll(
    @Query('languageId', new ParseIntPipe({ optional: true }))
    languageId?: number,
  ) {
    return this.propertyCategoriesService.findAll(languageId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get property category by ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.propertyCategoriesService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @ApiBearerAuth()
  @RequirePermissions({ resource: 'property-categories', action: 'update' })
  @ApiOperation({ summary: 'Update a property category' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePropertyCategoryDto,
  ) {
    return this.propertyCategoriesService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @ApiBearerAuth()
  @RequirePermissions({ resource: 'property-categories', action: 'delete' })
  @ApiOperation({ summary: 'Delete a property category' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.propertyCategoriesService.remove(id);
  }
}
