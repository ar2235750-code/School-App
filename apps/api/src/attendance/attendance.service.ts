import { Injectable, ForbiddenException, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AttendanceStatus, Role } from '@prisma/client';
import { NotificationsService } from '../notifications/notifications.service';

export interface MarkAttendanceItemDto {
  studentId: string;
  status: AttendanceStatus;
}

export interface SubmitClassAttendanceDto {
  classId: string;
  sectionId: string;
  academicSessionId: string;
  date: string; // YYYY-MM-DD
  records: MarkAttendanceItemDto[];
  markedAsSubstitute?: boolean;
}

export interface UpdateAttendanceItemDto {
  status: AttendanceStatus;
  reason?: string;
}

@Injectable()
export class AttendanceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async markAttendance(userId: string, userRole: Role, schoolId: string, dto: SubmitClassAttendanceDto) {
    const attendanceDate = new Date(dto.date);

    // If teacher, verify that this teacher is the designated Class Teacher for this section in this session
    if (userRole === Role.TEACHER && !dto.markedAsSubstitute) {
      const teacher = await this.prisma.teacher.findUnique({
        where: { userId },
      });

      if (!teacher) {
        throw new ForbiddenException('Teacher profile not found');
      }

      const classTeacherAssignment = await this.prisma.classTeacherAssignment.findUnique({
        where: {
          classId_sectionId_academicSessionId: {
            classId: dto.classId,
            sectionId: dto.sectionId,
            academicSessionId: dto.academicSessionId,
          },
        },
      });

      if (!classTeacherAssignment || classTeacherAssignment.teacherId !== teacher.id) {
        throw new ForbiddenException('Only the assigned Class Teacher can submit daily attendance for this section');
      }
    }

    const savedRecords: any[] = [];

    for (const item of dto.records) {
      // Check existing attendance for this student on this date
      const existing = await this.prisma.attendance.findUnique({
        where: {
          studentId_academicSessionId_date: {
            studentId: item.studentId,
            academicSessionId: dto.academicSessionId,
            date: attendanceDate,
          },
        },
      });

      if (existing) {
        if (existing.status !== item.status) {
          // Record audit log
          await this.prisma.attendanceAudit.create({
            data: {
              attendanceId: existing.id,
              originalStatus: existing.status,
              newStatus: item.status,
              changedByUserId: userId,
              reason: 'Updated during attendance session submission',
            },
          });

          const updated = await this.prisma.attendance.update({
            where: { id: existing.id },
            data: {
              status: item.status,
              markedByUserId: userId,
              markedAsSubstitute: dto.markedAsSubstitute ?? false,
            },
          });
          savedRecords.push(updated);
        } else {
          savedRecords.push(existing);
        }
      } else {
        const created = await this.prisma.attendance.create({
          data: {
            studentId: item.studentId,
            classId: dto.classId,
            sectionId: dto.sectionId,
            academicSessionId: dto.academicSessionId,
            date: attendanceDate,
            status: item.status,
            markedByUserId: userId,
            markedAsSubstitute: dto.markedAsSubstitute ?? false,
          },
        });
        savedRecords.push(created);

        // Notify parents of ABSENT students after attendance is saved (Prompt Section 35)
        if (item.status === AttendanceStatus.ABSENT) {
          const student = await this.prisma.student.findUnique({
            where: { id: item.studentId },
            include: {
              user: true,
              parents: { include: { parent: true } },
            },
          });

          if (student) {
            for (const link of student.parents) {
              await this.notificationsService.create({
                schoolId,
                userId: link.parent.userId,
                type: 'ATTENDANCE',
                title: 'Absence Notice',
                message: `${student.user.firstName} ${student.user.lastName} was marked ABSENT on ${dto.date}.`,
                referenceType: 'ATTENDANCE',
                referenceId: created.id,
              });
            }
          }
        }
      }
    }

    return {
      message: 'Attendance saved successfully',
      count: savedRecords.length,
      records: savedRecords,
    };
  }

  async getClassAttendanceByDate(classId: string, sectionId: string, dateStr: string) {
    const date = new Date(dateStr);
    return this.prisma.attendance.findMany({
      where: {
        classId,
        sectionId,
        date,
      },
      include: {
        student: {
          include: { user: true },
        },
        audits: true,
      },
    });
  }

  async getStudentAttendanceSummary(studentId: string, academicSessionId?: string) {
    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
      include: { user: true, class: true, section: true },
    });

    if (!student) throw new NotFoundException('Student not found');

    const whereClause: any = { studentId };
    if (academicSessionId) {
      whereClause.academicSessionId = academicSessionId;
    }

    const records = await this.prisma.attendance.findMany({
      where: whereClause,
      orderBy: { date: 'desc' },
      include: { audits: true },
    });

    const totalWorkingDays = records.filter(
      (r) => r.status === AttendanceStatus.PRESENT || r.status === AttendanceStatus.ABSENT || r.status === AttendanceStatus.APPROVED_LEAVE,
    ).length;

    const presentDays = records.filter((r) => r.status === AttendanceStatus.PRESENT).length;
    const absentDays = records.filter((r) => r.status === AttendanceStatus.ABSENT).length;
    const leaveDays = records.filter((r) => r.status === AttendanceStatus.APPROVED_LEAVE).length;

    const percentage = totalWorkingDays > 0 ? ((presentDays / totalWorkingDays) * 100).toFixed(1) : '100.0';

    return {
      student,
      summary: {
        totalWorkingDays,
        presentDays,
        absentDays,
        leaveDays,
        percentage: parseFloat(percentage),
        isLowAttendance: parseFloat(percentage) < 75.0,
      },
      records,
    };
  }
}
