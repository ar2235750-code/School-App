import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { SubjectsService, CreateSubjectDto } from './subjects.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('subjects')
export class SubjectsController {
  constructor(private readonly subjectsService: SubjectsService) {}

  @Roles(Role.ADMIN)
  @Post()
  async create(
    @CurrentUser('schoolId') schoolId: string,
    @Body() dto: Partial<CreateSubjectDto>,
  ) {
    return this.subjectsService.create({
      schoolId,
      name: dto.name!,
      code: dto.code!,
    });
  }

  @Get()
  async findAll(@CurrentUser('schoolId') schoolId: string) {
    return this.subjectsService.findAll(schoolId);
  }

  @Get(':id')
  async findOne(
    @CurrentUser('schoolId') schoolId: string,
    @Param('id') id: string,
  ) {
    return this.subjectsService.findOne(id, schoolId);
  }
}
