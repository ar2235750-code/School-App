import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LeaveStatus, AttendanceStatus } from '@prisma/client';
import { NotificationsService } from '../notifications/notifications.service';

export interface CreateLeaveRequestDto {
  studentId: string;
  startDate: string | Date;
  endDate: string | Date;
  reason: string;
}

export interface ReviewLeaveRequestDto {
  status: LeaveStatus;
  rejectionReason?: string;
}

@Injectable()
export class LeaveRequestsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async findAll(
    schoolId: string,
    filters?: { status?: LeaveStatus; studentId?: string; parentId?: string },
  ) {
    const where: any = { schoolId };
    if (filters?.status) where.status = filters.status;
    if (filters?.studentId) where.studentId = filters.studentId;
    if (filters?.parentId) where.parentId = filters.parentId;

    return this.prisma.leaveRequest.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        student: {
          include: {
            user: { select: { firstName: true, lastName: true, email: true } },
            class: true,
            section: true,
          },
        },
        parent: {
          include: {
            user: { select: { firstName: true, lastName: true, email: true, phone: true } },
          },
        },
      },
    });
  }

  async create(schoolId: string, parentUserId: string, dto: CreateLeaveRequestDto) {
    const parent = await this.prisma.parent.findFirst({
      where: { userId: parentUserId, schoolId },
    });
    if (!parent) throw new BadRequestException('Parent profile not found');

    const start = new Date(dto.startDate);
    const end = new Date(dto.endDate);
    if (start > end) {
      throw new BadRequestException('Start date cannot be after end date');
    }

    return this.prisma.leaveRequest.create({
      data: {
        schoolId,
        studentId: dto.studentId,
        parentId: parent.id,
        startDate: start,
        endDate: end,
        reason: dto.reason.trim(),
        status: LeaveStatus.PENDING,
      },
      include: {
        student: { include: { user: true, class: true, section: true } },
      },
    });
  }

  async review(id: string, schoolId: string, reviewerUserId: string, dto: ReviewLeaveRequestDto) {
    const req = await this.prisma.leaveRequest.findFirst({
      where: { id, schoolId },
      include: { student: true },
    });
    if (!req) throw new NotFoundException('Leave request not found');

    const updated = await this.prisma.leaveRequest.update({
      where: { id },
      data: {
        status: dto.status,
        rejectionReason: dto.rejectionReason?.trim() || null,
        reviewedByUserId: reviewerUserId,
        reviewedAt: new Date(),
      },
      include: {
        student: {
          include: {
            user: true,
            class: true,
            section: true,
          },
        },
        parent: {
          include: {
            user: true,
          },
        },
      },
    });

    // If APPROVED, auto-sync with attendance on approved dates!
    if (dto.status === LeaveStatus.APPROVED) {
      const currentSession = await this.prisma.academicSession.findFirst({
        where: { schoolId, isCurrent: true },
      });

      if (currentSession) {
        const cur = new Date(req.startDate);
        const end = new Date(req.endDate);

        while (cur <= end) {
          // Skip Sundays (day 0)
          if (cur.getDay() !== 0) {
            const dateStr = cur.toISOString().split('T')[0];
            const dateObj = new Date(dateStr);

            await this.prisma.attendance.upsert({
              where: {
                studentId_academicSessionId_date: {
                  studentId: req.studentId,
                  academicSessionId: currentSession.id,
                  date: dateObj,
                },
              },
              update: {
                status: AttendanceStatus.APPROVED_LEAVE,
                markedByUserId: reviewerUserId,
              },
              create: {
                studentId: req.studentId,
                classId: req.student.classId,
                sectionId: req.student.sectionId,
                academicSessionId: currentSession.id,
                date: dateObj,
                status: AttendanceStatus.APPROVED_LEAVE,
                markedByUserId: reviewerUserId,
              },
            });
          }
          cur.setDate(cur.getDate() + 1);
        }
      }
    }

    // Notify Parent & Student about review decision
    const isApproved = dto.status === LeaveStatus.APPROVED;
    const decisionText = isApproved ? 'APPROVED' : 'REJECTED';
    const reasonNote = dto.rejectionReason ? ` Reason: ${dto.rejectionReason}` : '';

    this.notificationsService
      .create({
        schoolId,
        userId: updated.parent.user.id,
        type: 'LEAVE_REQUEST',
        title: `Leave Request ${decisionText}`,
        message: `Your leave request for ${updated.student.user.firstName} has been ${decisionText}.${reasonNote}`,
        referenceType: 'LEAVE',
        referenceId: updated.id,
      })
      .catch(() => {});

    this.notificationsService
      .create({
        schoolId,
        userId: updated.student.user.id,
        type: 'LEAVE_REQUEST',
        title: `Leave Request ${decisionText}`,
        message: `Your leave request was ${decisionText}.${reasonNote}`,
        referenceType: 'LEAVE',
        referenceId: updated.id,
      })
      .catch(() => {});

    return updated;
  }

  async delete(id: string, schoolId: string) {
    const req = await this.prisma.leaveRequest.findFirst({ where: { id, schoolId } });
    if (!req) throw new NotFoundException('Leave request not found');
    await this.prisma.leaveRequest.delete({ where: { id } });
    return { success: true };
  }
}
