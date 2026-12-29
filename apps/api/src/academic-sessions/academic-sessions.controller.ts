import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { AcademicSessionsService, CreateAcademicSessionDto } from './academic-sessions.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('academic-sessions')
export class AcademicSessionsController {
  constructor(private readonly sessionsService: AcademicSessionsService) {}

  @Roles(Role.ADMIN)
  @Post()
  async create(@CurrentUser('schoolId') schoolId: string, @Body() dto: Partial<CreateAcademicSessionDto>) {
    return this.sessionsService.create({
      schoolId,
      name: dto.name!,
      startDate: dto.startDate!,
      endDate: dto.endDate!,
      isCurrent: dto.isCurrent,
    });
  }

  @Get()
  async findBySchool(@CurrentUser('schoolId') schoolId: string) {
    return this.sessionsService.findBySchool(schoolId);
  }

  @Get('current')
  async getCurrent(@CurrentUser('schoolId') schoolId: string) {
    return this.sessionsService.getCurrentSession(schoolId);
  }
}
