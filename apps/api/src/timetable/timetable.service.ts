import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface CreateTimetableEntryDto {
  classId: string;
  sectionId: string;
  subjectId: string;
  teacherId: string;
  dayOfWeek: number; // 1 = Monday ... 6 = Saturday
  startTime: string; // "09:00"
  endTime: string;   // "09:50"
  roomNumber?: string;
}

@Injectable()
export class TimetableService {
  constructor(private readonly prisma: PrismaService) {}

  async create(schoolId: string, dto: CreateTimetableEntryDto) {
    return this.prisma.timetable.create({
      data: {
        schoolId,
        classId: dto.classId,
        sectionId: dto.sectionId,
        subjectId: dto.subjectId,
        teacherId: dto.teacherId,
        dayOfWeek: dto.dayOfWeek,
        startTime: dto.startTime,
        endTime: dto.endTime,
        roomNumber: dto.roomNumber,
      },
      include: {
        class: true,
        section: true,
        subject: true,
        teacher: { include: { user: true } },
      },
    });
  }

  async getForClassSection(classId: string, sectionId: string) {
    return this.prisma.timetable.findMany({
      where: { classId, sectionId },
      include: {
        subject: true,
        teacher: { include: { user: true } },
        class: true,
        section: true,
      },
      orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
    });
  }

  async getForTeacher(teacherId: string) {
    return this.prisma.timetable.findMany({
      where: { teacherId },
      include: {
        subject: true,
        class: true,
        section: true,
      },
      orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
    });
  }

  async getForStudent(studentId: string) {
    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
    });
    if (!student) throw new NotFoundException('Student not found');

    return this.getForClassSection(student.classId, student.sectionId);
  }

  async delete(id: string) {
    return this.prisma.timetable.delete({
      where: { id },
    });
  }
}
