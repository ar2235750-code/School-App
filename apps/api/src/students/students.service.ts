import { Injectable, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcryptjs';
import { Role, AccountStatus, Stream, EnrollmentStatus } from '@prisma/client';
import { StudentImportRowDto, BulkImportValidationResult, BulkImportRowError } from '@school/types';

export interface CreateStudentDto {
  schoolId: string;
  email: string;
  password?: string;
  firstName: string;
  lastName: string;
  phone?: string;
  studentIdCode: string;   // e.g. "STU-2026-001"
  admissionNumber: string; // e.g. "ADM-1001"
  rollNumber: string;      // e.g. "1"
  classId: string;
  sectionId: string;
  academicSessionId: string;
  stream?: Stream;
  gender: string;
  dob?: string;
  parentName?: string;
  parentPhone?: string;
  parentEmail?: string;
}

export interface UpdateStudentDto {
  firstName?: string;
  lastName?: string;
  phone?: string;
  rollNumber?: string;
  classId?: string;
  sectionId?: string;
  academicSessionId?: string;
  stream?: Stream;
  gender?: string;
  dob?: string;
}

@Injectable()
export class StudentsService {
  constructor(private readonly prisma: PrismaService) {}

  private generateActivationCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = 'ACT-';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  async create(dto: CreateStudentDto) {
    const existingCode = await this.prisma.student.findUnique({
      where: {
        schoolId_studentIdCode: {
          schoolId: dto.schoolId,
          studentIdCode: dto.studentIdCode.trim(),
        },
      },
    });

    if (existingCode) {
      throw new ConflictException(`Student ID '${dto.studentIdCode}' already exists`);
    }

    const existingAdmission = await this.prisma.student.findUnique({
      where: {
        schoolId_admissionNumber: {
          schoolId: dto.schoolId,
          admissionNumber: dto.admissionNumber.trim(),
        },
      },
    });

    if (existingAdmission) {
      throw new ConflictException(`Admission Number '${dto.admissionNumber}' already exists`);
    }

    const existingRoll = await this.prisma.studentEnrollment.findUnique({
      where: {
        academicSessionId_classId_sectionId_rollNumber: {
          academicSessionId: dto.academicSessionId,
          classId: dto.classId,
          sectionId: dto.sectionId,
          rollNumber: dto.rollNumber.trim(),
        },
      },
    });

    if (existingRoll) {
      throw new ConflictException(`Roll number '${dto.rollNumber}' already exists in this section for the active session`);
    }

    const activationCode = this.generateActivationCode();
    // Default password can be temporary until student activates account
    const initialPassword = dto.password || `Temp@${dto.studentIdCode.replace(/[^a-zA-Z0-9]/g, '')}`;
    const passwordHash = await bcrypt.hash(initialPassword, 10);

    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          schoolId: dto.schoolId,
          email: dto.email.toLowerCase().trim(),
          passwordHash,
          role: Role.STUDENT,
          accountStatus: AccountStatus.PENDING_ACTIVATION,
          activationCode,
          firstName: dto.firstName.trim(),
          lastName: dto.lastName.trim(),
          phone: dto.phone?.trim() || null,
        },
      });

      const student = await tx.student.create({
        data: {
          userId: user.id,
          schoolId: dto.schoolId,
          studentIdCode: dto.studentIdCode.trim(),
          admissionNumber: dto.admissionNumber.trim(),
          rollNumber: dto.rollNumber.trim(),
          classId: dto.classId,
          sectionId: dto.sectionId,
          academicSessionId: dto.academicSessionId,
          gender: dto.gender,
          dob: dto.dob ? new Date(dto.dob) : null,
        },
        include: {
          user: true,
          class: true,
          section: true,
          academicSession: true,
        },
      });

      // Create primary Academic Session Enrollment
      await tx.studentEnrollment.create({
        data: {
          schoolId: dto.schoolId,
          studentId: student.id,
          academicSessionId: dto.academicSessionId,
          classId: dto.classId,
          sectionId: dto.sectionId,
          rollNumber: dto.rollNumber.trim(),
          stream: dto.stream || Stream.GENERAL,
          status: EnrollmentStatus.ACTIVE,
        },
      });

      return {
        ...student,
        activationCode,
      };
    });
  }

  async findAll(schoolId: string, classId?: string, sectionId?: string, academicSessionId?: string) {
    return this.prisma.student.findMany({
      where: {
        schoolId,
        ...(classId ? { classId } : {}),
        ...(sectionId ? { sectionId } : {}),
        ...(academicSessionId ? { academicSessionId } : {}),
      },
      include: {
        user: true,
        class: true,
        section: true,
        academicSession: true,
        enrollments: {
          include: {
            class: true,
            section: true,
            academicSession: true,
          },
          orderBy: { enrolledAt: 'desc' },
        },
        parents: {
          include: {
            parent: {
              include: { user: true },
            },
          },
        },
      },
      orderBy: { rollNumber: 'asc' },
    });
  }

  async findOne(id: string, schoolId: string) {
    const student = await this.prisma.student.findFirst({
      where: { id, schoolId },
      include: {
        user: true,
        class: true,
        section: true,
        academicSession: true,
        enrollments: {
          include: {
            class: true,
            section: true,
            academicSession: true,
          },
          orderBy: { enrolledAt: 'desc' },
        },
        parents: {
          include: {
            parent: {
              include: { user: true },
            },
          },
        },
        attendances: {
          take: 30,
          orderBy: { date: 'desc' },
        },
      },
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    return student;
  }

  async findByUserId(userId: string) {
    const student = await this.prisma.student.findUnique({
      where: { userId },
      include: {
        user: true,
        class: true,
        section: true,
        academicSession: true,
        enrollments: {
          include: {
            class: true,
            section: true,
            academicSession: true,
          },
          orderBy: { enrolledAt: 'desc' },
        },
      },
    });

    if (!student) {
      throw new NotFoundException('Student profile not found');
    }

    return student;
  }

  async update(id: string, schoolId: string, dto: UpdateStudentDto) {
    const student = await this.prisma.student.findFirst({
      where: { id, schoolId },
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    return this.prisma.$transaction(async (tx) => {
      if (dto.firstName || dto.lastName || dto.phone) {
        await tx.user.update({
          where: { id: student.userId },
          data: {
            ...(dto.firstName ? { firstName: dto.firstName.trim() } : {}),
            ...(dto.lastName ? { lastName: dto.lastName.trim() } : {}),
            ...(dto.phone ? { phone: dto.phone.trim() } : {}),
          },
        });
      }

      const updated = await tx.student.update({
        where: { id },
        data: {
          ...(dto.rollNumber ? { rollNumber: dto.rollNumber.trim() } : {}),
          ...(dto.classId ? { classId: dto.classId } : {}),
          ...(dto.sectionId ? { sectionId: dto.sectionId } : {}),
          ...(dto.academicSessionId ? { academicSessionId: dto.academicSessionId } : {}),
          ...(dto.gender ? { gender: dto.gender } : {}),
          ...(dto.dob ? { dob: new Date(dto.dob) } : {}),
        },
        include: {
          user: true,
          class: true,
          section: true,
          academicSession: true,
        },
      });

      // Update current active enrollment if class or roll changed
      if (dto.rollNumber || dto.classId || dto.sectionId || dto.stream) {
        const activeEnrollment = await tx.studentEnrollment.findFirst({
          where: {
            studentId: student.id,
            academicSessionId: dto.academicSessionId || student.academicSessionId,
            status: EnrollmentStatus.ACTIVE,
          },
        });

        if (activeEnrollment) {
          await tx.studentEnrollment.update({
            where: { id: activeEnrollment.id },
            data: {
              ...(dto.rollNumber ? { rollNumber: dto.rollNumber.trim() } : {}),
              ...(dto.classId ? { classId: dto.classId } : {}),
              ...(dto.sectionId ? { sectionId: dto.sectionId } : {}),
              ...(dto.stream ? { stream: dto.stream } : {}),
            },
          });
        }
      }

      return updated;
    });
  }

  // ==========================================
  // BULK IMPORT ENGINE FOR STUDENTS
  // ==========================================

  getImportTemplate(): { headers: string[]; sampleRow: Record<string, string>; csvTemplate: string } {
    const headers = [
      'Admission Number',
      'Student ID',
      'Student Name',
      'Student Email',
      'Student Phone',
      'Gender',
      'DOB (YYYY-MM-DD)',
      'Roll Number',
      'Stream (GENERAL/SCIENCE/COMMERCE/HUMANITIES)',
      'Parent Name',
      'Parent Phone',
      'Parent Email',
    ];

    const sample = {
      'Admission Number': 'ADM-2026-101',
      'Student ID': 'STU-2026-050',
      'Student Name': 'Aarav Sharma',
      'Student Email': 'aarav.sharma@student.abc.school',
      'Student Phone': '9876543210',
      'Gender': 'Male',
      'DOB (YYYY-MM-DD)': '2010-05-15',
      'Roll Number': '15',
      'Stream (GENERAL/SCIENCE/COMMERCE/HUMANITIES)': 'GENERAL',
      'Parent Name': 'Vikram Sharma',
      'Parent Phone': '9876543200',
      'Parent Email': 'vikram.sharma@gmail.com',
    };

    const csvTemplate = `${headers.join(',')}\n${Object.values(sample).join(',')}`;

    return { headers, sampleRow: sample, csvTemplate };
  }

  async validateBulkImport(
    schoolId: string,
    rows: StudentImportRowDto[],
  ): Promise<BulkImportValidationResult> {
    const errors: BulkImportRowError[] = [];
    const previewRows: Array<StudentImportRowDto & { isValid: boolean; rowNumber: number }> = [];

    const seenAdmissionNos = new Set<string>();
    const seenStudentIds = new Set<string>();
    const seenEmails = new Set<string>();
    const seenRollKeys = new Set<string>();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Pre-fetch school references to ensure validity
    const [classes, sections, sessions, existingStudents, existingUsers] = await Promise.all([
      this.prisma.class.findMany({ where: { schoolId }, select: { id: true, name: true } }),
      this.prisma.section.findMany({ select: { id: true, classId: true, name: true } }),
      this.prisma.academicSession.findMany({ where: { schoolId }, select: { id: true, name: true } }),
      this.prisma.student.findMany({
        where: { schoolId },
        select: {
          admissionNumber: true,
          studentIdCode: true,
          classId: true,
          sectionId: true,
          academicSessionId: true,
          rollNumber: true,
        },
      }),
      this.prisma.user.findMany({
        where: { schoolId },
        select: { email: true },
      }),
    ]);

    const validClassIds = new Set(classes.map((c) => c.id));
    const validSessionIds = new Set(sessions.map((s) => s.id));
    const validSectionMap = new Map<string, string>(); // sectionId -> classId
    sections.forEach((sec) => validSectionMap.set(sec.id, sec.classId));

    const dbAdmissionNos = new Set(existingStudents.map((s) => s.admissionNumber.toLowerCase()));
    const dbStudentIds = new Set(existingStudents.map((s) => s.studentIdCode.toLowerCase()));
    const dbEmails = new Set(existingUsers.map((u) => u.email.toLowerCase()));
    const dbRollMap = new Set(
      existingStudents.map(
        (s) => `${s.academicSessionId}_${s.classId}_${s.sectionId}_${s.rollNumber.toLowerCase()}`,
      ),
    );

    let duplicateCount = 0;

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const rowNum = i + 1;
      let rowValid = true;

      const admissionNo = (row.admissionNumber || '').trim();
      const studentIdCode = (row.studentIdCode || '').trim();
      const studentName = (row.studentName || '').trim();
      const email = (row.email || '').trim().toLowerCase();
      const rollNumber = (row.rollNumber || '').trim();
      const classId = (row.classId || '').trim();
      const sectionId = (row.sectionId || '').trim();
      const academicSessionId = (row.academicSessionId || '').trim();

      // Required field checks
      if (!admissionNo) {
        errors.push({ rowNumber: rowNum, field: 'admissionNumber', message: 'Admission number is required' });
        rowValid = false;
      }
      if (!studentIdCode) {
        errors.push({ rowNumber: rowNum, field: 'studentIdCode', message: 'Student ID Code is required' });
        rowValid = false;
      }
      if (!studentName) {
        errors.push({ rowNumber: rowNum, field: 'studentName', message: 'Student Name is required' });
        rowValid = false;
      }
      if (!email) {
        errors.push({ rowNumber: rowNum, field: 'email', message: 'Student Email is required' });
        rowValid = false;
      } else if (!emailRegex.test(email)) {
        errors.push({ rowNumber: rowNum, field: 'email', message: 'Invalid email address format', value: email });
        rowValid = false;
      }
      if (!rollNumber) {
        errors.push({ rowNumber: rowNum, field: 'rollNumber', message: 'Roll number is required' });
        rowValid = false;
      }
      if (!classId || !validClassIds.has(classId)) {
        errors.push({ rowNumber: rowNum, field: 'classId', message: 'Invalid or missing Class ID' });
        rowValid = false;
      }
      if (!sectionId || validSectionMap.get(sectionId) !== classId) {
        errors.push({ rowNumber: rowNum, field: 'sectionId', message: 'Section does not belong to specified Class' });
        rowValid = false;
      }
      if (!academicSessionId || !validSessionIds.has(academicSessionId)) {
        errors.push({ rowNumber: rowNum, field: 'academicSessionId', message: 'Invalid or missing Academic Session' });
        rowValid = false;
      }

      // In-batch duplicate checks
      if (admissionNo) {
        const lowerAdm = admissionNo.toLowerCase();
        if (seenAdmissionNos.has(lowerAdm)) {
          errors.push({ rowNumber: rowNum, field: 'admissionNumber', message: `Duplicate Admission Number '${admissionNo}' in batch` });
          rowValid = false;
          duplicateCount++;
        } else {
          seenAdmissionNos.add(lowerAdm);
        }
      }

      if (studentIdCode) {
        const lowerId = studentIdCode.toLowerCase();
        if (seenStudentIds.has(lowerId)) {
          errors.push({ rowNumber: rowNum, field: 'studentIdCode', message: `Duplicate Student ID '${studentIdCode}' in batch` });
          rowValid = false;
          duplicateCount++;
        } else {
          seenStudentIds.add(lowerId);
        }
      }

      if (email) {
        if (seenEmails.has(email)) {
          errors.push({ rowNumber: rowNum, field: 'email', message: `Duplicate Student Email '${email}' in batch` });
          rowValid = false;
          duplicateCount++;
        } else {
          seenEmails.add(email);
        }
      }

      const rollKey = `${academicSessionId}_${classId}_${sectionId}_${rollNumber.toLowerCase()}`;
      if (rollNumber && classId && sectionId && academicSessionId) {
        if (seenRollKeys.has(rollKey)) {
          errors.push({ rowNumber: rowNum, field: 'rollNumber', message: `Duplicate Roll Number '${rollNumber}' in batch for this section` });
          rowValid = false;
          duplicateCount++;
        } else {
          seenRollKeys.add(rollKey);
        }
      }

      // Database duplicate checks
      if (admissionNo && dbAdmissionNos.has(admissionNo.toLowerCase())) {
        errors.push({ rowNumber: rowNum, field: 'admissionNumber', message: `Admission Number '${admissionNo}' already exists in database` });
        rowValid = false;
        duplicateCount++;
      }

      if (studentIdCode && dbStudentIds.has(studentIdCode.toLowerCase())) {
        errors.push({ rowNumber: rowNum, field: 'studentIdCode', message: `Student ID '${studentIdCode}' already exists in database` });
        rowValid = false;
        duplicateCount++;
      }

      if (email && dbEmails.has(email)) {
        errors.push({ rowNumber: rowNum, field: 'email', message: `Email '${email}' is already registered` });
        rowValid = false;
        duplicateCount++;
      }

      if (rollKey && dbRollMap.has(rollKey)) {
        errors.push({ rowNumber: rowNum, field: 'rollNumber', message: `Roll Number '${rollNumber}' is already occupied in section` });
        rowValid = false;
        duplicateCount++;
      }

      previewRows.push({
        ...row,
        rowNumber: rowNum,
        isValid: rowValid,
      });
    }

    const validCount = previewRows.filter((r) => r.isValid).length;
    const errorCount = rows.length - validCount;

    return {
      totalRows: rows.length,
      validCount,
      errorCount,
      duplicateCount,
      errors,
      previewRows,
    };
  }

  async executeBulkImport(
    schoolId: string,
    rows: StudentImportRowDto[],
  ): Promise<{ importedCount: number; message: string }> {
    const validation = await this.validateBulkImport(schoolId, rows);
    if (validation.errorCount > 0) {
      throw new BadRequestException(
        `Bulk import validation failed with ${validation.errorCount} row error(s). Please review and correct.`,
      );
    }

    await this.prisma.$transaction(async (tx) => {
      for (const row of rows) {
        const parts = row.studentName.trim().split(/\s+/);
        const firstName = parts[0] || 'Student';
        const lastName = parts.slice(1).join(' ') || '.';
        const activationCode = this.generateActivationCode();
        const tempPassword = `Temp@${row.studentIdCode.replace(/[^a-zA-Z0-9]/g, '')}`;
        const passwordHash = await bcrypt.hash(tempPassword, 10);

        const user = await tx.user.create({
          data: {
            schoolId,
            email: row.email.toLowerCase().trim(),
            passwordHash,
            role: Role.STUDENT,
            accountStatus: AccountStatus.PENDING_ACTIVATION,
            activationCode,
            firstName,
            lastName,
            phone: row.phone?.trim() || null,
          },
        });

        const student = await tx.student.create({
          data: {
            userId: user.id,
            schoolId,
            studentIdCode: row.studentIdCode.trim(),
            admissionNumber: row.admissionNumber.trim(),
            rollNumber: row.rollNumber.trim(),
            classId: row.classId,
            sectionId: row.sectionId,
            academicSessionId: row.academicSessionId,
            gender: row.gender || 'Other',
            dob: row.dob ? new Date(row.dob) : null,
          },
        });

        await tx.studentEnrollment.create({
          data: {
            schoolId,
            studentId: student.id,
            academicSessionId: row.academicSessionId,
            classId: row.classId,
            sectionId: row.sectionId,
            rollNumber: row.rollNumber.trim(),
            stream: row.stream || Stream.GENERAL,
            status: EnrollmentStatus.ACTIVE,
          },
        });

        // If parent details provided, link or create parent
        if (row.parentEmail || row.parentPhone) {
          let parentUser = row.parentEmail
            ? await tx.user.findUnique({
                where: {
                  schoolId_email: {
                    schoolId,
                    email: row.parentEmail.toLowerCase().trim(),
                  },
                },
                include: { parentProfile: true },
              })
            : null;

          if (!parentUser) {
            const parentNameParts = (row.parentName || 'Parent Guardian').trim().split(/\s+/);
            const pFirst = parentNameParts[0];
            const pLast = parentNameParts.slice(1).join(' ') || '.';
            const pPasswordHash = await bcrypt.hash('Parent@123', 10);

            parentUser = await tx.user.create({
              data: {
                schoolId,
                email: (row.parentEmail || `parent.${row.studentIdCode.toLowerCase()}@abc.school`).trim().toLowerCase(),
                passwordHash: pPasswordHash,
                role: Role.PARENT,
                firstName: pFirst,
                lastName: pLast,
                phone: row.parentPhone?.trim() || null,
                parentProfile: {
                  create: {
                    schoolId,
                    relationship: 'Guardian',
                  },
                },
              },
              include: { parentProfile: true },
            });
          }

          if (parentUser.parentProfile) {
            await tx.parentStudent.upsert({
              where: {
                parentId_studentId: {
                  parentId: parentUser.parentProfile.id,
                  studentId: student.id,
                },
              },
              create: {
                parentId: parentUser.parentProfile.id,
                studentId: student.id,
                isPrimary: true,
              },
              update: {},
            });
          }
        }
      }
    });

    return {
      importedCount: rows.length,
      message: `Successfully imported ${rows.length} students into active session with enrollment records.`,
    };
  }
}
