import { PrismaClient, Role, AttendanceStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding for School Platform...');

  // 1. Create School
  const school = await prisma.school.upsert({
    where: { code: 'ABC' },
    update: {},
    create: {
      name: 'ABC Public School',
      code: 'ABC',
      address: '124 Academic Enclave, Knowledge City',
      phone: '+91-9876543210',
      email: 'contact@abc.school',
    },
  });
  console.log(`✓ School created/verified: ${school.name} (${school.code})`);

  // 2. Create Academic Sessions (Historical 2025-26 & Current 2026-27)
  const pastSession = await prisma.academicSession.upsert({
    where: {
      schoolId_name: {
        schoolId: school.id,
        name: '2025-26',
      },
    },
    update: { isCurrent: false },
    create: {
      schoolId: school.id,
      name: '2025-26',
      startDate: new Date('2025-04-01'),
      endDate: new Date('2026-03-31'),
      isCurrent: false,
    },
  });

  const session = await prisma.academicSession.upsert({
    where: {
      schoolId_name: {
        schoolId: school.id,
        name: '2026-27',
      },
    },
    update: { isCurrent: true },
    create: {
      schoolId: school.id,
      name: '2026-27',
      startDate: new Date('2026-04-01'),
      endDate: new Date('2027-03-31'),
      isCurrent: true,
    },
  });
  console.log(`✓ Academic Sessions verified: ${pastSession.name} (Past), ${session.name} (Current)`);

  // 3. Create Admin User
  const defaultPassword = await bcrypt.hash('Admin@123', 10);
  const admin = await prisma.user.upsert({
    where: {
      schoolId_email: {
        schoolId: school.id,
        email: 'admin@abc.school',
      },
    },
    update: {},
    create: {
      schoolId: school.id,
      email: 'admin@abc.school',
      passwordHash: defaultPassword,
      role: Role.ADMIN,
      firstName: 'Vikram',
      lastName: 'Aditya',
      phone: '+91-9876500001',
    },
  });
  console.log(`✓ Admin user created: ${admin.email}`);

  // 4. Create Classes and Sections
  // Class 9 -> 9-A, 9-B
  const class9 = await prisma.class.upsert({
    where: { schoolId_name: { schoolId: school.id, name: 'Class 9' } },
    update: {},
    create: {
      schoolId: school.id,
      name: 'Class 9',
      orderIndex: 9,
      sections: {
        create: [{ name: 'A' }, { name: 'B' }],
      },
    },
    include: { sections: true },
  });

  // Class 10 -> 10-A, 10-B
  const class10 = await prisma.class.upsert({
    where: { schoolId_name: { schoolId: school.id, name: 'Class 10' } },
    update: {},
    create: {
      schoolId: school.id,
      name: 'Class 10',
      orderIndex: 10,
      sections: {
        create: [{ name: 'A' }, { name: 'B' }],
      },
    },
    include: { sections: true },
  });

  const section10A = class10.sections.find((s) => s.name === 'A')!;
  const section10B = class10.sections.find((s) => s.name === 'B')!;
  const section9A = class9.sections.find((s) => s.name === 'A')!;
  const section9B = class9.sections.find((s) => s.name === 'B')!;

  console.log(`✓ Classes & Sections verified: Class 9 (9-A, 9-B), Class 10 (10-A, 10-B)`);

  // 5. Create Subjects
  const subjectsData = [
    { name: 'Mathematics', code: 'MATH10' },
    { name: 'Physics', code: 'PHY10' },
    { name: 'Chemistry', code: 'CHEM10' },
    { name: 'English', code: 'ENG10' },
    { name: 'Computer Science', code: 'CS10' },
  ];

  const subjects: Record<string, any> = {};
  for (const s of subjectsData) {
    subjects[s.code] = await prisma.subject.upsert({
      where: { schoolId_code: { schoolId: school.id, code: s.code } },
      update: {},
      create: {
        schoolId: school.id,
        name: s.name,
        code: s.code,
      },
    });
  }
  console.log(`✓ Subjects verified: Mathematics, Physics, Chemistry, English, Computer Science`);

  // 6. Create Teachers
  const teacherPassword = await bcrypt.hash('Teacher@123', 10);

  // Raj Kumar (Math Teacher + Class Teacher of 10-A)
  const rajUser = await prisma.user.upsert({
    where: { schoolId_email: { schoolId: school.id, email: 'raj.kumar@abc.school' } },
    update: {},
    create: {
      schoolId: school.id,
      email: 'raj.kumar@abc.school',
      passwordHash: teacherPassword,
      role: Role.TEACHER,
      firstName: 'Raj',
      lastName: 'Kumar',
      phone: '+91-9876510001',
    },
  });

  const rajTeacher = await prisma.teacher.upsert({
    where: { schoolId_teacherIdCode: { schoolId: school.id, teacherIdCode: 'T-101' } },
    update: {},
    create: {
      userId: rajUser.id,
      schoolId: school.id,
      teacherIdCode: 'T-101',
      department: 'Mathematics',
      qualification: 'M.Sc. Mathematics, B.Ed.',
      experienceYears: 10,
    },
  });

  // Assign Raj Kumar: Subject Teacher for Mathematics in 9-A, 10-A, 10-B
  for (const sec of [section9A, section10A, section10B]) {
    await prisma.teacherAssignment.upsert({
      where: {
        classId_sectionId_subjectId_teacherId: {
          classId: sec.classId,
          sectionId: sec.id,
          subjectId: subjects['MATH10'].id,
          teacherId: rajTeacher.id,
        },
      },
      update: {},
      create: {
        classId: sec.classId,
        sectionId: sec.id,
        subjectId: subjects['MATH10'].id,
        teacherId: rajTeacher.id,
      },
    });
  }

  // Assign Raj Kumar: Class Teacher of 10-A!
  await prisma.classTeacherAssignment.upsert({
    where: {
      classId_sectionId_academicSessionId: {
        classId: class10.id,
        sectionId: section10A.id,
        academicSessionId: session.id,
      },
    },
    update: { teacherId: rajTeacher.id },
    create: {
      classId: class10.id,
      sectionId: section10A.id,
      academicSessionId: session.id,
      teacherId: rajTeacher.id,
    },
  });

  // Neha Sharma (Physics & Chemistry Teacher)
  const nehaUser = await prisma.user.upsert({
    where: { schoolId_email: { schoolId: school.id, email: 'neha.sharma@abc.school' } },
    update: {},
    create: {
      schoolId: school.id,
      email: 'neha.sharma@abc.school',
      passwordHash: teacherPassword,
      role: Role.TEACHER,
      firstName: 'Neha',
      lastName: 'Sharma',
      phone: '+91-9876510002',
    },
  });

  const nehaTeacher = await prisma.teacher.upsert({
    where: { schoolId_teacherIdCode: { schoolId: school.id, teacherIdCode: 'T-102' } },
    update: {},
    create: {
      userId: nehaUser.id,
      schoolId: school.id,
      teacherIdCode: 'T-102',
      department: 'Science',
      qualification: 'Ph.D. Physics, B.Ed.',
      experienceYears: 8,
    },
  });

  // Amit Singh (Computer Science & English Teacher)
  const amitUser = await prisma.user.upsert({
    where: { schoolId_email: { schoolId: school.id, email: 'amit.singh@abc.school' } },
    update: {},
    create: {
      schoolId: school.id,
      email: 'amit.singh@abc.school',
      passwordHash: teacherPassword,
      role: Role.TEACHER,
      firstName: 'Amit',
      lastName: 'Singh',
      phone: '+91-9876510003',
    },
  });

  const amitTeacher = await prisma.teacher.upsert({
    where: { schoolId_teacherIdCode: { schoolId: school.id, teacherIdCode: 'T-103' } },
    update: {},
    create: {
      userId: amitUser.id,
      schoolId: school.id,
      teacherIdCode: 'T-103',
      department: 'Computer Science',
      qualification: 'M.Tech CSE',
      experienceYears: 6,
    },
  });

  console.log(`✓ Teachers created: Raj Kumar (Math + Class Teacher 10-A), Neha Sharma, Amit Singh`);

  // 7. Create Students & Historical Enrollments
  const studentPassword = await bcrypt.hash('Student@123', 10);

  // Rahul Kumar (Class 10-A in 2026-27; Class 9-A in 2025-26)
  const rahulUser = await prisma.user.upsert({
    where: { schoolId_email: { schoolId: school.id, email: 'rahul.kumar@student.abc.school' } },
    update: { accountStatus: 'ACTIVE' },
    create: {
      schoolId: school.id,
      email: 'rahul.kumar@student.abc.school',
      passwordHash: studentPassword,
      role: Role.STUDENT,
      accountStatus: 'ACTIVE',
      firstName: 'Rahul',
      lastName: 'Kumar',
      phone: '+91-9876520001',
    },
  });

  const rahulStudent = await prisma.student.upsert({
    where: { schoolId_studentIdCode: { schoolId: school.id, studentIdCode: 'STU-2026-001' } },
    update: {},
    create: {
      userId: rahulUser.id,
      schoolId: school.id,
      studentIdCode: 'STU-2026-001',
      admissionNumber: 'ADM-2026-101',
      rollNumber: '1',
      classId: class10.id,
      sectionId: section10A.id,
      academicSessionId: session.id,
      gender: 'Male',
      dob: new Date('2011-05-14'),
    },
  });

  // Historical Enrollment 2025-26: Class 9-A
  await prisma.studentEnrollment.upsert({
    where: {
      studentId_academicSessionId: {
        studentId: rahulStudent.id,
        academicSessionId: pastSession.id,
      },
    },
    update: {},
    create: {
      schoolId: school.id,
      studentId: rahulStudent.id,
      academicSessionId: pastSession.id,
      classId: class9.id,
      sectionId: section9A.id,
      rollNumber: '1',
      stream: 'GENERAL',
      status: 'PROMOTED',
      enrolledAt: new Date('2025-04-05'),
    },
  });

  // Active Enrollment 2026-27: Class 10-A
  await prisma.studentEnrollment.upsert({
    where: {
      studentId_academicSessionId: {
        studentId: rahulStudent.id,
        academicSessionId: session.id,
      },
    },
    update: {},
    create: {
      schoolId: school.id,
      studentId: rahulStudent.id,
      academicSessionId: session.id,
      classId: class10.id,
      sectionId: section10A.id,
      rollNumber: '1',
      stream: 'GENERAL',
      status: 'ACTIVE',
      enrolledAt: new Date('2026-04-02'),
    },
  });

  // Amit Kumar (Class 10-A, Roll 2)
  const amitKUser = await prisma.user.upsert({
    where: { schoolId_email: { schoolId: school.id, email: 'amit.kumar@student.abc.school' } },
    update: { accountStatus: 'ACTIVE' },
    create: {
      schoolId: school.id,
      email: 'amit.kumar@student.abc.school',
      passwordHash: studentPassword,
      role: Role.STUDENT,
      accountStatus: 'ACTIVE',
      firstName: 'Amit',
      lastName: 'Kumar',
      phone: '+91-9876520002',
    },
  });

  const amitKStudent = await prisma.student.upsert({
    where: { schoolId_studentIdCode: { schoolId: school.id, studentIdCode: 'STU-2026-002' } },
    update: {},
    create: {
      userId: amitKUser.id,
      schoolId: school.id,
      studentIdCode: 'STU-2026-002',
      admissionNumber: 'ADM-2026-102',
      rollNumber: '2',
      classId: class10.id,
      sectionId: section10A.id,
      academicSessionId: session.id,
      gender: 'Male',
      dob: new Date('2011-08-20'),
    },
  });

  await prisma.studentEnrollment.upsert({
    where: {
      studentId_academicSessionId: {
        studentId: amitKStudent.id,
        academicSessionId: session.id,
      },
    },
    update: {},
    create: {
      schoolId: school.id,
      studentId: amitKStudent.id,
      academicSessionId: session.id,
      classId: class10.id,
      sectionId: section10A.id,
      rollNumber: '2',
      stream: 'GENERAL',
      status: 'ACTIVE',
      enrolledAt: new Date('2026-04-02'),
    },
  });

  // Rohan Sharma (Class 10-A, Roll 3) - PENDING ACTIVATION with Activation Code!
  const rohanUser = await prisma.user.upsert({
    where: { schoolId_email: { schoolId: school.id, email: 'rohan.sharma@student.abc.school' } },
    update: {},
    create: {
      schoolId: school.id,
      email: 'rohan.sharma@student.abc.school',
      passwordHash: await bcrypt.hash('Temp@ROH123', 10),
      role: Role.STUDENT,
      accountStatus: 'PENDING_ACTIVATION',
      activationCode: 'ACT-ROH123',
      firstName: 'Rohan',
      lastName: 'Sharma',
      phone: '+91-9876520003',
    },
  });

  const rohanStudent = await prisma.student.upsert({
    where: { schoolId_studentIdCode: { schoolId: school.id, studentIdCode: 'STU-2026-003' } },
    update: {},
    create: {
      userId: rohanUser.id,
      schoolId: school.id,
      studentIdCode: 'STU-2026-003',
      admissionNumber: 'ADM-2026-103',
      rollNumber: '3',
      classId: class10.id,
      sectionId: section10A.id,
      academicSessionId: session.id,
      gender: 'Male',
      dob: new Date('2011-03-25'),
    },
  });

  await prisma.studentEnrollment.upsert({
    where: {
      studentId_academicSessionId: {
        studentId: rohanStudent.id,
        academicSessionId: session.id,
      },
    },
    update: {},
    create: {
      schoolId: school.id,
      studentId: rohanStudent.id,
      academicSessionId: session.id,
      classId: class10.id,
      sectionId: section10A.id,
      rollNumber: '3',
      stream: 'GENERAL',
      status: 'ACTIVE',
      enrolledAt: new Date('2026-04-03'),
    },
  });

  // Priya Kumar (Class 9-A, Roll 1 - Rahul's sister!)
  const priyaUser = await prisma.user.upsert({
    where: { schoolId_email: { schoolId: school.id, email: 'priya.kumar@student.abc.school' } },
    update: { accountStatus: 'ACTIVE' },
    create: {
      schoolId: school.id,
      email: 'priya.kumar@student.abc.school',
      passwordHash: studentPassword,
      role: Role.STUDENT,
      accountStatus: 'ACTIVE',
      firstName: 'Priya',
      lastName: 'Kumar',
      phone: '+91-9876520004',
    },
  });

  const priyaStudent = await prisma.student.upsert({
    where: { schoolId_studentIdCode: { schoolId: school.id, studentIdCode: 'STU-2026-004' } },
    update: {},
    create: {
      userId: priyaUser.id,
      schoolId: school.id,
      studentIdCode: 'STU-2026-004',
      admissionNumber: 'ADM-2026-104',
      rollNumber: '1',
      classId: class9.id,
      sectionId: section9A.id,
      academicSessionId: session.id,
      gender: 'Female',
      dob: new Date('2012-11-10'),
    },
  });

  await prisma.studentEnrollment.upsert({
    where: {
      studentId_academicSessionId: {
        studentId: priyaStudent.id,
        academicSessionId: session.id,
      },
    },
    update: {},
    create: {
      schoolId: school.id,
      studentId: priyaStudent.id,
      academicSessionId: session.id,
      classId: class9.id,
      sectionId: section9A.id,
      rollNumber: '1',
      stream: 'GENERAL',
      status: 'ACTIVE',
      enrolledAt: new Date('2026-04-02'),
    },
  });

  console.log(`✓ Students & Enrollments verified:`);
  console.log(`  - Rahul Kumar: 2025-26 Class 9-A (PROMOTED) -> 2026-27 Class 10-A (ACTIVE)`);
  console.log(`  - Amit Kumar: 2026-27 Class 10-A (ACTIVE)`);
  console.log(`  - Rohan Sharma: 2026-27 Class 10-A (PENDING_ACTIVATION with Code ACT-ROH123)`);
  console.log(`  - Priya Kumar: 2026-27 Class 9-A (ACTIVE)`);

  // 8. Create Parent (Sunita Kumar - linked to both Rahul and Priya!)
  const parentPassword = await bcrypt.hash('Parent@123', 10);
  const sunitaUser = await prisma.user.upsert({
    where: { schoolId_email: { schoolId: school.id, email: 'sunita.kumar@gmail.com' } },
    update: {},
    create: {
      schoolId: school.id,
      email: 'sunita.kumar@gmail.com',
      passwordHash: parentPassword,
      role: Role.PARENT,
      firstName: 'Sunita',
      lastName: 'Kumar',
      phone: '+91-9876530001',
    },
  });

  const sunitaParent = await prisma.parent.upsert({
    where: { userId: sunitaUser.id },
    update: {},
    create: {
      userId: sunitaUser.id,
      schoolId: school.id,
      relationship: 'Mother',
    },
  });

  // Link Sunita to Rahul (10-A) and Priya (9-A)
  await prisma.parentStudent.upsert({
    where: { parentId_studentId: { parentId: sunitaParent.id, studentId: rahulStudent.id } },
    update: {},
    create: { parentId: sunitaParent.id, studentId: rahulStudent.id, isPrimary: true },
  });

  await prisma.parentStudent.upsert({
    where: { parentId_studentId: { parentId: sunitaParent.id, studentId: priyaStudent.id } },
    update: {},
    create: { parentId: sunitaParent.id, studentId: priyaStudent.id, isPrimary: false },
  });

  console.log(`✓ Parent created: Sunita Kumar linked to Rahul (10-A) and Priya (9-A)`);

  // 9. Timetable for 10-A
  const periods = [
    { day: 1, start: '09:00', end: '09:50', sub: 'MATH10', teacher: rajTeacher.id, room: 'Room 201' },
    { day: 1, start: '10:00', end: '10:50', sub: 'PHY10', teacher: nehaTeacher.id, room: 'Room 201' },
    { day: 1, start: '11:00', end: '11:50', sub: 'CS10', teacher: amitTeacher.id, room: 'Computer Lab' },
    { day: 2, start: '09:00', end: '09:50', sub: 'MATH10', teacher: rajTeacher.id, room: 'Room 201' },
    { day: 3, start: '09:00', end: '09:50', sub: 'MATH10', teacher: rajTeacher.id, room: 'Room 201' },
  ];

  for (const p of periods) {
    await prisma.timetable.create({
      data: {
        schoolId: school.id,
        classId: class10.id,
        sectionId: section10A.id,
        subjectId: subjects[p.sub].id,
        teacherId: p.teacher,
        dayOfWeek: p.day,
        startTime: p.start,
        endTime: p.end,
        roomNumber: p.room,
      },
    });
  }
  console.log(`✓ Timetable created for Class 10-A`);

  // 10. Initial Attendance for Rahul Kumar
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  await prisma.attendance.upsert({
    where: {
      studentId_academicSessionId_date: {
        studentId: rahulStudent.id,
        academicSessionId: session.id,
        date: today,
      },
    },
    update: { status: AttendanceStatus.PRESENT },
    create: {
      studentId: rahulStudent.id,
      classId: class10.id,
      sectionId: section10A.id,
      academicSessionId: session.id,
      date: today,
      status: AttendanceStatus.PRESENT,
      markedByUserId: rajUser.id,
      markedAsSubstitute: false,
    },
  });
  console.log(`✓ Attendance record created for Rahul Kumar (PRESENT)`);

  // 11. Initial Homework from Raj Kumar
  const due = new Date();
  due.setDate(due.getDate() + 2);
  await prisma.homework.create({
    data: {
      schoolId: school.id,
      classId: class10.id,
      subjectId: subjects['MATH10'].id,
      teacherId: rajTeacher.id,
      academicSessionId: session.id,
      title: 'Quadratic Equations Exercise 4.2',
      description: 'Solve questions 1 to 10 from NCERT Chapter 4 on Quadratic Equations.',
      dueDate: due,
    },
  });
  console.log(`✓ Sample homework created for Mathematics 10-A`);

  // 12. Sample Official Notices & Circulars
  const notice1 = await prisma.notice.create({
    data: {
      schoolId: school.id,
      title: 'Welcome to Academic Session 2026-27 — Orientation & Standard Protocol',
      description: 'We welcome all students, teachers, and parents to the new academic year 2026-27. Please ensure adherence to the school uniform policy, punctuality, and Google Meet live class conduct guidelines.',
      noticeType: 'GENERAL',
      audience: 'EVERYONE',
      isPinned: true,
      status: 'PUBLISHED',
      publishedAt: new Date(),
      createdById: admin.id,
    },
  });

  const notice2 = await prisma.notice.create({
    data: {
      schoolId: school.id,
      title: 'Mid-Term Board Assessment & Examination Schedule (Class 10)',
      description: 'The Mid-Term examinations for Class 10 will commence from the second week of next month. Practical assessments and theory timetable will be shared by respective subject teachers.',
      noticeType: 'EXAM',
      audience: 'SPECIFIC_CLASSES',
      isPinned: false,
      status: 'PUBLISHED',
      publishedAt: new Date(),
      createdById: admin.id,
      classes: {
        create: [{ classId: class10.id }],
      },
    },
  });

  const notice3 = await prisma.notice.create({
    data: {
      schoolId: school.id,
      title: 'National Holiday Notice — School Administrative Offices Closed',
      description: 'Please note that the school campus and administrative helpdesks will remain closed on the upcoming Monday for the National Holiday. Online study portals will remain accessible.',
      noticeType: 'HOLIDAY',
      audience: 'EVERYONE',
      isPinned: false,
      status: 'PUBLISHED',
      publishedAt: new Date(),
      createdById: admin.id,
    },
  });
  console.log(`✓ 3 Sample official notices created`);

  console.log(`\n🎉 Seed completed successfully!`);
  console.log(`--------------------------------------------------------`);
  console.log(`Test Credentials:`);
  console.log(`School Code: ABC`);
  console.log(`Admin:   admin@abc.school / Admin@123`);
  console.log(`Teacher: raj.kumar@abc.school / Teacher@123 (Class Teacher 10-A)`);
  console.log(`Student: rahul.kumar@student.abc.school / Student@123 (Rahul, 10-A)`);
  console.log(`Parent:  sunita.kumar@gmail.com / Parent@123 (Mother of Rahul & Priya)`);
  console.log(`--------------------------------------------------------\n`);
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
