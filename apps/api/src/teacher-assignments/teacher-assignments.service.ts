import { Injectable, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface AssignSubjectTeacherDto {
  teacherId: string;
  classId: string;
  sectionId: string;
  subjectId: string;
}

export interface AssignClassTeacherDto {
  teacherId: string;
  classId: string;
  sectionId: string;
  academicSessionId: string;
}

@Injectable()
export class TeacherAssignmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async assignSubjectTeacher(schoolId: string, dto: AssignSubjectTeacherDto, adminUserId?: string) {
    const teacher = await this.prisma.teacher.findFirst({
      where: { id: dto.teacherId, schoolId },
    });
    if (!teacher) throw new NotFoundException('Teacher not found in this school');

    const cls = await this.prisma.class.findFirst({
      where: { id: dto.classId, schoolId },
    });
    if (!cls) throw new NotFoundException('Class not found in this school');

    const section = await this.prisma.section.findFirst({
      where: { id: dto.sectionId, classId: dto.classId },
    });
    if (!section) throw new NotFoundException('Section not found in this class');

    const subject = await this.prisma.subject.findFirst({
      where: { id: dto.subjectId, schoolId },
    });
    if (!subject) throw new NotFoundException('Subject not found in this school');

    const existing = await this.prisma.teacherAssignment.findUnique({
      where: {
        classId_sectionId_subjectId_teacherId: {
          classId: dto.classId,
          sectionId: dto.sectionId,
          subjectId: dto.subjectId,
          teacherId: dto.teacherId,
        },
      },
    });

    if (existing) {
      throw new ConflictException('Teacher is already assigned to this subject and section');
    }

    const assignment = await this.prisma.teacherAssignment.create({
      data: {
        teacherId: dto.teacherId,
        classId: dto.classId,
        sectionId: dto.sectionId,
        subjectId: dto.subjectId,
      },
      include: {
        teacher: { include: { user: true } },
        class: true,
        section: true,
        subject: true,
      },
    });

    // Record audit log
    await this.prisma.auditLog.create({
      data: {
        schoolId,
        userId: adminUserId || null,
        action: 'SUBJECT_ASSIGNMENT_CREATED',
        resourceType: 'TeacherAssignment',
        resourceId: assignment.id,
        metadata: JSON.stringify({
          teacherId: dto.teacherId,
          teacherName: `${assignment.teacher.user.firstName} ${assignment.teacher.user.lastName}`,
          subjectName: assignment.subject.name,
          className: assignment.class.name,
          sectionName: assignment.section.name,
        }),
      },
    }).catch((err) => console.error('Failed to record subject assignment audit log:', err));

    return assignment;
  }

  async assignClassTeacher(schoolId: string, dto: AssignClassTeacherDto, adminUserId?: string) {
    const teacher = await this.prisma.teacher.findFirst({
      where: { id: dto.teacherId, schoolId },
    });
    if (!teacher) throw new NotFoundException('Teacher not found in this school');

    const cls = await this.prisma.class.findFirst({
      where: { id: dto.classId, schoolId },
    });
    if (!cls) throw new NotFoundException('Class not found in this school');

    const section = await this.prisma.section.findFirst({
      where: { id: dto.sectionId, classId: dto.classId },
    });
    if (!section) throw new NotFoundException('Section not found in this class');

    const session = await this.prisma.academicSession.findFirst({
      where: { id: dto.academicSessionId, schoolId },
    });
    if (!session) throw new NotFoundException('Academic session not found in this school');

    // A class section can have only one designated Class Teacher per academic session
    const existing = await this.prisma.classTeacherAssignment.findUnique({
      where: {
        classId_sectionId_academicSessionId: {
          classId: dto.classId,
          sectionId: dto.sectionId,
          academicSessionId: dto.academicSessionId,
        },
      },
      include: {
        teacher: { include: { user: true } },
        class: true,
        section: true,
        academicSession: true,
      },
    });

    if (existing) {
      // Update/reassign class teacher
      const updated = await this.prisma.classTeacherAssignment.update({
        where: { id: existing.id },
        data: { teacherId: dto.teacherId },
        include: {
          teacher: { include: { user: true } },
          class: true,
          section: true,
          academicSession: true,
        },
      });

      // Record audit log for change
      await this.prisma.auditLog.create({
        data: {
          schoolId,
          userId: adminUserId || null,
          action: 'CLASS_TEACHER_CHANGED',
          resourceType: 'ClassTeacherAssignment',
          resourceId: updated.id,
          metadata: JSON.stringify({
            previousTeacherId: existing.teacherId,
            previousTeacherName: `${existing.teacher.user.firstName} ${existing.teacher.user.lastName}`,
            newTeacherId: dto.teacherId,
            newTeacherName: `${updated.teacher.user.firstName} ${updated.teacher.user.lastName}`,
            class: updated.class.name,
            section: updated.section.name,
            session: updated.academicSession.name,
          }),
        },
      }).catch((err) => console.error('Failed to record class teacher changed audit log:', err));

      return updated;
    }

    const created = await this.prisma.classTeacherAssignment.create({
      data: {
        teacherId: dto.teacherId,
        classId: dto.classId,
        sectionId: dto.sectionId,
        academicSessionId: dto.academicSessionId,
      },
      include: {
        teacher: { include: { user: true } },
        class: true,
        section: true,
        academicSession: true,
      },
    });

    // Record audit log for assignment
    await this.prisma.auditLog.create({
      data: {
        schoolId,
        userId: adminUserId || null,
        action: 'CLASS_TEACHER_ASSIGNED',
        resourceType: 'ClassTeacherAssignment',
        resourceId: created.id,
        metadata: JSON.stringify({
          teacherId: dto.teacherId,
          teacherName: `${created.teacher.user.firstName} ${created.teacher.user.lastName}`,
          class: created.class.name,
          section: created.section.name,
          session: created.academicSession.name,
        }),
      },
    }).catch((err) => console.error('Failed to record class teacher assigned audit log:', err));

    return created;
  }

  async removeSubjectAssignment(id: string, schoolId: string, adminUserId?: string) {
    const assignment = await this.prisma.teacherAssignment.findUnique({
      where: { id },
      include: {
        teacher: { include: { user: true } },
        class: true,
        section: true,
        subject: true,
      },
    });

    if (!assignment) {
      throw new NotFoundException('Subject assignment not found');
    }

    if (assignment.class.schoolId !== schoolId && assignment.teacher.schoolId !== schoolId) {
      throw new NotFoundException('Subject assignment not found in this school');
    }

    await this.prisma.teacherAssignment.delete({
      where: { id },
    });

    // Record audit log
    await this.prisma.auditLog.create({
      data: {
        schoolId,
        userId: adminUserId || null,
        action: 'SUBJECT_ASSIGNMENT_REMOVED',
        resourceType: 'TeacherAssignment',
        resourceId: id,
        metadata: JSON.stringify({
          teacherId: assignment.teacherId,
          teacherName: `${assignment.teacher.user.firstName} ${assignment.teacher.user.lastName}`,
          teacherIdCode: assignment.teacher.teacherIdCode,
          subjectId: assignment.subjectId,
          subjectName: assignment.subject.name,
          classId: assignment.classId,
          className: assignment.class.name,
          sectionId: assignment.sectionId,
          sectionName: assignment.section.name,
        }),
      },
    }).catch((err) => console.error('Failed to record remove subject assignment audit log:', err));

    return { success: true, message: 'Subject assignment removed successfully' };
  }

  async removeClassTeacherAssignment(id: string, schoolId: string, adminUserId?: string) {
    const assignment = await this.prisma.classTeacherAssignment.findUnique({
      where: { id },
      include: {
        teacher: { include: { user: true } },
        class: true,
        section: true,
        academicSession: true,
      },
    });

    if (!assignment) {
      throw new NotFoundException('Class teacher assignment not found');
    }

    if (assignment.class.schoolId !== schoolId && assignment.teacher.schoolId !== schoolId) {
      throw new NotFoundException('Class teacher assignment not found in this school');
    }

    await this.prisma.classTeacherAssignment.delete({
      where: { id },
    });

    // Record audit log
    await this.prisma.auditLog.create({
      data: {
        schoolId,
        userId: adminUserId || null,
        action: 'CLASS_TEACHER_REMOVED',
        resourceType: 'ClassTeacherAssignment',
        resourceId: id,
        metadata: JSON.stringify({
          teacherId: assignment.teacherId,
          teacherName: `${assignment.teacher.user.firstName} ${assignment.teacher.user.lastName}`,
          teacherIdCode: assignment.teacher.teacherIdCode,
          classId: assignment.classId,
          className: assignment.class.name,
          sectionId: assignment.sectionId,
          sectionName: assignment.section.name,
          academicSessionId: assignment.academicSessionId,
          academicSessionName: assignment.academicSession.name,
        }),
      },
    }).catch((err) => console.error('Failed to record remove class teacher audit log:', err));

    return { success: true, message: 'Class teacher assignment removed successfully' };
  }

  async getTeacherClasses(teacherId: string) {
    const subjectAssignments = await this.prisma.teacherAssignment.findMany({
      where: { teacherId },
      include: {
        class: true,
        section: true,
        subject: true,
      },
    });

    const classTeacherAssignments = await this.prisma.classTeacherAssignment.findMany({
      where: { teacherId },
      include: {
        class: true,
        section: true,
        academicSession: true,
      },
    });

    return {
      subjectAssignments,
      classTeacherAssignments,
    };
  }
}
