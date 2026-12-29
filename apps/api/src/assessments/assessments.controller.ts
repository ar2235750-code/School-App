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
  ForbiddenException,
} from '@nestjs/common';
import { AssessmentsService, CreateAssessmentDto, EnterMarksDto } from './assessments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('assessments')
export class AssessmentsController {
  constructor(
    private readonly assessmentsService: AssessmentsService,
    private readonly prisma: PrismaService,
  ) {}

  @Roles(Role.ADMIN, Role.TEACHER)
  @Post()
  async create(
    @CurrentUser('schoolId') schoolId: string,
    @Body() dto: CreateAssessmentDto,
  ) {
    return this.assessmentsService.create(schoolId, dto);
  }

  @Roles(Role.ADMIN, Role.TEACHER)
  @Get()
  async findAll(
    @CurrentUser('schoolId') schoolId: string,
    @Query('classId') classId?: string,
    @Query('subjectId') subjectId?: string,
    @Query('sessionId') sessionId?: string,
    @Query('isPublished') isPublished?: string,
  ) {
    const published = isPublished !== undefined ? isPublished === 'true' : undefined;
    return this.assessmentsService.findAll(schoolId, {
      classId,
      subjectId,
      sessionId,
      isPublished: published,
    });
  }

  @Roles(Role.STUDENT)
  @Get('my-results')
  async getMyResults(
    @CurrentUser('schoolId') schoolId: string,
    @CurrentUser('id') userId: string,
  ) {
    const student = await this.prisma.student.findFirst({
      where: { userId, schoolId },
    });
    if (!student) {
      throw new ForbiddenException('Student profile not found');
    }
    return this.assessmentsService.getStudentReport(student.id, schoolId);
  }

  @Roles(Role.ADMIN, Role.TEACHER, Role.PARENT, Role.STUDENT)
  @Get('student/:studentId')
  async getStudentReport(
    @CurrentUser('schoolId') schoolId: string,
    @CurrentUser('role') role: Role,
    @CurrentUser('id') userId: string,
    @Param('studentId') studentId: string,
  ) {
    // If Parent, check that studentId belongs to parent's children
    if (role === Role.PARENT) {
      const parent = await this.prisma.parent.findFirst({
        where: { userId, schoolId },
      });
      if (!parent) throw new ForbiddenException('Parent profile not found');
      const isChild = await this.prisma.parentStudent.findFirst({
        where: { parentId: parent.id, studentId },
      });
      if (!isChild) throw new ForbiddenException('Access denied to this student record');
    }

    return this.assessmentsService.getStudentReport(studentId, schoolId);
  }

  @Roles(Role.ADMIN, Role.TEACHER)
  @Get(':id')
  async findOne(
    @CurrentUser('schoolId') schoolId: string,
    @Param('id') id: string,
  ) {
    return this.assessmentsService.findOne(id, schoolId);
  }

  @Roles(Role.ADMIN, Role.TEACHER)
  @Post(':id/marks')
  async enterMarks(
    @CurrentUser('schoolId') schoolId: string,
    @Param('id') id: string,
    @Body() dto: EnterMarksDto,
  ) {
    return this.assessmentsService.enterMarks(id, schoolId, dto);
  }

  @Roles(Role.ADMIN, Role.TEACHER)
  @Patch(':id/publish')
  async togglePublish(
    @CurrentUser('schoolId') schoolId: string,
    @Param('id') id: string,
    @Body('isPublished') isPublished: boolean,
  ) {
    return this.assessmentsService.togglePublish(id, schoolId, isPublished);
  }

  @Roles(Role.ADMIN)
  @Delete(':id')
  async delete(
    @CurrentUser('schoolId') schoolId: string,
    @Param('id') id: string,
  ) {
    return this.assessmentsService.delete(id, schoolId);
  }
}
