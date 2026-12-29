import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ClassesService, CreateClassDto } from './classes.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('classes')
export class ClassesController {
  constructor(private readonly classesService: ClassesService) {}

  @Roles(Role.ADMIN)
  @Post()
  async create(
    @CurrentUser('schoolId') schoolId: string,
    @Body() dto: Partial<CreateClassDto>,
  ) {
    return this.classesService.createClass({
      schoolId,
      name: dto.name!,
      orderIndex: dto.orderIndex,
      sections: dto.sections,
    });
  }

  @Roles(Role.ADMIN)
  @Post(':id/sections')
  async addSection(
    @CurrentUser('schoolId') schoolId: string,
    @Param('id') classId: string,
    @Body('name') name: string,
  ) {
    return this.classesService.addSection(classId, schoolId, name);
  }

  @Get()
  async findAll(@CurrentUser('schoolId') schoolId: string) {
    return this.classesService.findAll(schoolId);
  }

  @Get(':id')
  async findOne(
    @CurrentUser('schoolId') schoolId: string,
    @Param('id') id: string,
  ) {
    return this.classesService.findOne(id, schoolId);
  }
}
