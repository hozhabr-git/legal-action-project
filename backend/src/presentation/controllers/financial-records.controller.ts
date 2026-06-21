import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { FinancialRecordsService } from '../../application/services/financial-records.service';
import { CreateFinancialRecordDto, UpdateFinancialRecordDto } from '../../application/dto/financial-record.dto';
import { PaginationDto } from '../../application/dto/case.dto';
import { RequirePermissions } from '../decorators/require-permissions.decorator';
import { PermissionCode } from '../../domain/permissions';
import { CurrentUser } from '../decorators/current-user.decorator';

@ApiTags('Financial Records')
@ApiBearerAuth()
@Controller('financial-records')
export class FinancialRecordsController {
  constructor(private readonly financialRecordsService: FinancialRecordsService) {}

  @Get()
  @RequirePermissions(PermissionCode.FINANCIAL_RECORDS_READ)
  findAll(@Query() query: PaginationDto) {
    return this.financialRecordsService.findAll(query);
  }

  @Get(':id')
  @RequirePermissions(PermissionCode.FINANCIAL_RECORDS_READ)
  findOne(@Param('id') id: string) {
    return this.financialRecordsService.findOne(id);
  }

  @Post()
  @RequirePermissions(PermissionCode.FINANCIAL_RECORDS_CREATE)
  create(@Body() dto: CreateFinancialRecordDto, @CurrentUser() user: { id: string }) {
    return this.financialRecordsService.create(dto, user.id);
  }

  @Put(':id')
  @RequirePermissions(PermissionCode.FINANCIAL_RECORDS_UPDATE)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateFinancialRecordDto,
    @CurrentUser() user: { id: string },
  ) {
    return this.financialRecordsService.update(id, dto, user.id);
  }

  @Delete(':id')
  @RequirePermissions(PermissionCode.FINANCIAL_RECORDS_DELETE)
  remove(@Param('id') id: string, @CurrentUser() user: { id: string }) {
    return this.financialRecordsService.remove(id, user.id);
  }
}
