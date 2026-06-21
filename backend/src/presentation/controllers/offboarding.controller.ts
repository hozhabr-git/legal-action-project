import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { OffboardingService } from '../../application/services/offboarding.service';
import { BulkOffboardDto, ReassignItemDto } from '../../application/dto/offboarding.dto';
import { RequirePermissions } from '../decorators/require-permissions.decorator';
import { PermissionCode } from '../../domain/permissions';
import { CurrentUser } from '../decorators/current-user.decorator';

@ApiTags('Offboarding')
@ApiBearerAuth()
@Controller('offboarding')
export class OffboardingController {
  constructor(private readonly offboardingService: OffboardingService) {}

  @Post('reassign')
  @RequirePermissions(PermissionCode.OFFBOARDING_REASSIGN)
  @ApiOperation({ summary: 'Reassign a single item to another user' })
  reassign(@Body() dto: ReassignItemDto, @CurrentUser() user: { id: string }) {
    return this.offboardingService.reassignItem(dto, user.id);
  }

  @Post('bulk')
  @RequirePermissions(PermissionCode.OFFBOARDING_BULK)
  @ApiOperation({ summary: 'Bulk offboard: transfer all work and deactivate user' })
  bulkOffboard(@Body() dto: BulkOffboardDto, @CurrentUser() user: { id: string }) {
    return this.offboardingService.bulkOffboard(dto, user.id);
  }
}
