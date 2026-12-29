import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findBySchool(schoolId: string, role?: Role) {
    return this.prisma.user.findMany({
      where: {
        schoolId,
        ...(role ? { role } : {}),
      },
      select: {
        id: true,
        email: true,
        role: true,
        firstName: true,
        lastName: true,
        phone: true,
        isActive: true,
        createdAt: true,
        teacherProfile: {
          select: {
            id: true,
            teacherIdCode: true,
            department: true,
          },
        },
        studentProfile: {
          select: {
            id: true,
            studentIdCode: true,
            admissionNumber: true,
            rollNumber: true,
            class: { select: { id: true, name: true } },
            section: { select: { id: true, name: true } },
          },
        },
        parentProfile: {
          select: {
            id: true,
            relationship: true,
            children: {
              select: {
                student: {
                  select: {
                    id: true,
                    studentIdCode: true,
                    user: { select: { firstName: true, lastName: true } },
                  },
                },
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async toggleActive(userId: string, schoolId: string) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId, schoolId },
    });

    if (!user) {
      throw new NotFoundException('User not found in this school');
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: { isActive: !user.isActive },
    });
  }
}
