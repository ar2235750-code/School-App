import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { SchoolsService, CreateSchoolDto } from './schools.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller('schools')
export class SchoolsController {
  constructor(private readonly schoolsService: SchoolsService) {}

  @Post()
  async create(@Body() dto: CreateSchoolDto) {
    return this.schoolsService.create(dto);
  }

  @Get()
  async findAll() {
    return this.schoolsService.findAll();
  }

  @Get('by-code/:code')
  async findByCode(@Param('code') code: string) {
    return this.schoolsService.findByCode(code);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.schoolsService.findOne(id);
  }
}
