import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface CreateAcademicSessionDto {
  schoolId: string;
  name: string;
  startDate: string;
  endDate: string;
  isCurrent?: boolean;
}

@Injectable()
export class AcademicSessionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateAcademicSessionDto) {
    const existing = await this.prisma.academicSession.findUnique({
      where: {
        schoolId_name: {
          schoolId: dto.schoolId,
          name: dto.name.trim(),
        },
      },
    });

    if (existing) {
      throw new ConflictException(`Academic session '${dto.name}' already exists for this school`);
    }

    if (dto.isCurrent) {
      await this.prisma.academicSession.updateMany({
        where: { schoolId: dto.schoolId },
        data: { isCurrent: false },
      });
    }

    return this.prisma.academicSession.create({
      data: {
        schoolId: dto.schoolId,
        name: dto.name.trim(),
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        isCurrent: dto.isCurrent ?? false,
      },
    });
  }

  async findBySchool(schoolId: string) {
    return this.prisma.academicSession.findMany({
      where: { schoolId },
      orderBy: { startDate: 'desc' },
      include: {
        _count: {
          select: {
            students: true,
            attendances: true,
            assessments: true,
          },
        },
      },
    });
  }

  async getCurrentSession(schoolId: string) {
    const session = await this.prisma.academicSession.findFirst({
      where: { schoolId, isCurrent: true },
    });
    if (!session) {
      return this.prisma.academicSession.findFirst({
        where: { schoolId },
        orderBy: { startDate: 'desc' },
      });
    }
    return session;
  }
}
