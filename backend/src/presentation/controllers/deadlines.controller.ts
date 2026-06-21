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
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { DeadlinesService } from '../../application/services/deadlines.service';
import { CreateDeadlineDto, UpdateDeadlineDto } from '../../application/dto/deadline.dto';
import { PaginationDto } from '../../application/dto/case.dto';
import { RequirePermissions } from '../decorators/require-permissions.decorator';
import { PermissionCode } from '../../domain/permissions';
import { CurrentUser } from '../decorators/current-user.decorator';

@ApiTags('Deadlines')
@ApiBearerAuth()
@Controller('deadlines')
export class DeadlinesController {
  constructor(private readonly deadlinesService: DeadlinesService) {}

  @Get()
  @RequirePermissions(PermissionCode.DEADLINES_READ)
  findAll(@Query() query: PaginationDto) {
    return this.deadlinesService.findAll(query);
  }

  @Get('upcoming')
  @RequirePermissions(PermissionCode.DEADLINES_READ)
  @ApiOperation({ summary: 'Upcoming deadlines' })
  findUpcoming() {
    return this.deadlinesService.findUpcoming();
  }

  @Get('overdue')
  @RequirePermissions(PermissionCode.DEADLINES_READ)
  @ApiOperation({ summary: 'Overdue deadlines' })
  findOverdue() {
    return this.deadlinesService.findOverdue();
  }

  @Get('today')
  @RequirePermissions(PermissionCode.DEADLINES_READ)
  @ApiOperation({ summary: "Today's deadlines" })
  findToday() {
    return this.deadlinesService.findToday();
  }

  @Get('assigned-to-me')
  @RequirePermissions(PermissionCode.DEADLINES_READ)
  @ApiOperation({ summary: 'Deadlines assigned to current user' })
  findAssignedToMe(@CurrentUser() user: { id: string }) {
    return this.deadlinesService.findAssignedToMe(user.id);
  }

  @Get(':id')
  @RequirePermissions(PermissionCode.DEADLINES_READ)
  findOne(@Param('id') id: string) {
    return this.deadlinesService.findOne(id);
  }

  @Post()
  @RequirePermissions(PermissionCode.DEADLINES_CREATE)
  create(@Body() dto: CreateDeadlineDto, @CurrentUser() user: { id: string }) {
    return this.deadlinesService.create(dto, user.id);
  }

  @Put(':id')
  @RequirePermissions(PermissionCode.DEADLINES_UPDATE)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateDeadlineDto,
    @CurrentUser() user: { id: string },
  ) {
    return this.deadlinesService.update(id, dto, user.id);
  }

  @Delete(':id')
  @RequirePermissions(PermissionCode.DEADLINES_DELETE)
  remove(@Param('id') id: string, @CurrentUser() user: { id: string }) {
    return this.deadlinesService.remove(id, user.id);
  }
}
