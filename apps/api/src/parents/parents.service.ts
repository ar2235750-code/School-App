import { Injectable, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';

export interface CreateParentDto {
  schoolId: string;
  email: string;
  password?: string;
  firstName: string;
  lastName: string;
  phone: string;
  alternatePhone?: string;
  relationship: string;
  studentId?: string; // Optional child linkage on creation
}

@Injectable()
export class ParentsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateParentDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: {
        schoolId_email: {
          schoolId: dto.schoolId,
          email: dto.email.toLowerCase().trim(),
        },
      },
    });

    if (existingUser) {
      throw new ConflictException(`User with email '${dto.email}' already exists`);
    }

    const passwordHash = await bcrypt.hash(dto.password || 'Parent@123', 10);

    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          schoolId: dto.schoolId,
          email: dto.email.toLowerCase().trim(),
          passwordHash,
          role: Role.PARENT,
          firstName: dto.firstName.trim(),
          lastName: dto.lastName.trim(),
          phone: dto.phone,
        },
      });

      const parent = await tx.parent.create({
        data: {
          userId: user.id,
          schoolId: dto.schoolId,
          alternatePhone: dto.alternatePhone,
          relationship: dto.relationship || 'Guardian',
        },
        include: { user: true },
      });

      if (dto.studentId) {
        await tx.parentStudent.create({
          data: {
            parentId: parent.id,
            studentId: dto.studentId,
            isPrimary: true,
          },
        });
      }

      return parent;
    });
  }

  async findAll(schoolId: string) {
    return this.prisma.parent.findMany({
      where: { schoolId },
      include: {
        user: true,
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
      orderBy: { createdAt: 'desc' },
    });
  }

  async linkChild(parentId: string, studentId: string, schoolId: string) {
    const parent = await this.prisma.parent.findFirst({
      where: { id: parentId, schoolId },
    });

    if (!parent) {
      throw new NotFoundException('Parent not found in this school');
    }

    const student = await this.prisma.student.findFirst({
      where: { id: studentId, schoolId },
    });

    if (!student) {
      throw new NotFoundException('Student not found in this school');
    }

    const existingLink = await this.prisma.parentStudent.findUnique({
      where: {
        parentId_studentId: {
          parentId,
          studentId,
        },
      },
    });

    if (existingLink) {
      throw new BadRequestException('Child is already linked to this parent');
    }

    return this.prisma.parentStudent.create({
      data: {
        parentId,
        studentId,
        isPrimary: false,
      },
      include: {
        student: {
          include: { user: true, class: true, section: true },
        },
      },
    });
  }

  async unlinkChild(parentId: string, studentId: string, schoolId: string) {
    const link = await this.prisma.parentStudent.findFirst({
      where: {
        parentId,
        studentId,
        parent: { schoolId },
      },
    });

    if (!link) {
      throw new NotFoundException('Child link not found');
    }

    return this.prisma.parentStudent.delete({
      where: { id: link.id },
    });
  }

  async findByUserId(userId: string) {
    const parent = await this.prisma.parent.findUnique({
      where: { userId },
      include: {
        user: true,
        children: {
          include: {
            student: {
              include: {
                user: true,
                class: true,
                section: true,
                academicSession: true,
              },
            },
          },
        },
      },
    });

    if (!parent) {
      throw new NotFoundException('Parent profile not found');
    }

    return parent;
  }
}
