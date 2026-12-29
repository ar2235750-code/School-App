import { Controller, Get, Post, Put, Body, Param, Query, UseGuards } from '@nestjs/common';
import { StudentsService, CreateStudentDto, UpdateStudentDto } from './students.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { StudentImportRowDto } from '@school/types';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Roles(Role.ADMIN)
  @Post()
  async create(
    @CurrentUser('schoolId') schoolId: string,
    @Body() dto: Partial<CreateStudentDto>,
  ) {
    return this.studentsService.create({
      schoolId,
      email: dto.email!,
      password: dto.password,
      firstName: dto.firstName!,
      lastName: dto.lastName!,
      phone: dto.phone,
      studentIdCode: dto.studentIdCode!,
      admissionNumber: dto.admissionNumber!,
      rollNumber: dto.rollNumber!,
      classId: dto.classId!,
      sectionId: dto.sectionId!,
      academicSessionId: dto.academicSessionId!,
      stream: dto.stream,
      gender: dto.gender || 'Other',
      dob: dto.dob,
      parentName: dto.parentName,
      parentPhone: dto.parentPhone,
      parentEmail: dto.parentEmail,
    });
  }

  @Roles(Role.ADMIN)
  @Get('bulk/template')
  async getTemplate() {
    return this.studentsService.getImportTemplate();
  }

  @Roles(Role.ADMIN)
  @Post('bulk/validate')
  async validateBulk(
    @CurrentUser('schoolId') schoolId: string,
    @Body('rows') rows: StudentImportRowDto[],
  ) {
    return this.studentsService.validateBulkImport(schoolId, rows || []);
  }

  @Roles(Role.ADMIN)
  @Post('bulk/import')
  async executeBulk(
    @CurrentUser('schoolId') schoolId: string,
    @Body('rows') rows: StudentImportRowDto[],
  ) {
    return this.studentsService.executeBulkImport(schoolId, rows || []);
  }

  @Roles(Role.ADMIN, Role.TEACHER)
  @Get()
  async findAll(
    @CurrentUser('schoolId') schoolId: string,
    @Query('classId') classId?: string,
    @Query('sectionId') sectionId?: string,
    @Query('academicSessionId') academicSessionId?: string,
  ) {
    return this.studentsService.findAll(schoolId, classId, sectionId, academicSessionId);
  }

  @Roles(Role.STUDENT)
  @Get('me')
  async getMyProfile(@CurrentUser('id') userId: string) {
    return this.studentsService.findByUserId(userId);
  }

  @Roles(Role.ADMIN, Role.TEACHER, Role.STUDENT, Role.PARENT)
  @Get(':id')
  async findOne(
    @CurrentUser('schoolId') schoolId: string,
    @Param('id') id: string,
  ) {
    return this.studentsService.findOne(id, schoolId);
  }

  @Roles(Role.ADMIN)
  @Put(':id')
  async update(
    @CurrentUser('schoolId') schoolId: string,
    @Param('id') id: string,
    @Body() dto: UpdateStudentDto,
  ) {
    return this.studentsService.update(id, schoolId, dto);
  }
}
