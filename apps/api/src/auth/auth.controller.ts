import { Controller, Post, Body, Get, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto, RefreshTokenDto } from './dto/login.dto';
import { VerifyParentRegistrationDto, CompleteParentRegistrationDto } from './dto/register-parent.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentUser } from './decorators/current-user.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Post('refresh')
  async refresh(@Body() dto: RefreshTokenDto) {
    return this.authService.refreshToken(dto);
  }

  @Post('parent/verify')
  async verifyParent(@Body() dto: VerifyParentRegistrationDto) {
    return this.authService.verifyParentEligibility(dto);
  }

  @Post('parent/register')
  async completeParentRegistration(@Body() dto: CompleteParentRegistrationDto) {
    return this.authService.completeParentRegistration(dto);
  }

  @Post('activate/verify')
  async verifyActivation(
    @Body() dto: { schoolCode: string; identifier: string; activationCode: string },
  ) {
    return this.authService.verifyAccountActivation(dto);
  }

  @Post('activate/complete')
  async completeActivation(
    @Body()
    dto: {
      schoolCode: string;
      identifier: string;
      activationCode: string;
      newPassword: string;
    },
  ) {
    return this.authService.completeAccountActivation(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getProfile(@CurrentUser() user: any) {
    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        avatarUrl: user.avatarUrl,
        schoolId: user.schoolId,
      },
      profile: user.teacherProfile || user.studentProfile || user.parentProfile || null,
    };
  }
}
