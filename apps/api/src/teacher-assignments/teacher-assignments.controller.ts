import { Controller, Get, Post, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { TeacherAssignmentsService, AssignSubjectTeacherDto, AssignClassTeacherDto } from './teacher-assignments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('teacher-assignments')
export class TeacherAssignmentsController {
  constructor(private readonly assignmentsService: TeacherAssignmentsService) {}

  @Roles(Role.ADMIN)
  @Post('subject')
  async assignSubject(
    @CurrentUser('schoolId') schoolId: string,
    @CurrentUser('id') adminUserId: string,
    @Body() dto: AssignSubjectTeacherDto,
  ) {
    return this.assignmentsService.assignSubjectTeacher(schoolId, dto, adminUserId);
  }

  @Roles(Role.ADMIN)
  @Post('class-teacher')
  async assignClassTeacher(
    @CurrentUser('schoolId') schoolId: string,
    @CurrentUser('id') adminUserId: string,
    @Body() dto: AssignClassTeacherDto,
  ) {
    return this.assignmentsService.assignClassTeacher(schoolId, dto, adminUserId);
  }

  @Roles(Role.ADMIN)
  @Delete('subject/:id')
  async removeSubjectAssignment(
    @CurrentUser('schoolId') schoolId: string,
    @CurrentUser('id') adminUserId: string,
    @Param('id') id: string,
  ) {
    return this.assignmentsService.removeSubjectAssignment(id, schoolId, adminUserId);
  }

  @Roles(Role.ADMIN)
  @Delete('class-teacher/:id')
  async removeClassTeacherAssignment(
    @CurrentUser('schoolId') schoolId: string,
    @CurrentUser('id') adminUserId: string,
    @Param('id') id: string,
  ) {
    return this.assignmentsService.removeClassTeacherAssignment(id, schoolId, adminUserId);
  }

  @Roles(Role.ADMIN, Role.TEACHER)
  @Get('teacher/:teacherId')
  async getTeacherClasses(@Param('teacherId') teacherId: string) {
    return this.assignmentsService.getTeacherClasses(teacherId);
  }
}
