import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { AttendanceService, SubmitClassAttendanceDto } from './attendance.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('attendance')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Roles(Role.ADMIN, Role.TEACHER)
  @Post('mark')
  async markAttendance(
    @CurrentUser('id') userId: string,
    @CurrentUser('role') role: Role,
    @CurrentUser('schoolId') schoolId: string,
    @Body() dto: SubmitClassAttendanceDto,
  ) {
    return this.attendanceService.markAttendance(userId, role, schoolId, dto);
  }

  @Roles(Role.ADMIN, Role.TEACHER)
  @Get('class/:classId/section/:sectionId')
  async getClassAttendance(
    @Param('classId') classId: string,
    @Param('sectionId') sectionId: string,
    @Query('date') date: string,
  ) {
    return this.attendanceService.getClassAttendanceByDate(classId, sectionId, date);
  }

  @Roles(Role.ADMIN, Role.TEACHER, Role.STUDENT, Role.PARENT)
  @Get('student/:studentId')
  async getStudentAttendance(
    @Param('studentId') studentId: string,
    @Query('academicSessionId') sessionId?: string,
  ) {
    return this.attendanceService.getStudentAttendanceSummary(studentId, sessionId);
  }

  @Roles(Role.STUDENT)
  @Get('my-attendance')
  async getMyAttendance(
    @CurrentUser() user: any,
    @Query('academicSessionId') sessionId?: string,
  ) {
    const studentId = user.studentProfile?.id;
    return this.attendanceService.getStudentAttendanceSummary(studentId, sessionId);
  }
}
