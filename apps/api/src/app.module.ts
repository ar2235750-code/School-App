import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { SchoolsModule } from './schools/schools.module';
import { AcademicSessionsModule } from './academic-sessions/academic-sessions.module';
import { UsersModule } from './users/users.module';
import { TeachersModule } from './teachers/teachers.module';
import { StudentsModule } from './students/students.module';
import { ParentsModule } from './parents/parents.module';
import { ClassesModule } from './classes/classes.module';
import { SubjectsModule } from './subjects/subjects.module';
import { TeacherAssignmentsModule } from './teacher-assignments/teacher-assignments.module';
import { TimetableModule } from './timetable/timetable.module';
import { AttendanceModule } from './attendance/attendance.module';
import { NoticesModule } from './notices/notices.module';
import { AssessmentsModule } from './assessments/assessments.module';
import { AcademicsModule } from './academics/academics.module';
import { LiveClassesModule } from './live-classes/live-classes.module';
import { LeaveRequestsModule } from './leave-requests/leave-requests.module';
import { NotificationsModule } from './notifications/notifications.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    SchoolsModule,
    AcademicSessionsModule,
    UsersModule,
    TeachersModule,
    StudentsModule,
    ParentsModule,
    ClassesModule,
    SubjectsModule,
    TeacherAssignmentsModule,
    TimetableModule,
    AttendanceModule,
    NoticesModule,
    AssessmentsModule,
    AcademicsModule,
    LiveClassesModule,
    LeaveRequestsModule,
    NotificationsModule,
  ],
})
export class AppModule {}
