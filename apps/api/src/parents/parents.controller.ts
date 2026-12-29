import { Controller, Get, Post, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ParentsService, CreateParentDto } from './parents.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('parents')
export class ParentsController {
  constructor(private readonly parentsService: ParentsService) {}

  @Roles(Role.ADMIN)
  @Post()
  async create(
    @CurrentUser('schoolId') schoolId: string,
    @Body() dto: Partial<CreateParentDto>,
  ) {
    return this.parentsService.create({
      schoolId,
      email: dto.email!,
      password: dto.password,
      firstName: dto.firstName!,
      lastName: dto.lastName!,
      phone: dto.phone!,
      alternatePhone: dto.alternatePhone,
      relationship: dto.relationship || 'Guardian',
      studentId: dto.studentId,
    });
  }

  @Roles(Role.ADMIN)
  @Get()
  async findAll(@CurrentUser('schoolId') schoolId: string) {
    return this.parentsService.findAll(schoolId);
  }

  @Roles(Role.PARENT)
  @Get('me')
  async getMyProfile(@CurrentUser('id') userId: string) {
    return this.parentsService.findByUserId(userId);
  }

  @Roles(Role.ADMIN)
  @Post(':parentId/link-child/:studentId')
  async linkChild(
    @CurrentUser('schoolId') schoolId: string,
    @Param('parentId') parentId: string,
    @Param('studentId') studentId: string,
  ) {
    return this.parentsService.linkChild(parentId, studentId, schoolId);
  }

  @Roles(Role.ADMIN)
  @Delete(':parentId/unlink-child/:studentId')
  async unlinkChild(
    @CurrentUser('schoolId') schoolId: string,
    @Param('parentId') parentId: string,
    @Param('studentId') studentId: string,
  ) {
    return this.parentsService.unlinkChild(parentId, studentId, schoolId);
  }
}
