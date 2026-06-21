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
import { ContractsService } from '../../application/services/contracts.service';
import { CreateContractDto, UpdateContractDto, ReassignContractDto } from '../../application/dto/contract.dto';
import { PaginationDto } from '../../application/dto/case.dto';
import { RequirePermissions } from '../decorators/require-permissions.decorator';
import { PermissionCode } from '../../domain/permissions';
import { CurrentUser } from '../decorators/current-user.decorator';

@ApiTags('Contracts')
@ApiBearerAuth()
@Controller('contracts')
export class ContractsController {
  constructor(private readonly contractsService: ContractsService) {}

  @Get()
  @RequirePermissions(PermissionCode.CONTRACTS_READ)
  findAll(@Query() query: PaginationDto) {
    return this.contractsService.findAll(query);
  }

  @Get(':id')
  @RequirePermissions(PermissionCode.CONTRACTS_READ)
  findOne(@Param('id') id: string) {
    return this.contractsService.findOne(id);
  }

  @Post()
  @RequirePermissions(PermissionCode.CONTRACTS_CREATE)
  create(@Body() dto: CreateContractDto, @CurrentUser() user: { id: string }) {
    return this.contractsService.create(dto, user.id);
  }

  @Put(':id')
  @RequirePermissions(PermissionCode.CONTRACTS_UPDATE)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateContractDto,
    @CurrentUser() user: { id: string },
  ) {
    return this.contractsService.update(id, dto, user.id);
  }

  @Post(':id/reassign')
  @RequirePermissions(PermissionCode.CONTRACTS_REASSIGN)
  @ApiOperation({ summary: 'Reassign contract ownership' })
  reassign(
    @Param('id') id: string,
    @Body() dto: ReassignContractDto,
    @CurrentUser() user: { id: string },
  ) {
    return this.contractsService.reassign(id, dto, user.id);
  }

  @Delete(':id')
  @RequirePermissions(PermissionCode.CONTRACTS_DELETE)
  remove(@Param('id') id: string, @CurrentUser() user: { id: string }) {
    return this.contractsService.remove(id, user.id);
  }
}
