import { Controller, Get, Patch, Param, Query, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  async findBySchool(
    @CurrentUser('schoolId') schoolId: string,
    @Query('role') role?: Role,
  ) {
    return this.usersService.findBySchool(schoolId, role);
  }

  @Patch(':id/toggle-status')
  async toggleActive(
    @CurrentUser('schoolId') schoolId: string,
    @Param('id') userId: string,
  ) {
    return this.usersService.toggleActive(userId, schoolId);
  }
}
