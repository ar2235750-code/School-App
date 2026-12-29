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
import { LiveClassesService, CreateLiveClassDto } from './live-classes.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role, LiveClassStatus } from '@prisma/client';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('live-classes')
export class LiveClassesController {
  constructor(private readonly liveClassesService: LiveClassesService) {}

  @Roles(Role.ADMIN, Role.TEACHER, Role.STUDENT, Role.PARENT)
  @Get()
  async findAll(
    @CurrentUser('schoolId') schoolId: string,
    @Query('classId') classId?: string,
    @Query('status') status?: LiveClassStatus,
    @Query('date') date?: string,
  ) {
    return this.liveClassesService.findAll(schoolId, { classId, status, date });
  }

  @Roles(Role.ADMIN, Role.TEACHER, Role.STUDENT, Role.PARENT)
  @Get(':id')
  async findOne(
    @CurrentUser('schoolId') schoolId: string,
    @Param('id') id: string,
  ) {
    return this.liveClassesService.findOne(id, schoolId);
  }

  @Roles(Role.ADMIN, Role.TEACHER)
  @Post()
  async create(
    @CurrentUser('schoolId') schoolId: string,
    @Body() dto: CreateLiveClassDto,
  ) {
    return this.liveClassesService.create(schoolId, dto);
  }

  @Roles(Role.ADMIN, Role.TEACHER)
  @Patch(':id/status')
  async updateStatus(
    @CurrentUser('schoolId') schoolId: string,
    @Param('id') id: string,
    @Body('status') status: LiveClassStatus,
  ) {
    return this.liveClassesService.updateStatus(id, schoolId, status);
  }

  @Roles(Role.ADMIN, Role.TEACHER)
  @Delete(':id')
  async delete(
    @CurrentUser('schoolId') schoolId: string,
    @Param('id') id: string,
  ) {
    return this.liveClassesService.delete(id, schoolId);
  }
}
