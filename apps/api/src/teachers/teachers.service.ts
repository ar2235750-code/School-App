import { Injectable, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';

export interface CreateTeacherDto {
  schoolId: string;
  email: string;
  password?: string;
  firstName: string;
  lastName: string;
  phone?: string;
  teacherIdCode: string; // e.g. "T-101"
  department?: string;
  qualification?: string;
  experienceYears?: number;
}

export interface UpdateTeacherDto {
  firstName?: string;
  lastName?: string;
  phone?: string;
  department?: string;
  qualification?: string;
  experienceYears?: number;
}

@Injectable()
export class TeachersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateTeacherDto) {
    const existingCode = await this.prisma.teacher.findUnique({
      where: {
        schoolId_teacherIdCode: {
          schoolId: dto.schoolId,
          teacherIdCode: dto.teacherIdCode.trim(),
        },
      },
    });

    if (existingCode) {
      throw new ConflictException(`Teacher ID '${dto.teacherIdCode}' already exists in this school`);
    }

    const existingUser = await this.prisma.user.findUnique({
      where: {
        schoolId_email: {
          schoolId: dto.schoolId,
          email: dto.email.toLowerCase().trim(),
        },
      },
    });

    if (existingUser) {
      throw new ConflictException(`User with email '${dto.email}' already exists in this school`);
    }

    const passwordHash = await bcrypt.hash(dto.password || 'Teacher@123', 10);

    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          schoolId: dto.schoolId,
          email: dto.email.toLowerCase().trim(),
          passwordHash,
          role: Role.TEACHER,
          firstName: dto.firstName.trim(),
          lastName: dto.lastName.trim(),
          phone: dto.phone,
        },
      });

      const teacher = await tx.teacher.create({
        data: {
          userId: user.id,
          schoolId: dto.schoolId,
          teacherIdCode: dto.teacherIdCode.trim(),
          department: dto.department,
          qualification: dto.qualification,
          experienceYears: dto.experienceYears ?? 0,
        },
        include: {
          user: true,
        },
      });

      // Record audit log
      await tx.auditLog.create({
        data: {
          schoolId: dto.schoolId,
          action: 'TEACHER_CREATED',
          resourceType: 'Teacher',
          resourceId: teacher.id,
          metadata: JSON.stringify({
            teacherIdCode: teacher.teacherIdCode,
            name: `${dto.firstName} ${dto.lastName}`,
            email: dto.email,
            department: dto.department,
          }),
        },
      }).catch((err) => console.error('Failed to record teacher created audit log:', err));

      return teacher;
    });
  }

  async findAll(schoolId: string, status?: string) {
    const where: any = { schoolId };
    if (status === 'active') {
      where.user = { isActive: true };
    } else if (status === 'inactive') {
      where.user = { isActive: false };
    }

    return this.prisma.teacher.findMany({
      where,
      include: {
        user: true,
        subjectAssignments: {
          include: {
            class: true,
            section: true,
            subject: true,
          },
        },
        classTeacherAssignments: {
          include: {
            class: true,
            section: true,
            academicSession: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async deactivate(id: string, schoolId: string, adminUserId?: string) {
    const teacher = await this.prisma.teacher.findFirst({
      where: { id, schoolId },
      include: { user: true },
    });

    if (!teacher) {
      throw new NotFoundException('Teacher not found in this school');
    }

    if (!teacher.user.isActive || teacher.user.accountStatus === 'DEACTIVATED') {
      throw new BadRequestException('Teacher is already deactivated');
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: teacher.userId },
      data: {
        isActive: false,
        accountStatus: 'DEACTIVATED',
      },
    });

    // Record audit log
    await this.prisma.auditLog.create({
      data: {
        schoolId,
        userId: adminUserId || null,
        action: 'TEACHER_DEACTIVATED',
        resourceType: 'Teacher',
        resourceId: id,
        metadata: JSON.stringify({
          teacherIdCode: teacher.teacherIdCode,
          name: `${teacher.user.firstName} ${teacher.user.lastName}`,
          email: teacher.user.email,
        }),
      },
    }).catch((err) => console.error('Failed to record teacher deactivated audit log:', err));

    return {
      message: `Teacher ${teacher.user.firstName} ${teacher.user.lastName} deactivated successfully`,
      teacher: { ...teacher, user: updatedUser },
    };
  }

  async reactivate(id: string, schoolId: string, adminUserId?: string) {
    const teacher = await this.prisma.teacher.findFirst({
      where: { id, schoolId },
      include: { user: true },
    });

    if (!teacher) {
      throw new NotFoundException('Teacher not found in this school');
    }

    if (teacher.user.isActive && teacher.user.accountStatus === 'ACTIVE') {
      throw new BadRequestException('Teacher is already active');
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: teacher.userId },
      data: {
        isActive: true,
        accountStatus: 'ACTIVE',
      },
    });

    // Record audit log
    await this.prisma.auditLog.create({
      data: {
        schoolId,
        userId: adminUserId || null,
        action: 'TEACHER_REACTIVATED',
        resourceType: 'Teacher',
        resourceId: id,
        metadata: JSON.stringify({
          teacherIdCode: teacher.teacherIdCode,
          name: `${teacher.user.firstName} ${teacher.user.lastName}`,
          email: teacher.user.email,
        }),
      },
    }).catch((err) => console.error('Failed to record teacher reactivated audit log:', err));

    return {
      message: `Teacher ${teacher.user.firstName} ${teacher.user.lastName} reactivated successfully`,
      teacher: { ...teacher, user: updatedUser },
    };
  }

  async findOne(id: string, schoolId: string) {
    const teacher = await this.prisma.teacher.findFirst({
      where: { id, schoolId },
      include: {
        user: true,
        subjectAssignments: {
          include: {
            class: true,
            section: true,
            subject: true,
          },
        },
        classTeacherAssignments: {
          include: {
            class: true,
            section: true,
            academicSession: true,
          },
        },
        timetables: {
          include: {
            class: true,
            section: true,
            subject: true,
          },
        },
      },
    });

    if (!teacher) {
      throw new NotFoundException('Teacher not found in this school');
    }

    return teacher;
  }

  async findByUserId(userId: string) {
    const teacher = await this.prisma.teacher.findUnique({
      where: { userId },
      include: {
        user: true,
        subjectAssignments: {
          include: {
            class: true,
            section: true,
            subject: true,
          },
        },
        classTeacherAssignments: {
          include: {
            class: true,
            section: true,
            academicSession: true,
          },
        },
        timetables: {
          include: {
            class: true,
            section: true,
            subject: true,
          },
        },
      },
    });

    if (!teacher) {
      throw new NotFoundException('Teacher profile not found');
    }

    return teacher;
  }

  async update(id: string, schoolId: string, dto: UpdateTeacherDto) {
    const teacher = await this.prisma.teacher.findFirst({
      where: { id, schoolId },
    });

    if (!teacher) {
      throw new NotFoundException('Teacher not found');
    }

    return this.prisma.$transaction(async (tx) => {
      if (dto.firstName || dto.lastName || dto.phone) {
        await tx.user.update({
          where: { id: teacher.userId },
          data: {
            ...(dto.firstName ? { firstName: dto.firstName.trim() } : {}),
            ...(dto.lastName ? { lastName: dto.lastName.trim() } : {}),
            ...(dto.phone ? { phone: dto.phone.trim() } : {}),
          },
        });
      }

      return tx.teacher.update({
        where: { id },
        data: {
          ...(dto.department !== undefined ? { department: dto.department } : {}),
          ...(dto.qualification !== undefined ? { qualification: dto.qualification } : {}),
          ...(dto.experienceYears !== undefined ? { experienceYears: dto.experienceYears } : {}),
        },
        include: { user: true },
      });
    });
  }
}
