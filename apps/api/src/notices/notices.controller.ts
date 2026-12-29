import { Controller, Get, Post, Put, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { NoticesService } from './notices.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role, NoticeStatus } from '@prisma/client';
import { CreateNoticeDto } from '@school/types';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('notices')
export class NoticesController {
  constructor(private readonly noticesService: NoticesService) {}

  @Roles(Role.ADMIN)
  @Post()
  async create(
    @CurrentUser('schoolId') schoolId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: CreateNoticeDto,
  ) {
    return this.noticesService.create(schoolId, userId, dto);
  }

  @Roles(Role.ADMIN)
  @Get()
  async findAll(
    @CurrentUser('schoolId') schoolId: string,
    @Query('status') status?: string,
  ) {
    return this.noticesService.findAll(schoolId, status);
  }

  @Roles(Role.ADMIN, Role.TEACHER, Role.STUDENT, Role.PARENT)
  @Get('feed')
  async getAuthorizedFeed(
    @CurrentUser('schoolId') schoolId: string,
    @CurrentUser() user: any,
  ) {
    return this.noticesService.findAuthorizedFeed(schoolId, user);
  }

  @Roles(Role.ADMIN)
  @Patch(':id/pin')
  async togglePin(
    @CurrentUser('schoolId') schoolId: string,
    @Param('id') id: string,
  ) {
    return this.noticesService.togglePin(id, schoolId);
  }

  @Roles(Role.ADMIN)
  @Patch(':id/status')
  async updateStatus(
    @CurrentUser('schoolId') schoolId: string,
    @Param('id') id: string,
    @Body('status') status: NoticeStatus,
  ) {
    return this.noticesService.updateStatus(id, schoolId, status);
  }

  @Roles(Role.ADMIN)
  @Delete(':id')
  async delete(
    @CurrentUser('schoolId') schoolId: string,
    @Param('id') id: string,
  ) {
    return this.noticesService.delete(id, schoolId);
  }
}
