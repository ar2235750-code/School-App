import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NoticeType, NoticeAudience, NoticeStatus, Role } from '@prisma/client';
import { CreateNoticeDto } from '@school/types';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class NoticesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async create(schoolId: string, createdById: string, dto: CreateNoticeDto) {
    const publishedAt = dto.publishedAt ? new Date(dto.publishedAt) : new Date();
    const expiresAt = dto.expiresAt ? new Date(dto.expiresAt) : null;

    let status: NoticeStatus = (dto.status as NoticeStatus) || NoticeStatus.PUBLISHED;
    if (publishedAt > new Date() && status === NoticeStatus.PUBLISHED) {
      status = NoticeStatus.SCHEDULED;
    }

    const notice = await this.prisma.notice.create({
      data: {
        schoolId,
        title: dto.title.trim(),
        description: dto.description.trim(),
        noticeType: (dto.noticeType as NoticeType) || NoticeType.GENERAL,
        audience: (dto.audience as NoticeAudience) || NoticeAudience.EVERYONE,
        publishedAt,
        expiresAt,
        isPinned: dto.isPinned || false,
        status,
        attachmentUrl: dto.attachmentUrl?.trim() || null,
        createdById,
        classes: dto.classIds && dto.classIds.length > 0
          ? {
              create: dto.classIds.map((cId) => ({
                classId: cId,
              })),
            }
          : undefined,
        sections: dto.sectionIds && dto.sectionIds.length > 0
          ? {
              create: dto.sectionIds.map((sId) => ({
                sectionId: sId,
              })),
            }
          : undefined,
      },
      include: {
        createdByUser: {
          select: { firstName: true, lastName: true, role: true },
        },
        classes: {
          include: { class: true },
        },
        sections: {
          include: { section: { include: { class: true } } },
        },
      },
    });

    // Notify targeted audience if published immediately
    if (status === NoticeStatus.PUBLISHED) {
      this.notificationsService
        .resolveNoticeAudience(schoolId, notice)
        .then((userIds) => {
          if (userIds.length > 0) {
            const isClosure =
              notice.noticeType === NoticeType.EMERGENCY ||
              notice.title.toLowerCase().includes('closure') ||
              notice.title.toLowerCase().includes('closed');
            this.notificationsService.createBatch({
              schoolId,
              userIds,
              type: isClosure ? 'SCHOOL_CLOSURE' : 'SCHOOL_ANNOUNCEMENT',
              title: isClosure ? `School Closure Alert: ${notice.title}` : `Notice: ${notice.title}`,
              message: notice.description.slice(0, 150),
              referenceType: 'NOTICE',
              referenceId: notice.id,
            });
          }
        })
        .catch(() => {});
    }

    return notice;
  }

  async findAll(schoolId: string, status?: string) {
    return this.prisma.notice.findMany({
      where: {
        schoolId,
        ...(status ? { status: status as NoticeStatus } : {}),
      },
      include: {
        createdByUser: {
          select: { firstName: true, lastName: true },
        },
        classes: {
          include: { class: true },
        },
        sections: {
          include: { section: { include: { class: true } } },
        },
      },
      orderBy: [
        { isPinned: 'desc' },
        { publishedAt: 'desc' },
      ],
    });
  }

  async findAuthorizedFeed(schoolId: string, user: any) {
    const now = new Date();

    // Base condition: Active and Published
    const baseWhere: any = {
      schoolId,
      status: NoticeStatus.PUBLISHED,
      publishedAt: { lte: now },
      OR: [
        { expiresAt: null },
        { expiresAt: { gte: now } },
      ],
    };

    if (user.role === Role.ADMIN) {
      return this.prisma.notice.findMany({
        where: baseWhere,
        include: {
          createdByUser: { select: { firstName: true, lastName: true } },
          classes: { include: { class: true } },
          sections: { include: { section: { include: { class: true } } } },
        },
        orderBy: [{ isPinned: 'desc' }, { publishedAt: 'desc' }],
      });
    }

    if (user.role === Role.TEACHER) {
      return this.prisma.notice.findMany({
        where: {
          ...baseWhere,
          audience: {
            in: [NoticeAudience.EVERYONE, NoticeAudience.TEACHERS],
          },
        },
        include: {
          createdByUser: { select: { firstName: true, lastName: true } },
        },
        orderBy: [{ isPinned: 'desc' }, { publishedAt: 'desc' }],
      });
    }

    if (user.role === Role.STUDENT) {
      const student = await this.prisma.student.findUnique({
        where: { userId: user.id },
      });

      return this.prisma.notice.findMany({
        where: {
          ...baseWhere,
          OR: [
            { audience: { in: [NoticeAudience.EVERYONE, NoticeAudience.STUDENTS] } },
            ...(student
              ? [
                  {
                    audience: NoticeAudience.SPECIFIC_CLASSES,
                    classes: { some: { classId: student.classId } },
                  },
                  {
                    audience: NoticeAudience.SPECIFIC_SECTIONS,
                    sections: { some: { sectionId: student.sectionId } },
                  },
                ]
              : []),
          ],
        },
        include: {
          createdByUser: { select: { firstName: true, lastName: true } },
        },
        orderBy: [{ isPinned: 'desc' }, { publishedAt: 'desc' }],
      });
    }

    if (user.role === Role.PARENT) {
      const parent = await this.prisma.parent.findUnique({
        where: { userId: user.id },
        include: {
          children: {
            include: { student: true },
          },
        },
      });

      const childClassIds = parent?.children.map((c) => c.student.classId) || [];
      const childSectionIds = parent?.children.map((c) => c.student.sectionId) || [];

      return this.prisma.notice.findMany({
        where: {
          ...baseWhere,
          OR: [
            { audience: { in: [NoticeAudience.EVERYONE, NoticeAudience.PARENTS] } },
            ...(childClassIds.length > 0
              ? [
                  {
                    audience: NoticeAudience.SPECIFIC_CLASSES,
                    classes: { some: { classId: { in: childClassIds } } },
                  },
                ]
              : []),
            ...(childSectionIds.length > 0
              ? [
                  {
                    audience: NoticeAudience.SPECIFIC_SECTIONS,
                    sections: { some: { sectionId: { in: childSectionIds } } },
                  },
                ]
              : []),
          ],
        },
        include: {
          createdByUser: { select: { firstName: true, lastName: true } },
        },
        orderBy: [{ isPinned: 'desc' }, { publishedAt: 'desc' }],
      });
    }

    return [];
  }

  async togglePin(id: string, schoolId: string) {
    const notice = await this.prisma.notice.findFirst({
      where: { id, schoolId },
    });

    if (!notice) {
      throw new NotFoundException('Notice not found');
    }

    return this.prisma.notice.update({
      where: { id },
      data: { isPinned: !notice.isPinned },
    });
  }

  async updateStatus(id: string, schoolId: string, status: NoticeStatus) {
    const notice = await this.prisma.notice.findFirst({
      where: { id, schoolId },
    });

    if (!notice) {
      throw new NotFoundException('Notice not found');
    }

    return this.prisma.notice.update({
      where: { id },
      data: { status },
    });
  }

  async delete(id: string, schoolId: string) {
    const notice = await this.prisma.notice.findFirst({
      where: { id, schoolId },
    });

    if (!notice) {
      throw new NotFoundException('Notice not found');
    }

    await this.prisma.notice.delete({
      where: { id },
    });

    return { success: true, message: 'Notice removed successfully' };
  }
}
