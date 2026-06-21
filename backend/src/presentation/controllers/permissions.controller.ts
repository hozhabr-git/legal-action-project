import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { PermissionsService } from '../../application/services/permissions.service';
import { CurrentUser } from '../decorators/current-user.decorator';
import { RequirePermissions } from '../decorators/require-permissions.decorator';
import { PermissionCode } from '../../domain/permissions';
import { Role } from '@prisma/client';

@ApiTags('Permissions')
@ApiBearerAuth()
@Controller('permissions')
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  @Get()
  @RequirePermissions(PermissionCode.ACCESS_CONTROL_READ)
  @ApiOperation({ summary: 'Get all permissions with role assignments' })
  findAll() {
    return this.permissionsService.getAllPermissions();
  }

  @Get('me')
  @ApiOperation({ summary: 'Get current user permissions' })
  async getMyPermissions(@CurrentUser() user: { role: Role }) {
    const permissions = await this.permissionsService.getUserPermissions(user.role);
    return { permissions };
  }
}
