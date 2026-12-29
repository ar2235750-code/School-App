import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { TimetableService, CreateTimetableEntryDto } from './timetable.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('timetable')
export class TimetableController {
  constructor(private readonly timetableService: TimetableService) {}

  @Roles(Role.ADMIN)
  @Post()
  async create(
    @CurrentUser('schoolId') schoolId: string,
    @Body() dto: CreateTimetableEntryDto,
  ) {
    return this.timetableService.create(schoolId, dto);
  }

  @Roles(Role.ADMIN, Role.TEACHER, Role.STUDENT, Role.PARENT)
  @Get('class/:classId/section/:sectionId')
  async getForClassSection(
    @Param('classId') classId: string,
    @Param('sectionId') sectionId: string,
  ) {
    return this.timetableService.getForClassSection(classId, sectionId);
  }

  @Roles(Role.ADMIN, Role.TEACHER)
  @Get('teacher/:teacherId')
  async getForTeacher(@Param('teacherId') teacherId: string) {
    return this.timetableService.getForTeacher(teacherId);
  }

  @Roles(Role.TEACHER)
  @Get('my-schedule')
  async getMySchedule(@CurrentUser() user: any) {
    const teacherId = user.teacherProfile?.id;
    if (!teacherId) return [];
    return this.timetableService.getForTeacher(teacherId);
  }

  @Roles(Role.STUDENT)
  @Get('my-student-schedule')
  async getMyStudentSchedule(@CurrentUser() user: any) {
    const studentId = user.studentProfile?.id;
    if (!studentId) return [];
    return this.timetableService.getForStudent(studentId);
  }

  @Roles(Role.ADMIN)
  @Delete(':id')
  async delete(@Param('id') id: string) {
    return this.timetableService.delete(id);
  }
}
