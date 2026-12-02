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
import { CreateMeaningDto } from './dto/create-meaning.dto';
import { UpdateMeaningDto } from './dto/update-meaning.dto';
import { MeaningsService } from './meanings.service';

@ApiTags('Meanings')
@Controller('meanings')
export class MeaningsController {
  constructor(private readonly meaningsService: MeaningsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @ApiBearerAuth()
  @RequirePermissions({ resource: 'meanings', action: 'create' })
  @ApiOperation({ summary: 'Create a new meaning' })
  create(@Body() dto: CreateMeaningDto) {
    return this.meaningsService.create(dto);
  }

  @Get()
  @ApiQuery({ name: 'wordId', required: false, type: Number })
  @ApiOperation({ summary: 'Get all meanings' })
  findAll(
    @Query('wordId', new ParseIntPipe({ optional: true })) wordId?: number,
  ) {
    return this.meaningsService.findAll(wordId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get meaning by ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.meaningsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @ApiBearerAuth()
  @RequirePermissions({ resource: 'meanings', action: 'update' })
  @ApiOperation({ summary: 'Update a meaning' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMeaningDto) {
    return this.meaningsService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @ApiBearerAuth()
  @RequirePermissions({ resource: 'meanings', action: 'delete' })
  @ApiOperation({ summary: 'Delete a meaning' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.meaningsService.remove(id);
  }
}
