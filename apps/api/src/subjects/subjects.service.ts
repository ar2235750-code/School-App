import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface CreateSubjectDto {
  schoolId: string;
  name: string;
  code: string; // e.g. "MATH10"
}

@Injectable()
export class SubjectsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateSubjectDto) {
    const code = dto.code.trim().toUpperCase();
    const existing = await this.prisma.subject.findUnique({
      where: {
        schoolId_code: {
          schoolId: dto.schoolId,
          code,
        },
      },
    });

    if (existing) {
      throw new ConflictException(`Subject code '${code}' already exists in this school`);
    }

    return this.prisma.subject.create({
      data: {
        schoolId: dto.schoolId,
        name: dto.name.trim(),
        code,
      },
    });
  }

  async findAll(schoolId: string) {
    return this.prisma.subject.findMany({
      where: { schoolId },
      include: {
        _count: {
          select: {
            teacherAssignments: true,
            timetables: true,
            homeworks: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string, schoolId: string) {
    const subject = await this.prisma.subject.findFirst({
      where: { id, schoolId },
      include: {
        teacherAssignments: {
          include: {
            teacher: { include: { user: true } },
            class: true,
            section: true,
          },
        },
      },
    });

    if (!subject) {
      throw new NotFoundException('Subject not found');
    }

    return subject;
  }
}
