import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AcademicsService } from './academics.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role } from '@prisma/client';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('academics')
export class AcademicsController {
  constructor(private readonly academicsService: AcademicsService) {}

  // -------------------------------------------------------------
  // HOMEWORK
  // -------------------------------------------------------------
  @Roles(Role.ADMIN, Role.TEACHER)
  @Get('homework')
  async findAllHomework(
    @CurrentUser('schoolId') schoolId: string,
    @Query('classId') classId?: string,
    @Query('subjectId') subjectId?: string,
    @Query('sessionId') sessionId?: string,
  ) {
    return this.academicsService.findAllHomework(schoolId, { classId, subjectId, sessionId });
  }

  @Roles(Role.ADMIN, Role.TEACHER)
  @Get('homework/:id')
  async findOneHomework(
    @CurrentUser('schoolId') schoolId: string,
    @Param('id') id: string,
  ) {
    return this.academicsService.findOneHomework(id, schoolId);
  }

  @Roles(Role.ADMIN, Role.TEACHER)
  @Post('homework')
  async createHomework(
    @CurrentUser('schoolId') schoolId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: any,
  ) {
    return this.academicsService.createHomework(schoolId, userId, dto);
  }

  @Roles(Role.ADMIN, Role.TEACHER)
  @Delete('homework/:id')
  async deleteHomework(
    @CurrentUser('schoolId') schoolId: string,
    @Param('id') id: string,
  ) {
    return this.academicsService.deleteHomework(id, schoolId);
  }

  // -------------------------------------------------------------
  // ASSIGNMENTS
  // -------------------------------------------------------------
  @Roles(Role.ADMIN, Role.TEACHER)
  @Get('assignments')
  async findAllAssignments(
    @CurrentUser('schoolId') schoolId: string,
    @Query('classId') classId?: string,
    @Query('subjectId') subjectId?: string,
    @Query('sessionId') sessionId?: string,
  ) {
    return this.academicsService.findAllAssignments(schoolId, { classId, subjectId, sessionId });
  }

  @Roles(Role.ADMIN, Role.TEACHER)
  @Post('assignments')
  async createAssignment(
    @CurrentUser('schoolId') schoolId: string,
    @Body() dto: any,
  ) {
    return this.academicsService.createAssignment(schoolId, dto);
  }

  @Roles(Role.ADMIN, Role.TEACHER)
  @Delete('assignments/:id')
  async deleteAssignment(
    @CurrentUser('schoolId') schoolId: string,
    @Param('id') id: string,
  ) {
    return this.academicsService.deleteAssignment(id, schoolId);
  }

  // -------------------------------------------------------------
  // STUDY MATERIALS
  // -------------------------------------------------------------
  @Roles(Role.ADMIN, Role.TEACHER, Role.STUDENT, Role.PARENT)
  @Get('study-materials')
  async findAllStudyMaterials(
    @CurrentUser('schoolId') schoolId: string,
    @Query('classId') classId?: string,
    @Query('subjectId') subjectId?: string,
  ) {
    return this.academicsService.findAllStudyMaterials(schoolId, { classId, subjectId });
  }

  @Roles(Role.ADMIN, Role.TEACHER)
  @Post('study-materials')
  async createStudyMaterial(
    @CurrentUser('schoolId') schoolId: string,
    @Body() dto: any,
  ) {
    return this.academicsService.createStudyMaterial(schoolId, dto);
  }

  @Roles(Role.ADMIN, Role.TEACHER)
  @Delete('study-materials/:id')
  async deleteStudyMaterial(
    @CurrentUser('schoolId') schoolId: string,
    @Param('id') id: string,
  ) {
    return this.academicsService.deleteStudyMaterial(id, schoolId);
  }
}
