import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { DocumentsService } from '../../application/services/documents.service';
import { CreateDocumentDto, UpdateDocumentDto } from '../../application/dto/document.dto';
import { PaginationDto } from '../../application/dto/case.dto';
import { RequirePermissions } from '../decorators/require-permissions.decorator';
import { PermissionCode } from '../../domain/permissions';
import { CurrentUser } from '../decorators/current-user.decorator';

@ApiTags('Documents')
@ApiBearerAuth()
@Controller('documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Get()
  @RequirePermissions(PermissionCode.DOCUMENTS_READ)
  findAll(@Query() query: PaginationDto) {
    return this.documentsService.findAll(query);
  }

  @Get(':id')
  @RequirePermissions(PermissionCode.DOCUMENTS_READ)
  findOne(@Param('id') id: string) {
    return this.documentsService.findOne(id);
  }

  @Post()
  @RequirePermissions(PermissionCode.DOCUMENTS_CREATE)
  create(@Body() dto: CreateDocumentDto, @CurrentUser() user: { id: string }) {
    return this.documentsService.create(dto, user.id);
  }

  @Put(':id')
  @RequirePermissions(PermissionCode.DOCUMENTS_UPDATE)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateDocumentDto,
    @CurrentUser() user: { id: string },
  ) {
    return this.documentsService.update(id, dto, user.id);
  }

  @Delete(':id')
  @RequirePermissions(PermissionCode.DOCUMENTS_DELETE)
  remove(@Param('id') id: string, @CurrentUser() user: { id: string }) {
    return this.documentsService.remove(id, user.id);
  }
}
