import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AssessmentType, Role } from '@prisma/client';

export interface CreateAssessmentDto {
  name: string;
  type: AssessmentType;
  classId: string;
  subjectId: string;
  academicSessionId?: string;
  maximumMarks: number;
  passingMarks?: number;
  date: string | Date;
}

export interface EnterMarksDto {
  marks: {
    studentId: string;
    marksObtained: number;
    comments?: string;
  }[];
}

import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class AssessmentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  private calculateGrade(percentage: number): string {
    if (percentage >= 90) return 'A+';
    if (percentage >= 80) return 'A';
    if (percentage >= 70) return 'B+';
    if (percentage >= 60) return 'B';
    if (percentage >= 50) return 'C';
    if (percentage >= 35) return 'D';
    return 'F';
  }

  async create(schoolId: string, dto: CreateAssessmentDto) {
    let sessionId = dto.academicSessionId;
    if (!sessionId) {
      const activeSession = await this.prisma.academicSession.findFirst({
        where: { schoolId, isCurrent: true },
      });
      if (!activeSession) {
        throw new BadRequestException('No active academic session found');
      }
      sessionId = activeSession.id;
    }

    const maxMarks = Number(dto.maximumMarks);
    const passMarks = dto.passingMarks !== undefined ? Number(dto.passingMarks) : Math.round(maxMarks * 0.35);

    return this.prisma.assessment.create({
      data: {
        schoolId,
        name: dto.name.trim(),
        type: dto.type,
        classId: dto.classId,
        subjectId: dto.subjectId,
        academicSessionId: sessionId,
        maximumMarks: maxMarks,
        passingMarks: passMarks,
        date: new Date(dto.date),
      },
      include: {
        class: true,
        subject: true,
        academicSession: true,
      },
    });
  }

  async findAll(
    schoolId: string,
    filters?: {
      classId?: string;
      subjectId?: string;
      sessionId?: string;
      isPublished?: boolean;
    },
  ) {
    const where: any = { schoolId };
    if (filters?.classId) where.classId = filters.classId;
    if (filters?.subjectId) where.subjectId = filters.subjectId;
    if (filters?.sessionId) where.academicSessionId = filters.sessionId;
    if (filters?.isPublished !== undefined) where.isPublished = filters.isPublished;

    const assessments = await this.prisma.assessment.findMany({
      where,
      orderBy: { date: 'desc' },
      include: {
        class: true,
        subject: true,
        academicSession: true,
        _count: {
          select: { marks: true },
        },
      },
    });

    // Compute student enrollment counts and grading progress
    const enriched = await Promise.all(
      assessments.map(async (a) => {
        const totalStudents = await this.prisma.studentEnrollment.count({
          where: {
            schoolId,
            classId: a.classId,
            academicSessionId: a.academicSessionId,
            status: 'ACTIVE',
          },
        });

        // Compute average score if marks exist
        const marks = await this.prisma.marks.findMany({
          where: { assessmentId: a.id },
          select: { marksObtained: true },
        });

        const totalMarksEntered = marks.length;
        const avgScore =
          totalMarksEntered > 0
            ? Number((marks.reduce((acc, m) => acc + m.marksObtained, 0) / totalMarksEntered).toFixed(1))
            : null;

        return {
          ...a,
          totalStudents,
          gradedCount: totalMarksEntered,
          averageMarks: avgScore,
          averagePercentage: avgScore !== null && a.maximumMarks > 0 ? Number(((avgScore / a.maximumMarks) * 100).toFixed(1)) : null,
          isFullyGraded: totalStudents > 0 && totalMarksEntered >= totalStudents,
        };
      }),
    );

    return enriched;
  }

  async findOne(assessmentId: string, schoolId: string) {
    const assessment = await this.prisma.assessment.findFirst({
      where: { id: assessmentId, schoolId },
      include: {
        class: true,
        subject: true,
        academicSession: true,
        marks: {
          include: {
            student: {
              include: {
                user: { select: { firstName: true, lastName: true } },
              },
            },
          },
        },
      },
    });

    if (!assessment) {
      throw new NotFoundException('Assessment not found');
    }

    // Get all enrolled students for this class & session
    const enrollments = await this.prisma.studentEnrollment.findMany({
      where: {
        schoolId,
        classId: assessment.classId,
        academicSessionId: assessment.academicSessionId,
        status: 'ACTIVE',
      },
      include: {
        student: {
          include: {
            user: { select: { firstName: true, lastName: true, email: true } },
            section: true,
          },
        },
      },
      orderBy: [{ section: { name: 'asc' } }, { rollNumber: 'asc' }],
    });

    const marksMap = new Map(assessment.marks.map((m) => [m.studentId, m]));

    const studentsRoster = enrollments.map((enr) => {
      const markRecord = marksMap.get(enr.studentId);
      const marksObtained = markRecord ? markRecord.marksObtained : null;
      let percentage: number | null = null;
      let grade: string | null = null;
      let passStatus: 'PASS' | 'FAIL' | 'NOT_GRADED' = 'NOT_GRADED';

      if (marksObtained !== null) {
        percentage = Number(((marksObtained / assessment.maximumMarks) * 100).toFixed(1));
        grade = this.calculateGrade(percentage);
        const passMarks = assessment.passingMarks ?? assessment.maximumMarks * 0.35;
        passStatus = marksObtained >= passMarks ? 'PASS' : 'FAIL';
      }

      return {
        studentId: enr.student.id,
        firstName: enr.student.user.firstName,
        lastName: enr.student.user.lastName,
        rollNumber: enr.rollNumber || enr.student.rollNumber,
        admissionNumber: enr.student.admissionNumber,
        sectionName: enr.student.section?.name || 'A',
        marksObtained,
        comments: markRecord?.comments || null,
        percentage,
        grade,
        passStatus,
        updatedAt: markRecord?.updatedAt || null,
      };
    });

    const gradedStudents = studentsRoster.filter((s) => s.marksObtained !== null);
    const passCount = gradedStudents.filter((s) => s.passStatus === 'PASS').length;
    const failCount = gradedStudents.filter((s) => s.passStatus === 'FAIL').length;
    const avgPercentage =
      gradedStudents.length > 0
        ? Number(
            (gradedStudents.reduce((acc, s) => acc + (s.percentage || 0), 0) / gradedStudents.length).toFixed(1),
          )
        : null;

    return {
      ...assessment,
      roster: studentsRoster,
      stats: {
        totalEnrolled: enrollments.length,
        totalGraded: gradedStudents.length,
        passCount,
        failCount,
        passPercentage: gradedStudents.length > 0 ? Number(((passCount / gradedStudents.length) * 100).toFixed(1)) : 0,
        averagePercentage: avgPercentage,
      },
    };
  }

  async enterMarks(assessmentId: string, schoolId: string, dto: EnterMarksDto) {
    const assessment = await this.prisma.assessment.findFirst({
      where: { id: assessmentId, schoolId },
    });
    if (!assessment) {
      throw new NotFoundException('Assessment not found');
    }

    const updates = await this.prisma.$transaction(
      dto.marks.map((m) =>
        this.prisma.marks.upsert({
          where: {
            assessmentId_studentId: {
              assessmentId,
              studentId: m.studentId,
            },
          },
          update: {
            marksObtained: Number(m.marksObtained),
            comments: m.comments?.trim() || null,
          },
          create: {
            assessmentId,
            studentId: m.studentId,
            marksObtained: Number(m.marksObtained),
            comments: m.comments?.trim() || null,
          },
        }),
      ),
    );

    return { success: true, count: updates.length };
  }

  async togglePublish(assessmentId: string, schoolId: string, isPublished: boolean) {
    const assessment = await this.prisma.assessment.findFirst({
      where: { id: assessmentId, schoolId },
      include: { class: true, subject: true },
    });
    if (!assessment) {
      throw new NotFoundException('Assessment not found');
    }

    const updated = await this.prisma.assessment.update({
      where: { id: assessmentId },
      data: {
        isPublished,
        publishedAt: isPublished ? new Date() : null,
      },
    });

    if (isPublished) {
      // Notify enrolled students & their parents
      this.notificationsService
        .resolveStudentsInClass(schoolId, assessment.classId)
        .then(async (students) => {
          if (students.length > 0) {
            // Notify students
            await this.notificationsService.createBatch({
              schoolId,
              userIds: students.map((s) => s.userId),
              type: 'MARKS',
              title: 'Results Published',
              message: `Official results for ${assessment.name} (${assessment.subject.name}) have been published.`,
              referenceType: 'ASSESSMENT',
              referenceId: assessment.id,
            });

            // Notify parents of these students
            const parents = await this.notificationsService.resolveParentsOfStudents(
              students.map((s) => s.studentId),
            );
            if (parents.length > 0) {
              await this.notificationsService.createBatch({
                schoolId,
                userIds: parents.map((p) => p.userId),
                type: 'MARKS',
                title: 'Child Results Published',
                message: `Assessment results for ${assessment.name} have been released.`,
                referenceType: 'ASSESSMENT',
                referenceId: assessment.id,
              });
            }
          }
        })
        .catch(() => {});
    }

    return updated;
  }

  async delete(assessmentId: string, schoolId: string) {
    const assessment = await this.prisma.assessment.findFirst({
      where: { id: assessmentId, schoolId },
    });
    if (!assessment) {
      throw new NotFoundException('Assessment not found');
    }

    await this.prisma.assessment.delete({ where: { id: assessmentId } });
    return { success: true };
  }

  async getStudentReport(studentId: string, schoolId: string) {
    const student = await this.prisma.student.findFirst({
      where: { id: studentId, schoolId },
      include: {
        user: { select: { firstName: true, lastName: true } },
        class: true,
        section: true,
      },
    });
    if (!student) {
      throw new NotFoundException('Student not found');
    }

    // Only get published assessments
    const marksRecords = await this.prisma.marks.findMany({
      where: {
        studentId,
        assessment: {
          schoolId,
          isPublished: true,
        },
      },
      include: {
        assessment: {
          include: {
            subject: true,
            class: true,
            academicSession: true,
          },
        },
      },
      orderBy: {
        assessment: { date: 'desc' },
      },
    });

    const report = marksRecords.map((m) => {
      const a = m.assessment;
      const percentage = Number(((m.marksObtained / a.maximumMarks) * 100).toFixed(1));
      const grade = this.calculateGrade(percentage);
      const passMarks = a.passingMarks ?? a.maximumMarks * 0.35;
      const status = m.marksObtained >= passMarks ? 'PASS' : 'FAIL';

      return {
        id: m.id,
        assessmentId: a.id,
        assessmentName: a.name,
        type: a.type,
        date: a.date,
        subjectName: a.subject.name,
        subjectCode: a.subject.code,
        marksObtained: m.marksObtained,
        maximumMarks: a.maximumMarks,
        passingMarks: passMarks,
        percentage,
        grade,
        status,
        comments: m.comments,
        publishedAt: a.publishedAt,
      };
    });

    const totalMarksObtained = report.reduce((acc, r) => acc + r.marksObtained, 0);
    const totalMaxMarks = report.reduce((acc, r) => acc + r.maximumMarks, 0);
    const overallPercentage =
      totalMaxMarks > 0 ? Number(((totalMarksObtained / totalMaxMarks) * 100).toFixed(1)) : 0;

    return {
      student: {
        id: student.id,
        name: `${student.user.firstName} ${student.user.lastName}`,
        class: student.class.name,
        section: student.section.name,
        rollNumber: student.rollNumber,
        admissionNumber: student.admissionNumber,
      },
      summary: {
        totalExams: report.length,
        overallPercentage,
        overallGrade: this.calculateGrade(overallPercentage),
      },
      results: report,
    };
  }
}
