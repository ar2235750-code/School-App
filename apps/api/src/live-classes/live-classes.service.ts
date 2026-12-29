import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LiveClassStatus } from '@prisma/client';
import { NotificationsService } from '../notifications/notifications.service';

export interface CreateLiveClassDto {
  classId: string;
  subjectId: string;
  topic: string;
  description?: string;
  scheduledDate: string | Date;
  startTime: string; // "10:00"
  endTime: string;   // "10:50"
  durationMinutes?: number;
  meetUrl: string;
  teacherId?: string;
}

@Injectable()
export class LiveClassesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async findAll(
    schoolId: string,
    filters?: { classId?: string; status?: LiveClassStatus; date?: string },
  ) {
    const where: any = { schoolId };
    if (filters?.classId) where.classId = filters.classId;
    if (filters?.status) where.status = filters.status;
    if (filters?.date) where.scheduledDate = new Date(filters.date);

    return this.prisma.liveClass.findMany({
      where,
      orderBy: [{ scheduledDate: 'desc' }, { startTime: 'asc' }],
      include: {
        class: true,
        subject: true,
        teacher: { include: { user: { select: { firstName: true, lastName: true } } } },
      },
    });
  }

  async findOne(id: string, schoolId: string) {
    const lc = await this.prisma.liveClass.findFirst({
      where: { id, schoolId },
      include: {
        class: true,
        subject: true,
        teacher: { include: { user: true } },
      },
    });
    if (!lc) throw new NotFoundException('Live class not found');
    return lc;
  }

  async create(schoolId: string, dto: CreateLiveClassDto) {
    const session = await this.prisma.academicSession.findFirst({
      where: { schoolId, isCurrent: true },
    });
    if (!session) throw new BadRequestException('No active academic session found');

    let teacherId = dto.teacherId;
    if (!teacherId) {
      const teacher = await this.prisma.teacher.findFirst({ where: { schoolId } });
      if (!teacher) throw new BadRequestException('No teacher found in school');
      teacherId = teacher.id;
    }

    const lc = await this.prisma.liveClass.create({
      data: {
        schoolId,
        academicSessionId: session.id,
        classId: dto.classId,
        subjectId: dto.subjectId,
        teacherId,
        topic: dto.topic.trim(),
        description: dto.description?.trim() || null,
        scheduledDate: new Date(dto.scheduledDate),
        startTime: dto.startTime.trim(),
        endTime: dto.endTime.trim(),
        durationMinutes: dto.durationMinutes || 50,
        meetUrl: dto.meetUrl.trim(),
        status: LiveClassStatus.SCHEDULED,
      },
      include: {
        class: true,
        subject: true,
        teacher: { include: { user: true } },
      },
    });

    // Notify enrolled students
    this.notificationsService
      .resolveStudentsInClass(schoolId, dto.classId)
      .then((students) => {
        if (students.length > 0) {
          this.notificationsService.createBatch({
            schoolId,
            userIds: students.map((s) => s.userId),
            type: 'LIVE_CLASS',
            title: 'Live Online Class Scheduled',
            message: `${lc.topic} (${lc.subject.name}) on ${new Date(dto.scheduledDate).toLocaleDateString()} at ${dto.startTime}.`,
            referenceType: 'LIVE_CLASS',
            referenceId: lc.id,
          });
        }
      })
      .catch(() => {});

    return lc;
  }

  async updateStatus(id: string, schoolId: string, status: LiveClassStatus) {
    const lc = await this.prisma.liveClass.findFirst({ where: { id, schoolId } });
    if (!lc) throw new NotFoundException('Live class not found');

    return this.prisma.liveClass.update({
      where: { id },
      data: { status },
      include: {
        class: true,
        subject: true,
        teacher: { include: { user: true } },
      },
    });
  }

  async delete(id: string, schoolId: string) {
    const lc = await this.prisma.liveClass.findFirst({ where: { id, schoolId } });
    if (!lc) throw new NotFoundException('Live class not found');
    await this.prisma.liveClass.delete({ where: { id } });
    return { success: true };
  }
}
