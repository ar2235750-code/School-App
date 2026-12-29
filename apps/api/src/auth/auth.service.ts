import { Injectable, UnauthorizedException, BadRequestException, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcryptjs';
import { LoginDto, RefreshTokenDto } from './dto/login.dto';
import { VerifyParentRegistrationDto, CompleteParentRegistrationDto } from './dto/register-parent.dto';
import { Role } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const school = await this.prisma.school.findUnique({
      where: { code: dto.schoolCode },
    });

    if (!school) {
      throw new NotFoundException(`School with code '${dto.schoolCode}' not found`);
    }

    const user = await this.prisma.user.findUnique({
      where: {
        schoolId_email: {
          schoolId: school.id,
          email: dto.email.toLowerCase().trim(),
        },
      },
      include: {
        teacherProfile: {
          include: {
            subjectAssignments: {
              include: { class: true, section: true, subject: true },
            },
            classTeacherAssignments: {
              include: { class: true, section: true },
            },
          },
        },
        studentProfile: {
          include: { class: true, section: true },
        },
        parentProfile: {
          include: {
            children: {
              include: {
                student: {
                  include: {
                    user: true,
                    class: true,
                    section: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials for this school');
    }

    if (!user.isActive || user.accountStatus === 'DEACTIVATED') {
      throw new UnauthorizedException('Account has been deactivated');
    }

    if (user.accountStatus === 'PENDING_ACTIVATION') {
      throw new UnauthorizedException('Account is pending activation. Please complete account activation using your school activation code before logging in.');
    }

    if (user.accountStatus === 'SUSPENDED') {
      throw new UnauthorizedException('Account has been suspended. Please contact school administration.');
    }

    const isMatch = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = this.generateTokens(user.id, user.email, user.role, school.id);

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        schoolId: school.id,
        schoolName: school.name,
        schoolCode: school.code,
      },
      tokens,
      profile: user.teacherProfile || user.studentProfile || user.parentProfile || null,
    };
  }

  async refreshToken(dto: RefreshTokenDto) {
    try {
      const payload = this.jwtService.verify(dto.refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET || 'school_platform_jwt_refresh_secret_key_2026_super_secure',
      });

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
      });

      if (!user || !user.isActive) {
        throw new UnauthorizedException('User is not authorized');
      }

      return this.generateTokens(user.id, user.email, user.role, user.schoolId);
    } catch (e) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  async verifyParentEligibility(dto: VerifyParentRegistrationDto) {
    const school = await this.prisma.school.findUnique({
      where: { code: dto.schoolCode },
    });

    if (!school) {
      throw new NotFoundException(`School with code '${dto.schoolCode}' not found`);
    }

    const student = await this.prisma.student.findUnique({
      where: {
        schoolId_studentIdCode: {
          schoolId: school.id,
          studentIdCode: dto.studentIdCode,
        },
      },
      include: {
        user: true,
        class: true,
        section: true,
      },
    });

    if (!student) {
      throw new NotFoundException(`Student '${dto.studentIdCode}' not found in this school`);
    }

    // In a production environment with SMS gateway, OTP is sent to the registered guardian phone.
    // For local development and demonstration, OTP is standardized to "123456".
    return {
      message: 'Student record verified. OTP sent to registered phone number.',
      student: {
        studentIdCode: student.studentIdCode,
        name: `${student.user.firstName} ${student.user.lastName}`,
        className: student.class.name,
        sectionName: student.section.name,
      },
      otpHint: '123456 (Dev OTP)',
    };
  }

  async completeParentRegistration(dto: CompleteParentRegistrationDto) {
    if (dto.otp !== '123456') {
      throw new BadRequestException('Invalid OTP. Please check the OTP sent to your phone.');
    }

    const school = await this.prisma.school.findUnique({
      where: { code: dto.schoolCode },
    });

    if (!school) {
      throw new NotFoundException(`School '${dto.schoolCode}' not found`);
    }

    const student = await this.prisma.student.findUnique({
      where: {
        schoolId_studentIdCode: {
          schoolId: school.id,
          studentIdCode: dto.studentIdCode,
        },
      },
    });

    if (!student) {
      throw new NotFoundException(`Student '${dto.studentIdCode}' not found`);
    }

    const existingUser = await this.prisma.user.findUnique({
      where: {
        schoolId_email: {
          schoolId: school.id,
          email: dto.email.toLowerCase().trim(),
        },
      },
    });

    if (existingUser) {
      throw new BadRequestException('A user with this email already exists in this school');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        schoolId: school.id,
        email: dto.email.toLowerCase().trim(),
        passwordHash,
        role: Role.PARENT,
        firstName: dto.firstName,
        lastName: dto.lastName,
        phone: dto.phone,
        parentProfile: {
          create: {
            schoolId: school.id,
            relationship: dto.relationship,
            children: {
              create: {
                studentId: student.id,
                isPrimary: true,
              },
            },
          },
        },
      },
      include: {
        parentProfile: {
          include: {
            children: {
              include: {
                student: {
                  include: { class: true, section: true, user: true },
                },
              },
            },
          },
        },
      },
    });

    const tokens = this.generateTokens(user.id, user.email, user.role, school.id);

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        schoolId: school.id,
      },
      tokens,
      profile: user.parentProfile,
    };
  }

  async verifyAccountActivation(dto: { schoolCode: string; identifier: string; activationCode: string }) {
    const school = await this.prisma.school.findUnique({
      where: { code: dto.schoolCode.trim() },
    });

    if (!school) {
      throw new NotFoundException(`School with code '${dto.schoolCode}' not found`);
    }

    const cleanIdentifier = dto.identifier.trim().toLowerCase();
    const cleanCode = dto.activationCode.trim().toUpperCase();

    // Find student by studentIdCode or email
    const student = await this.prisma.student.findFirst({
      where: {
        schoolId: school.id,
        OR: [
          { studentIdCode: { equals: dto.identifier.trim(), mode: 'insensitive' } },
          { user: { email: cleanIdentifier } },
        ],
      },
      include: {
        user: true,
        class: true,
        section: true,
        academicSession: true,
      },
    });

    if (!student) {
      throw new NotFoundException(`No student record found with identifier '${dto.identifier}'`);
    }

    if (student.user.accountStatus === 'ACTIVE') {
      throw new BadRequestException('This account is already active. You can log in directly.');
    }

    if (student.user.activationCode !== cleanCode) {
      throw new BadRequestException('Invalid activation code provided for this student record.');
    }

    return {
      eligible: true,
      studentName: `${student.user.firstName} ${student.user.lastName}`,
      studentIdCode: student.studentIdCode,
      admissionNumber: student.admissionNumber,
      email: student.user.email,
      className: student.class.name,
      sectionName: student.section.name,
      sessionName: student.academicSession.name,
      message: 'Activation code verified. Please set your new secure password.',
    };
  }

  async completeAccountActivation(dto: {
    schoolCode: string;
    identifier: string;
    activationCode: string;
    newPassword: string;
  }) {
    if (!dto.newPassword || dto.newPassword.length < 6) {
      throw new BadRequestException('Password must be at least 6 characters long.');
    }

    const school = await this.prisma.school.findUnique({
      where: { code: dto.schoolCode.trim() },
    });

    if (!school) {
      throw new NotFoundException(`School with code '${dto.schoolCode}' not found`);
    }

    const cleanIdentifier = dto.identifier.trim().toLowerCase();
    const cleanCode = dto.activationCode.trim().toUpperCase();

    const student = await this.prisma.student.findFirst({
      where: {
        schoolId: school.id,
        OR: [
          { studentIdCode: { equals: dto.identifier.trim(), mode: 'insensitive' } },
          { user: { email: cleanIdentifier } },
        ],
      },
      include: { user: true },
    });

    if (!student) {
      throw new NotFoundException(`No student record found for identifier '${dto.identifier}'`);
    }

    if (student.user.accountStatus === 'ACTIVE') {
      throw new BadRequestException('This account is already active.');
    }

    if (student.user.activationCode !== cleanCode) {
      throw new BadRequestException('Invalid activation code.');
    }

    const passwordHash = await bcrypt.hash(dto.newPassword, 10);

    await this.prisma.user.update({
      where: { id: student.userId },
      data: {
        passwordHash,
        accountStatus: 'ACTIVE',
        activationCode: null,
        activatedAt: new Date(),
      },
    });

    return {
      success: true,
      message: 'Account activated successfully! You may now sign in using your new password.',
    };
  }

  private generateTokens(userId: string, email: string, role: Role, schoolId: string) {
    const payload = { sub: userId, email, role, schoolId };

    const accessToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_SECRET || 'school_platform_jwt_secret_key_2026_super_secure_production_ready',
      expiresIn: '1d',
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_REFRESH_SECRET || 'school_platform_jwt_refresh_secret_key_2026_super_secure',
      expiresIn: '7d',
    });

    return { accessToken, refreshToken };
  }
}
