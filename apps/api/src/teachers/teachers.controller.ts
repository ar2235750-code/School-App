import { Controller, Get, Post, Put, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { TeachersService, CreateTeacherDto, UpdateTeacherDto } from './teachers.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('teachers')
export class TeachersController {
  constructor(private readonly teachersService: TeachersService) {}

  @Roles(Role.ADMIN)
  @Post()
  async create(
    @CurrentUser('schoolId') schoolId: string,
    @CurrentUser('id') adminUserId: string,
    @Body() dto: Partial<CreateTeacherDto>,
  ) {
    return this.teachersService.create({
      schoolId,
      email: dto.email!,
      password: dto.password,
      firstName: dto.firstName!,
      lastName: dto.lastName!,
      phone: dto.phone,
      teacherIdCode: dto.teacherIdCode!,
      department: dto.department,
      qualification: dto.qualification,
      experienceYears: dto.experienceYears,
    });
  }

  @Roles(Role.ADMIN, Role.TEACHER)
  @Get()
  async findAll(
    @CurrentUser('schoolId') schoolId: string,
    @Query('status') status?: string,
  ) {
    return this.teachersService.findAll(schoolId, status);
  }

  @Roles(Role.TEACHER)
  @Get('me')
  async getMyProfile(@CurrentUser('id') userId: string) {
    return this.teachersService.findByUserId(userId);
  }

  @Roles(Role.ADMIN, Role.TEACHER)
  @Get(':id')
  async findOne(
    @CurrentUser('schoolId') schoolId: string,
    @Param('id') id: string,
  ) {
    return this.teachersService.findOne(id, schoolId);
  }

  @Roles(Role.ADMIN)
  @Put(':id')
  async update(
    @CurrentUser('schoolId') schoolId: string,
    @Param('id') id: string,
    @Body() dto: UpdateTeacherDto,
  ) {
    return this.teachersService.update(id, schoolId, dto);
  }

  @Roles(Role.ADMIN)
  @Patch(':id/deactivate')
  async deactivate(
    @CurrentUser('schoolId') schoolId: string,
    @CurrentUser('id') adminUserId: string,
    @Param('id') id: string,
  ) {
    return this.teachersService.deactivate(id, schoolId, adminUserId);
  }

  @Roles(Role.ADMIN)
  @Patch(':id/reactivate')
  async reactivate(
    @CurrentUser('schoolId') schoolId: string,
    @CurrentUser('id') adminUserId: string,
    @Param('id') id: string,
  ) {
    return this.teachersService.reactivate(id, schoolId, adminUserId);
  }
}
