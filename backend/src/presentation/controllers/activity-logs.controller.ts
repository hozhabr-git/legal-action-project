import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ActivityLogsService } from '../../application/services/activity-logs.service';
import { PaginationDto } from '../../application/dto/case.dto';
import { RequirePermissions } from '../decorators/require-permissions.decorator';
import { PermissionCode } from '../../domain/permissions';

@ApiTags('Activity Logs')
@ApiBearerAuth()
@Controller('activity-logs')
export class ActivityLogsController {
  constructor(private readonly activityLogsService: ActivityLogsService) {}

  @Get()
  @RequirePermissions(PermissionCode.ACTIVITY_LOGS_READ)
  findAll(@Query() query: PaginationDto) {
    return this.activityLogsService.findAll(query);
  }

  @Get(':entityType/:entityId')
  @RequirePermissions(PermissionCode.ACTIVITY_LOGS_READ)
  findByEntity(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
  ) {
    return this.activityLogsService.findByEntity(entityType, entityId);
  }
}
