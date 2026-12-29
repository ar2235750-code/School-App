import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class AcademicsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  // -------------------------------------------------------------
  // HOMEWORK
  // -------------------------------------------------------------
  async findAllHomework(
    schoolId: string,
    filters?: { classId?: string; subjectId?: string; sessionId?: string },
  ) {
    const where: any = { schoolId };
    if (filters?.classId) where.classId = filters.classId;
    if (filters?.subjectId) where.subjectId = filters.subjectId;
    if (filters?.sessionId) where.academicSessionId = filters.sessionId;

    const list = await this.prisma.homework.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        class: true,
        subject: true,
        teacher: { include: { user: { select: { firstName: true, lastName: true } } } },
        academicSession: true,
        _count: { select: { submissions: true } },
      },
    });

    return Promise.all(
      list.map(async (hw) => {
        const totalStudents = await this.prisma.studentEnrollment.count({
          where: {
            schoolId,
            classId: hw.classId,
            academicSessionId: hw.academicSessionId,
            status: 'ACTIVE',
          },
        });
        return {
          ...hw,
          totalStudents,
          submittedCount: hw._count.submissions,
          submissionRate:
            totalStudents > 0 ? Math.round((hw._count.submissions / totalStudents) * 100) : 0,
        };
      }),
    );
  }

  async findOneHomework(id: string, schoolId: string) {
    const hw = await this.prisma.homework.findFirst({
      where: { id, schoolId },
      include: {
        class: true,
        subject: true,
        teacher: { include: { user: true } },
        academicSession: true,
        submissions: {
          include: {
            student: {
              include: {
                user: { select: { firstName: true, lastName: true, email: true } },
                section: true,
              },
            },
          },
        },
      },
    });
    if (!hw) throw new NotFoundException('Homework not found');

    // Get all enrolled students to show who submitted vs pending
    const enrollments = await this.prisma.studentEnrollment.findMany({
      where: {
        schoolId,
        classId: hw.classId,
        academicSessionId: hw.academicSessionId,
        status: 'ACTIVE',
      },
      include: {
        student: {
          include: {
            user: { select: { firstName: true, lastName: true } },
            section: true,
          },
        },
      },
      orderBy: [{ section: { name: 'asc' } }, { rollNumber: 'asc' }],
    });

    const subMap = new Map(hw.submissions.map((s) => [s.studentId, s]));

    const studentsRoster = enrollments.map((enr) => {
      const submission = subMap.get(enr.studentId);
      return {
        studentId: enr.student.id,
        firstName: enr.student.user.firstName,
        lastName: enr.student.user.lastName,
        rollNumber: enr.rollNumber || enr.student.rollNumber,
        sectionName: enr.student.section?.name || 'A',
        isSubmitted: !!submission,
        submittedAt: submission?.submittedAt || null,
        fileUrl: submission?.fileUrl || null,
        submissionText: submission?.submissionText || null,
        status: submission?.status || 'PENDING',
        feedback: submission?.feedback || null,
      };
    });

    return {
      ...hw,
      roster: studentsRoster,
    };
  }

  async createHomework(
    schoolId: string,
    userId: string,
    dto: {
      classId: string;
      subjectId: string;
      title: string;
      description: string;
      dueDate: string | Date;
      attachmentUrl?: string;
      teacherId?: string;
    },
  ) {
    // Find active session
    const session = await this.prisma.academicSession.findFirst({
      where: { schoolId, isCurrent: true },
    });
    if (!session) throw new BadRequestException('No active academic session found');

    // Resolve teacher: if teacherId not provided, look for teacherProfile of user or first teacher
    let teacherId = dto.teacherId;
    if (!teacherId) {
      const teacher = await this.prisma.teacher.findFirst({
        where: { schoolId },
      });
      if (!teacher) throw new BadRequestException('No teacher profile found to assign homework');
      teacherId = teacher.id;
    }

    const hw = await this.prisma.homework.create({
      data: {
        schoolId,
        classId: dto.classId,
        subjectId: dto.subjectId,
        teacherId,
        academicSessionId: session.id,
        title: dto.title.trim(),
        description: dto.description.trim(),
        dueDate: new Date(dto.dueDate),
        attachmentUrl: dto.attachmentUrl?.trim() || null,
      },
      include: {
        class: true,
        subject: true,
        teacher: { include: { user: true } },
      },
    });

    // Notify enrolled students (Safe failure isolation)
    this.notificationsService
      .resolveStudentsInClass(schoolId, dto.classId)
      .then((students) => {
        if (students.length > 0) {
          this.notificationsService.createBatch({
            schoolId,
            userIds: students.map((s) => s.userId),
            type: 'HOMEWORK',
            title: 'New Homework Assigned',
            message: `${hw.title} for ${hw.subject.name}. Due: ${new Date(dto.dueDate).toLocaleDateString()}.`,
            referenceType: 'HOMEWORK',
            referenceId: hw.id,
          });
        }
      })
      .catch(() => {});

    return hw;
  }

  async deleteHomework(id: string, schoolId: string) {
    const hw = await this.prisma.homework.findFirst({ where: { id, schoolId } });
    if (!hw) throw new NotFoundException('Homework not found');
    await this.prisma.homework.delete({ where: { id } });
    return { success: true };
  }

  // -------------------------------------------------------------
  // ASSIGNMENTS
  // -------------------------------------------------------------
  async findAllAssignments(
    schoolId: string,
    filters?: { classId?: string; subjectId?: string; sessionId?: string },
  ) {
    const where: any = { schoolId };
    if (filters?.classId) where.classId = filters.classId;
    if (filters?.subjectId) where.subjectId = filters.subjectId;
    if (filters?.sessionId) where.academicSessionId = filters.sessionId;

    const list = await this.prisma.assignment.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        class: true,
        subject: true,
        teacher: { include: { user: { select: { firstName: true, lastName: true } } } },
        academicSession: true,
        _count: { select: { submissions: true } },
      },
    });

    return Promise.all(
      list.map(async (asg) => {
        const totalStudents = await this.prisma.studentEnrollment.count({
          where: {
            schoolId,
            classId: asg.classId,
            academicSessionId: asg.academicSessionId,
            status: 'ACTIVE',
          },
        });
        return {
          ...asg,
          totalStudents,
          submittedCount: asg._count.submissions,
          submissionRate:
            totalStudents > 0 ? Math.round((asg._count.submissions / totalStudents) * 100) : 0,
        };
      }),
    );
  }

  async createAssignment(
    schoolId: string,
    dto: {
      classId: string;
      subjectId: string;
      title: string;
      description: string;
      deadline: string | Date;
      maximumMarks: number;
      attachmentUrl?: string;
      teacherId?: string;
    },
  ) {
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

    const asg = await this.prisma.assignment.create({
      data: {
        schoolId,
        classId: dto.classId,
        subjectId: dto.subjectId,
        teacherId,
        academicSessionId: session.id,
        title: dto.title.trim(),
        description: dto.description.trim(),
        deadline: new Date(dto.deadline),
        maximumMarks: Number(dto.maximumMarks),
        attachmentUrl: dto.attachmentUrl?.trim() || null,
      },
      include: {
        class: true,
        subject: true,
        teacher: { include: { user: true } },
      },
    });

    // Notify enrolled students (Safe failure isolation)
    this.notificationsService
      .resolveStudentsInClass(schoolId, dto.classId)
      .then((students) => {
        if (students.length > 0) {
          this.notificationsService.createBatch({
            schoolId,
            userIds: students.map((s) => s.userId),
            type: 'ASSIGNMENT',
            title: 'New Assignment Added',
            message: `${asg.title} for ${asg.subject.name}. Deadline: ${new Date(dto.deadline).toLocaleDateString()}.`,
            referenceType: 'ASSIGNMENT',
            referenceId: asg.id,
          });
        }
      })
      .catch(() => {});

    return asg;
  }

  async deleteAssignment(id: string, schoolId: string) {
    const asg = await this.prisma.assignment.findFirst({ where: { id, schoolId } });
    if (!asg) throw new NotFoundException('Assignment not found');
    await this.prisma.assignment.delete({ where: { id } });
    return { success: true };
  }

  // -------------------------------------------------------------
  // STUDY MATERIALS
  // -------------------------------------------------------------
  async findAllStudyMaterials(
    schoolId: string,
    filters?: { classId?: string; subjectId?: string },
  ) {
    const where: any = { schoolId };
    if (filters?.classId) where.classId = filters.classId;
    if (filters?.subjectId) where.subjectId = filters.subjectId;

    return this.prisma.studyMaterial.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        class: true,
        subject: true,
        teacher: { include: { user: { select: { firstName: true, lastName: true } } } },
      },
    });
  }

  async createStudyMaterial(
    schoolId: string,
    dto: {
      classId: string;
      subjectId: string;
      title: string;
      description?: string;
      fileUrl: string;
      fileType: string;
      teacherId?: string;
    },
  ) {
    let teacherId = dto.teacherId;
    if (!teacherId) {
      const teacher = await this.prisma.teacher.findFirst({ where: { schoolId } });
      if (!teacher) throw new BadRequestException('No teacher found in school');
      teacherId = teacher.id;
    }

    return this.prisma.studyMaterial.create({
      data: {
        schoolId,
        classId: dto.classId,
        subjectId: dto.subjectId,
        teacherId,
        title: dto.title.trim(),
        description: dto.description?.trim() || null,
        fileUrl: dto.fileUrl.trim(),
        fileType: dto.fileType.toUpperCase(),
      },
      include: {
        class: true,
        subject: true,
        teacher: { include: { user: true } },
      },
    });
  }

  async deleteStudyMaterial(id: string, schoolId: string) {
    const mat = await this.prisma.studyMaterial.findFirst({ where: { id, schoolId } });
    if (!mat) throw new NotFoundException('Study material not found');
    await this.prisma.studyMaterial.delete({ where: { id } });
    return { success: true };
  }
}
