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
import { CasesService } from '../../application/services/cases.service';
import { CreateCaseDto, UpdateCaseDto, PaginationDto, ReassignCaseDto } from '../../application/dto/case.dto';
import { RequirePermissions } from '../decorators/require-permissions.decorator';
import { PermissionCode } from '../../domain/permissions';
import { CurrentUser } from '../decorators/current-user.decorator';

@ApiTags('Cases')
@ApiBearerAuth()
@Controller('cases')
export class CasesController {
  constructor(private readonly casesService: CasesService) {}

  @Get()
  @RequirePermissions(PermissionCode.CASES_READ)
  findAll(@Query() query: PaginationDto) {
    return this.casesService.findAll(query);
  }

  @Get(':id')
  @RequirePermissions(PermissionCode.CASES_READ)
  findOne(@Param('id') id: string) {
    return this.casesService.findOne(id);
  }

  @Post()
  @RequirePermissions(PermissionCode.CASES_CREATE)
  create(@Body() dto: CreateCaseDto, @CurrentUser() user: { id: string }) {
    return this.casesService.create(dto, user.id);
  }

  @Put(':id')
  @RequirePermissions(PermissionCode.CASES_UPDATE)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateCaseDto,
    @CurrentUser() user: { id: string },
  ) {
    return this.casesService.update(id, dto, user.id);
  }

  @Post(':id/reassign')
  @RequirePermissions(PermissionCode.CASES_REASSIGN)
  @ApiOperation({ summary: 'Reassign case ownership' })
  reassign(
    @Param('id') id: string,
    @Body() dto: ReassignCaseDto,
    @CurrentUser() user: { id: string },
  ) {
    return this.casesService.reassign(id, dto, user.id);
  }

  @Delete(':id')
  @RequirePermissions(PermissionCode.CASES_DELETE)
  remove(@Param('id') id: string, @CurrentUser() user: { id: string }) {
    return this.casesService.remove(id, user.id);
  }
}
