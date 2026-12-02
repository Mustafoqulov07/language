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
import { CreateExampleDto } from './dto/create-example.dto';
import { UpdateExampleDto } from './dto/update-example.dto';
import { ExamplesService } from './examples.service';

@ApiTags('Examples')
@Controller('examples')
export class ExamplesController {
  constructor(private readonly examplesService: ExamplesService) {}

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @ApiBearerAuth()
  @RequirePermissions({ resource: 'examples', action: 'create' })
  @ApiOperation({ summary: 'Create a new example' })
  create(@Body() dto: CreateExampleDto) {
    return this.examplesService.create(dto);
  }

  @Get()
  @ApiQuery({ name: 'meaningId', required: false, type: Number })
  @ApiOperation({ summary: 'Get all examples' })
  findAll(
    @Query('meaningId', new ParseIntPipe({ optional: true }))
    meaningId?: number,
  ) {
    return this.examplesService.findAll(meaningId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get example by ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.examplesService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @ApiBearerAuth()
  @RequirePermissions({ resource: 'examples', action: 'update' })
  @ApiOperation({ summary: 'Update an example' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateExampleDto) {
    return this.examplesService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @ApiBearerAuth()
  @RequirePermissions({ resource: 'examples', action: 'delete' })
  @ApiOperation({ summary: 'Delete an example' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.examplesService.remove(id);
  }
}
