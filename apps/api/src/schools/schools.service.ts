import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface CreateSchoolDto {
  name: string;
  code: string;
  address?: string;
  phone?: string;
  email?: string;
}

@Injectable()
export class SchoolsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateSchoolDto) {
    const existing = await this.prisma.school.findUnique({
      where: { code: dto.code.toUpperCase().trim() },
    });

    if (existing) {
      throw new ConflictException(`School with code '${dto.code}' already exists`);
    }

    return this.prisma.school.create({
      data: {
        name: dto.name.trim(),
        code: dto.code.toUpperCase().trim(),
        address: dto.address,
        phone: dto.phone,
        email: dto.email,
      },
    });
  }

  async findAll() {
    return this.prisma.school.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: {
            users: true,
            classes: true,
            academicSessions: true,
          },
        },
      },
    });
  }

  async findByCode(code: string) {
    const school = await this.prisma.school.findUnique({
      where: { code: code.toUpperCase().trim() },
    });
    if (!school) {
      throw new NotFoundException(`School with code '${code}' not found`);
    }
    return school;
  }

  async findOne(id: string) {
    const school = await this.prisma.school.findUnique({
      where: { id },
    });
    if (!school) {
      throw new NotFoundException(`School '${id}' not found`);
    }
    return school;
  }
}
