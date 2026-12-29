import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface CreateClassDto {
  schoolId: string;
  name: string;        // e.g. "Class 10"
  orderIndex?: number;
  sections?: string[]; // e.g. ["A", "B"]
}

export interface CreateSectionDto {
  classId: string;
  name: string; // "A"
}

@Injectable()
export class ClassesService {
  constructor(private readonly prisma: PrismaService) {}

  async createClass(dto: CreateClassDto) {
    const existing = await this.prisma.class.findUnique({
      where: {
        schoolId_name: {
          schoolId: dto.schoolId,
          name: dto.name.trim(),
        },
      },
    });

    if (existing) {
      throw new ConflictException(`Class '${dto.name}' already exists in this school`);
    }

    const sectionsData = (dto.sections || ['A']).map((s) => ({
      name: s.trim().toUpperCase(),
    }));

    return this.prisma.class.create({
      data: {
        schoolId: dto.schoolId,
        name: dto.name.trim(),
        orderIndex: dto.orderIndex ?? 0,
        sections: {
          create: sectionsData,
        },
      },
      include: {
        sections: true,
      },
    });
  }

  async addSection(classId: string, schoolId: string, sectionName: string) {
    const parentClass = await this.prisma.class.findFirst({
      where: { id: classId, schoolId },
    });

    if (!parentClass) {
      throw new NotFoundException('Class not found');
    }

    const name = sectionName.trim().toUpperCase();

    const existing = await this.prisma.section.findUnique({
      where: {
        classId_name: {
          classId,
          name,
        },
      },
    });

    if (existing) {
      throw new ConflictException(`Section '${name}' already exists in this class`);
    }

    return this.prisma.section.create({
      data: {
        classId,
        name,
      },
    });
  }

  async findAll(schoolId: string) {
    return this.prisma.class.findMany({
      where: { schoolId },
      include: {
        sections: {
          include: {
            _count: {
              select: { students: true },
            },
            classTeacherAssignments: {
              include: {
                teacher: {
                  include: { user: true },
                },
              },
            },
          },
        },
        _count: {
          select: { students: true },
        },
      },
      orderBy: { orderIndex: 'asc' },
    });
  }

  async findOne(id: string, schoolId: string) {
    const cls = await this.prisma.class.findFirst({
      where: { id, schoolId },
      include: {
        sections: {
          include: {
            students: {
              include: { user: true },
              orderBy: { rollNumber: 'asc' },
            },
            classTeacherAssignments: {
              include: {
                teacher: { include: { user: true } },
              },
            },
            subjectAssignments: {
              include: {
                subject: true,
                teacher: { include: { user: true } },
              },
            },
          },
        },
      },
    });

    if (!cls) {
      throw new NotFoundException('Class not found');
    }

    return cls;
  }
}
