import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  LeaveRequestsService,
  CreateLeaveRequestDto,
  ReviewLeaveRequestDto,
} from './leave-requests.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role, LeaveStatus } from '@prisma/client';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('leave-requests')
export class LeaveRequestsController {
  constructor(private readonly leaveRequestsService: LeaveRequestsService) {}

  @Roles(Role.ADMIN, Role.TEACHER, Role.PARENT)
  @Get()
  async findAll(
    @CurrentUser('schoolId') schoolId: string,
    @Query('status') status?: LeaveStatus,
    @Query('studentId') studentId?: string,
  ) {
    return this.leaveRequestsService.findAll(schoolId, { status, studentId });
  }

  @Roles(Role.PARENT)
  @Post()
  async create(
    @CurrentUser('schoolId') schoolId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: CreateLeaveRequestDto,
  ) {
    return this.leaveRequestsService.create(schoolId, userId, dto);
  }

  @Roles(Role.ADMIN, Role.TEACHER)
  @Patch(':id/review')
  async review(
    @CurrentUser('schoolId') schoolId: string,
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() dto: ReviewLeaveRequestDto,
  ) {
    return this.leaveRequestsService.review(id, schoolId, userId, dto);
  }

  @Roles(Role.ADMIN, Role.PARENT)
  @Delete(':id')
  async delete(
    @CurrentUser('schoolId') schoolId: string,
    @Param('id') id: string,
  ) {
    return this.leaveRequestsService.delete(id, schoolId);
  }
}
