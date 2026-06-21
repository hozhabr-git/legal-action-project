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
import { NoticesService } from '../../application/services/notices.service';
import { CreateNoticeDto, UpdateNoticeDto } from '../../application/dto/notice.dto';
import { PaginationDto } from '../../application/dto/case.dto';
import { RequirePermissions } from '../decorators/require-permissions.decorator';
import { PermissionCode } from '../../domain/permissions';
import { CurrentUser } from '../decorators/current-user.decorator';

@ApiTags('Notices')
@ApiBearerAuth()
@Controller('notices')
export class NoticesController {
  constructor(private readonly noticesService: NoticesService) {}

  @Get()
  @RequirePermissions(PermissionCode.NOTICES_READ)
  findAll(@Query() query: PaginationDto) {
    return this.noticesService.findAll(query);
  }

  @Get(':id')
  @RequirePermissions(PermissionCode.NOTICES_READ)
  findOne(@Param('id') id: string) {
    return this.noticesService.findOne(id);
  }

  @Post()
  @RequirePermissions(PermissionCode.NOTICES_CREATE)
  create(@Body() dto: CreateNoticeDto, @CurrentUser() user: { id: string }) {
    return this.noticesService.create(dto, user.id);
  }

  @Put(':id')
  @RequirePermissions(PermissionCode.NOTICES_UPDATE)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateNoticeDto,
    @CurrentUser() user: { id: string },
  ) {
    return this.noticesService.update(id, dto, user.id);
  }

  @Delete(':id')
  @RequirePermissions(PermissionCode.NOTICES_DELETE)
  remove(@Param('id') id: string, @CurrentUser() user: { id: string }) {
    return this.noticesService.remove(id, user.id);
  }
}
