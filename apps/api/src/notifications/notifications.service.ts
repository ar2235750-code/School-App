import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationType, Role, NoticeAudience } from '@prisma/client';
import {
  QueryNotificationsDto,
  CreateNotificationInput,
  BroadcastNotificationInput,
} from './dto/notification.dto';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(private readonly prisma: PrismaService) {}

  // --------------------------------------------------------------------------
  // USER RETRIEVAL & MANAGEMENT
  // --------------------------------------------------------------------------

  async getUserNotifications(schoolId: string, userId: string, query: QueryNotificationsDto) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(query.limit) || 20));
    const skip = (page - 1) * limit;

    const where: any = {
      userId,
      schoolId,
    };

    if (query.isRead !== undefined) {
      where.isRead = String(query.isRead) === 'true';
    }

    const [total, notifications] = await Promise.all([
      this.prisma.notification.count({ where }),
      this.prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
    ]);

    return {
      notifications,
      total,
      page,
      limit,
      hasNext: skip + notifications.length < total,
    };
  }

  async getUnreadCount(schoolId: string, userId: string) {
    const count = await this.prisma.notification.count({
      where: {
        userId,
        schoolId,
        isRead: false,
      },
    });

    return { count };
  }

  async markAsRead(schoolId: string, userId: string, notificationId: string) {
    const notification = await this.prisma.notification.findFirst({
      where: {
        id: notificationId,
        userId,
        schoolId,
      },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found or access denied');
    }

    return this.prisma.notification.update({
      where: { id: notificationId },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });
  }

  async markAllAsRead(schoolId: string, userId: string) {
    const result = await this.prisma.notification.updateMany({
      where: {
        userId,
        schoolId,
        isRead: false,
      },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });

    return { count: result.count };
  }

  // --------------------------------------------------------------------------
  // SAFE INTERNAL NOTIFICATION CREATION
  // --------------------------------------------------------------------------

  async create(input: CreateNotificationInput) {
    try {
      // Check for duplicate recent notification (idempotency check)
      if (input.referenceId) {
        const existing = await this.prisma.notification.findFirst({
          where: {
            userId: input.userId,
            schoolId: input.schoolId,
            type: input.type,
            referenceId: input.referenceId,
          },
        });
        if (existing) {
          this.logger.debug(
            `Duplicate notification prevented for user ${input.userId}, ref ${input.referenceId}`,
          );
          return existing;
        }
      }

      const created = await this.prisma.notification.create({
        data: {
          schoolId: input.schoolId,
          userId: input.userId,
          type: input.type,
          title: input.title.trim(),
          message: input.message.trim(),
          referenceType: input.referenceType || null,
          referenceId: input.referenceId || null,
        },
      });

      this.logger.log(`Notification created for user ${input.userId}: ${input.title}`);
      return created;
    } catch (err: any) {
      // Safe failure isolation: notification failure must NOT crash core business operations
      this.logger.error(`Failed to create notification for user ${input.userId}: ${err.message}`);
      return null;
    }
  }

  async createBatch(input: BroadcastNotificationInput) {
    try {
      const uniqueUserIds = Array.from(new Set(input.userIds)).filter(Boolean);
      if (uniqueUserIds.length === 0) return { count: 0 };

      // Filter out users who already received this notification for this referenceId
      let recipientIds = uniqueUserIds;
      if (input.referenceId) {
        const existing = await this.prisma.notification.findMany({
          where: {
            schoolId: input.schoolId,
            userId: { in: uniqueUserIds },
            type: input.type,
            referenceId: input.referenceId,
          },
          select: { userId: true },
        });
        const existingUserSet = new Set(existing.map((e) => e.userId));
        recipientIds = uniqueUserIds.filter((uid) => !existingUserSet.has(uid));
      }

      if (recipientIds.length === 0) return { count: 0 };

      const records = recipientIds.map((userId) => ({
        schoolId: input.schoolId,
        userId,
        type: input.type,
        title: input.title.trim(),
        message: input.message.trim(),
        referenceType: input.referenceType || null,
        referenceId: input.referenceId || null,
      }));

      const result = await this.prisma.notification.createMany({
        data: records,
        skipDuplicates: true,
      });

      this.logger.log(
        `Batch notifications created (${result.count} recipients) for type: ${input.type}`,
      );
      return { count: result.count };
    } catch (err: any) {
      this.logger.error(`Failed to create batch notifications: ${err.message}`);
      return { count: 0 };
    }
  }

  // --------------------------------------------------------------------------
  // RECIPIENT RESOLVER HELPERS
  // --------------------------------------------------------------------------

  async resolveStudentsInClass(schoolId: string, classId: string, sectionId?: string) {
    const where: any = {
      schoolId,
      classId,
      status: 'ACTIVE',
    };
    if (sectionId) {
      where.sectionId = sectionId;
    }

    const enrollments = await this.prisma.studentEnrollment.findMany({
      where,
      include: {
        student: {
          select: { id: true, userId: true },
        },
      },
    });

    return enrollments.map((e) => ({
      studentId: e.student.id,
      userId: e.student.userId,
    }));
  }

  async resolveParentsOfStudents(studentIds: string[]) {
    if (studentIds.length === 0) return [];

    const links = await this.prisma.parentStudent.findMany({
      where: {
        studentId: { in: studentIds },
      },
      include: {
        parent: {
          select: { id: true, userId: true },
        },
      },
    });

    return links.map((l) => ({
      parentId: l.parent.id,
      userId: l.parent.userId,
      studentId: l.studentId,
    }));
  }

  async resolveNoticeAudience(schoolId: string, notice: any): Promise<string[]> {
    const audience: NoticeAudience = notice.audience;

    if (audience === NoticeAudience.EVERYONE) {
      const allUsers = await this.prisma.user.findMany({
        where: { schoolId, isActive: true },
        select: { id: true },
      });
      return allUsers.map((u) => u.id);
    }

    if (audience === NoticeAudience.TEACHERS) {
      const teachers = await this.prisma.user.findMany({
        where: { schoolId, role: Role.TEACHER, isActive: true },
        select: { id: true },
      });
      return teachers.map((u) => u.id);
    }

    if (audience === NoticeAudience.STUDENTS) {
      const students = await this.prisma.user.findMany({
        where: { schoolId, role: Role.STUDENT, isActive: true },
        select: { id: true },
      });
      return students.map((u) => u.id);
    }

    if (audience === NoticeAudience.PARENTS) {
      const parents = await this.prisma.user.findMany({
        where: { schoolId, role: Role.PARENT, isActive: true },
        select: { id: true },
      });
      return parents.map((u) => u.id);
    }

    if (audience === NoticeAudience.SPECIFIC_CLASSES || audience === NoticeAudience.SPECIFIC_SECTIONS) {
      const classIds = (notice.classes || []).map((c: any) => c.classId);
      const sectionIds = (notice.sections || []).map((s: any) => s.sectionId);

      const whereEnrollment: any = { schoolId, status: 'ACTIVE' };
      if (classIds.length > 0) whereEnrollment.classId = { in: classIds };
      if (sectionIds.length > 0) whereEnrollment.sectionId = { in: sectionIds };

      const enrollments = await this.prisma.studentEnrollment.findMany({
        where: whereEnrollment,
        include: {
          student: {
            include: {
              parents: { include: { parent: true } },
            },
          },
        },
      });

      const userIds = new Set<string>();
      for (const enr of enrollments) {
        userIds.add(enr.student.userId);
        for (const p of enr.student.parents) {
          userIds.add(p.parent.userId);
        }
      }

      return Array.from(userIds);
    }

    return [];
  }
}
