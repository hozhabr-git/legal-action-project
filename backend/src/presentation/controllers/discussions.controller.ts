import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { DiscussionsService } from '../../application/services/discussions.service';
import { CreateDiscussionDto, UpdateDiscussionDto } from '../../application/dto/discussion.dto';
import { PaginationDto } from '../../application/dto/case.dto';
import { RequirePermissions } from '../decorators/require-permissions.decorator';
import { PermissionCode } from '../../domain/permissions';
import { CurrentUser } from '../decorators/current-user.decorator';

@ApiTags('Discussions')
@ApiBearerAuth()
@Controller('discussions')
export class DiscussionsController {
  constructor(private readonly discussionsService: DiscussionsService) {}

  @Get()
  @RequirePermissions(PermissionCode.DISCUSSIONS_READ)
  findAll(@Query() query: PaginationDto) {
    return this.discussionsService.findAll(query);
  }

  @Get(':id')
  @RequirePermissions(PermissionCode.DISCUSSIONS_READ)
  findOne(@Param('id') id: string) {
    return this.discussionsService.findOne(id);
  }

  @Post()
  @RequirePermissions(PermissionCode.DISCUSSIONS_CREATE)
  create(@Body() dto: CreateDiscussionDto, @CurrentUser() user: { id: string }) {
    return this.discussionsService.create(dto, user.id);
  }

  @Put(':id')
  @RequirePermissions(PermissionCode.DISCUSSIONS_UPDATE)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateDiscussionDto,
    @CurrentUser() user: { id: string },
  ) {
    return this.discussionsService.update(id, dto, user.id);
  }

  @Delete(':id')
  @RequirePermissions(PermissionCode.DISCUSSIONS_DELETE)
  remove(@Param('id') id: string, @CurrentUser() user: { id: string }) {
    return this.discussionsService.remove(id, user.id);
  }
}
