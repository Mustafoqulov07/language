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
import { CreatePartOfSpeechDto } from './dto/create-part-of-speech.dto';
import { UpdatePartOfSpeechDto } from './dto/update-part-of-speech.dto';
import { PartsOfSpeechService } from './parts-of-speech.service';

@ApiTags('Parts of Speech')
@Controller('parts-of-speech')
export class PartsOfSpeechController {
  constructor(private readonly partsOfSpeechService: PartsOfSpeechService) {}

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @ApiBearerAuth()
  @RequirePermissions({ resource: 'parts-of-speech', action: 'create' })
  @ApiOperation({ summary: 'Create a new part of speech' })
  create(@Body() dto: CreatePartOfSpeechDto) {
    return this.partsOfSpeechService.create(dto);
  }

  @Get()
  @ApiQuery({ name: 'languageId', required: false, type: Number })
  @ApiOperation({ summary: 'Get all parts of speech' })
  findAll(
    @Query('languageId', new ParseIntPipe({ optional: true }))
    languageId?: number,
  ) {
    return this.partsOfSpeechService.findAll(languageId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get part of speech by ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.partsOfSpeechService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @ApiBearerAuth()
  @RequirePermissions({ resource: 'parts-of-speech', action: 'update' })
  @ApiOperation({ summary: 'Update a part of speech' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePartOfSpeechDto,
  ) {
    return this.partsOfSpeechService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @ApiBearerAuth()
  @RequirePermissions({ resource: 'parts-of-speech', action: 'delete' })
  @ApiOperation({ summary: 'Delete a part of speech' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.partsOfSpeechService.remove(id);
  }
}
