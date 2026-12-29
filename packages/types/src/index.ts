export enum Role {
  ADMIN = 'ADMIN',
  TEACHER = 'TEACHER',
  STUDENT = 'STUDENT',
  PARENT = 'PARENT'
}

export enum AccountStatus {
  PENDING_ACTIVATION = 'PENDING_ACTIVATION',
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED',
  DEACTIVATED = 'DEACTIVATED'
}

export enum Stream {
  GENERAL = 'GENERAL',
  SCIENCE = 'SCIENCE',
  COMMERCE = 'COMMERCE',
  HUMANITIES = 'HUMANITIES'
}

export enum EnrollmentStatus {
  ACTIVE = 'ACTIVE',
  PROMOTED = 'PROMOTED',
  COMPLETED = 'COMPLETED',
  TRANSFERRED = 'TRANSFERRED',
  DROPPED = 'DROPPED'
}

export enum TeacherResponsibility {
  SUBJECT_TEACHER = 'SUBJECT_TEACHER',
  CLASS_TEACHER = 'CLASS_TEACHER'
}

export enum AttendanceStatus {
  PRESENT = 'PRESENT',
  ABSENT = 'ABSENT',
  APPROVED_LEAVE = 'APPROVED_LEAVE',
  HOLIDAY = 'HOLIDAY',
  WEEKEND = 'WEEKEND'
}

export enum LiveClassStatus {
  SCHEDULED = 'SCHEDULED',
  LIVE = 'LIVE',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export enum AssessmentType {
  QUIZ = 'QUIZ',
  CLASS_TEST = 'CLASS_TEST',
  ASSIGNMENT = 'ASSIGNMENT',
  UNIT_TEST = 'UNIT_TEST',
  MID_TERM = 'MID_TERM',
  FINAL_EXAM = 'FINAL_EXAM',
  PRACTICAL = 'PRACTICAL'
}

export enum LeaveStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export enum NoticeType {
  GENERAL = 'GENERAL',
  ACADEMIC = 'ACADEMIC',
  EXAM = 'EXAM',
  EVENT = 'EVENT',
  HOLIDAY = 'HOLIDAY',
  EMERGENCY = 'EMERGENCY'
}

export enum NoticeAudience {
  EVERYONE = 'EVERYONE',
  TEACHERS = 'TEACHERS',
  STUDENTS = 'STUDENTS',
  PARENTS = 'PARENTS',
  SPECIFIC_CLASSES = 'SPECIFIC_CLASSES',
  SPECIFIC_SECTIONS = 'SPECIFIC_SECTIONS'
}

export enum NoticeStatus {
  DRAFT = 'DRAFT',
  SCHEDULED = 'SCHEDULED',
  PUBLISHED = 'PUBLISHED',
  EXPIRED = 'EXPIRED',
  ARCHIVED = 'ARCHIVED'
}

export enum NotificationType {
  ATTENDANCE = 'ATTENDANCE',
  HOMEWORK = 'HOMEWORK',
  ASSIGNMENT = 'ASSIGNMENT',
  MARKS = 'MARKS',
  LIVE_CLASS = 'LIVE_CLASS',
  SCHOOL_ANNOUNCEMENT = 'SCHOOL_ANNOUNCEMENT',
  CLASS_UPDATE = 'CLASS_UPDATE',
  SCHEDULE_CHANGE = 'SCHEDULE_CHANGE',
  SCHOOL_CLOSURE = 'SCHOOL_CLOSURE',
  LEAVE_REQUEST = 'LEAVE_REQUEST',
  SYSTEM = 'SYSTEM'
}

export enum ParentCommunicationReason {
  ATTENDANCE_CONCERN = 'Attendance Concern',
  ACADEMIC_CONCERN = 'Academic Concern',
  HOMEWORK_QUESTION = 'Homework Question',
  GENERAL_QUERY = 'General Query'
}

export interface UserSummary {
  id: string;
  schoolId: string;
  email: string;
  role: Role;
  firstName: string;
  lastName: string;
  phone?: string;
  avatarUrl?: string;
  isActive: boolean;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: UserSummary;
  tokens: AuthTokens;
  profile?: TeacherProfileSummary | StudentProfileSummary | ParentProfileSummary | null;
}

export interface TeacherProfileSummary {
  id: string;
  userId: string;
  schoolId: string;
  teacherIdCode: string;
  department?: string;
  qualification?: string;
  experienceYears?: number;
  isClassTeacher: boolean;
  assignedClasses: {
    classId: string;
    className: string;
    sectionName: string;
    subjectName?: string;
  }[];
}

export interface StudentProfileSummary {
  id: string;
  userId: string;
  schoolId: string;
  studentIdCode: string;
  admissionNumber: string;
  rollNumber: string;
  classId: string;
  className: string;
  sectionId: string;
  sectionName: string;
  academicSessionId: string;
  gender: string;
  dob?: string;
}

export interface ParentProfileSummary {
  id: string;
  userId: string;
  schoolId: string;
  alternatePhone?: string;
  relationship: string;
  children: {
    studentId: string;
    studentName: string;
    studentIdCode: string;
    className: string;
    sectionName: string;
    rollNumber: string;
  }[];
}

export interface TimetableEntryDto {
  id: string;
  dayOfWeek: number; // 1 = Monday ... 6 = Saturday
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
  roomNumber?: string;
  subjectName: string;
  subjectCode: string;
  teacherName: string;
  className: string;
  sectionName: string;
  classId: string;
  subjectId: string;
  teacherId: string;
}

export interface AttendanceRecordDto {
  id: string;
  studentId: string;
  studentName: string;
  rollNumber: string;
  classId: string;
  sessionId: string;
  date: string;
  status: AttendanceStatus;
  markedByUserId: string;
  markedAsSubstitute: boolean;
}

export interface HomeworkDto {
  id: string;
  schoolId: string;
  classId: string;
  className: string;
  sectionName: string;
  subjectId: string;
  subjectName: string;
  teacherId: string;
  teacherName: string;
  title: string;
  description: string;
  dueDate: string;
  attachmentUrl?: string;
  createdAt: string;
  submissionCount?: number;
}

export interface LiveClassDto {
  id: string;
  schoolId: string;
  classId: string;
  className: string;
  sectionName: string;
  subjectId: string;
  subjectName: string;
  teacherId: string;
  teacherName: string;
  topic: string;
  description?: string;
  scheduledDate: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  status: LiveClassStatus;
  meetUrl: string;
  googleEventId?: string;
}

export interface StudentEnrollmentDto {
  id: string;
  schoolId: string;
  studentId: string;
  academicSessionId: string;
  academicSessionName: string;
  classId: string;
  className: string;
  sectionId: string;
  sectionName: string;
  rollNumber: string;
  stream: Stream;
  status: EnrollmentStatus;
  enrolledAt: string;
}

export interface StudentImportRowDto {
  admissionNumber: string;
  studentIdCode: string;
  studentName: string;
  email: string;
  phone?: string;
  gender: string;
  dob?: string;
  rollNumber: string;
  academicSessionId: string;
  classId: string;
  sectionId: string;
  stream?: Stream;
  parentName?: string;
  parentPhone?: string;
  parentEmail?: string;
}

export interface BulkImportRowError {
  rowNumber: number;
  field: string;
  message: string;
  value?: any;
}

export interface BulkImportValidationResult {
  totalRows: number;
  validCount: number;
  errorCount: number;
  duplicateCount: number;
  errors: BulkImportRowError[];
  previewRows: Array<StudentImportRowDto & { isValid: boolean; rowNumber: number }>;
}

export interface NoticeDto {
  id: string;
  schoolId: string;
  title: string;
  description: string;
  noticeType: NoticeType;
  audience: NoticeAudience;
  publishedAt: string;
  expiresAt?: string;
  isPinned: boolean;
  status: NoticeStatus;
  attachmentUrl?: string;
  createdById?: string;
  createdByName?: string;
  createdAt: string;
  classes?: Array<{ id: string; name: string }>;
  sections?: Array<{ id: string; name: string; className: string }>;
}

export interface CreateNoticeDto {
  title: string;
  description: string;
  noticeType?: NoticeType;
  audience?: NoticeAudience;
  publishedAt?: string;
  expiresAt?: string;
  isPinned?: boolean;
  status?: NoticeStatus;
  attachmentUrl?: string;
  classIds?: string[];
  sectionIds?: string[];
}
