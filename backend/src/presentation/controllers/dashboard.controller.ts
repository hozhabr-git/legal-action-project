import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { DashboardService } from '../../application/services/dashboard.service';
import { RequirePermissions } from '../decorators/require-permissions.decorator';
import { PermissionCode } from '../../domain/permissions';
import { CurrentUser } from '../decorators/current-user.decorator';

@ApiTags('Dashboard')
@ApiBearerAuth()
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  @RequirePermissions(PermissionCode.DASHBOARD_READ)
  @ApiOperation({ summary: 'Get dashboard statistics (permission-aware)' })
  getStats(@CurrentUser() user: { id: string }) {
    return this.dashboardService.getStats(user.id);
  }
}
