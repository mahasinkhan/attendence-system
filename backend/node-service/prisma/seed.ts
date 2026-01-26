import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Clear existing data
  console.log('🗑️  Clearing existing data...');
  await prisma.attendance.deleteMany();
  await prisma.salary.deleteMany();
  await prisma.employee.deleteMany();
  await prisma.admin.deleteMany();
  await prisma.geoFence.deleteMany();
  await prisma.systemConfig.deleteMany();

  // Create Admin
  console.log('👤 Creating admin...');
  const hashedAdminPassword = await bcrypt.hash('admin123', 10);
  
  const admin = await prisma.admin.create({
    data: {
      username: 'admin',
      email: 'admin@company.com',
      password: hashedAdminPassword,
      fullName: 'System Administrator',
      role: 'ADMIN',
      isActive: true,
    },
  });
  console.log('✅ Admin created:', admin.email);

  // Create Sample Employees
  console.log('👥 Creating sample employees...');
  const hashedEmployeePassword = await bcrypt.hash('employee123', 10);

  const employeeData = [
    {
      employeeId: 'EMP001',
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@company.com',
      phone: '9876543210',
      dateOfBirth: new Date('1990-05-15'),
      dateOfJoining: new Date('2023-01-10'),
      department: 'Engineering',
      designation: 'Senior Developer',
      perDaySalary: 1000,
      perHourSalary: 125,
    },
    {
      employeeId: 'EMP002',
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane.smith@company.com',
      phone: '9876543211',
      dateOfBirth: new Date('1992-08-22'),
      dateOfJoining: new Date('2023-02-15'),
      department: 'Engineering',
      designation: 'Full Stack Developer',
      perDaySalary: 900,
      perHourSalary: 112.5,
    },
    {
      employeeId: 'EMP003',
      firstName: 'Mike',
      lastName: 'Johnson',
      email: 'mike.johnson@company.com',
      phone: '9876543212',
      dateOfBirth: new Date('1988-11-30'),
      dateOfJoining: new Date('2022-09-01'),
      department: 'Marketing',
      designation: 'Marketing Manager',
      perDaySalary: 1200,
      perHourSalary: 150,
    },
    {
      employeeId: 'EMP004',
      firstName: 'Sarah',
      lastName: 'Williams',
      email: 'sarah.williams@company.com',
      phone: '9876543213',
      dateOfBirth: new Date('1995-03-18'),
      dateOfJoining: new Date('2023-06-01'),
      department: 'Design',
      designation: 'UI/UX Designer',
      perDaySalary: 850,
      perHourSalary: 106.25,
    },
    {
      employeeId: 'EMP005',
      firstName: 'Robert',
      lastName: 'Brown',
      email: 'robert.brown@company.com',
      phone: '9876543214',
      dateOfBirth: new Date('1987-07-25'),
      dateOfJoining: new Date('2022-03-15'),
      department: 'Sales',
      designation: 'Sales Executive',
      perDaySalary: 800,
      perHourSalary: 100,
    },
  ];

  const employees = [];
  for (const empData of employeeData) {
    const employee = await prisma.employee.create({
      data: {
        ...empData,
        password: hashedEmployeePassword,
        role: 'EMPLOYEE',
        isActive: true,
        isVerified: true,
      },
    });
    employees.push(employee);
    console.log(`✅ Employee created: ${employee.email}`);
  }

  // Create Geo-Fence Configuration
  console.log('📍 Creating geo-fence configuration...');
  const geoFence = await prisma.geoFence.create({
    data: {
      locationName: 'Head Office',
      latitude: 28.6139,
      longitude: 77.2090,
      radiusMeters: 500,
      isActive: true,
    },
  });
  console.log('✅ Geo-fence created:', geoFence.locationName);

  // Create System Configurations
  console.log('⚙️  Creating system configurations...');
  const configs = [
    {
      key: 'DEFAULT_WORKING_HOURS',
      value: '9',
      description: 'Default working hours per day',
    },
    {
      key: 'HALF_DAY_HOURS',
      value: '4.5',
      description: 'Minimum hours for half day',
    },
    {
      key: 'DEFAULT_PER_DAY_SALARY',
      value: '500',
      description: 'Default per day salary',
    },
    {
      key: 'COMPANY_NAME',
      value: 'Tech Solutions Inc.',
      description: 'Company name',
    },
    {
      key: 'OFFICE_LOCATION',
      value: '28.6139,77.2090',
      description: 'Default office location (latitude,longitude)',
    },
    {
      key: 'GEO_FENCE_RADIUS',
      value: '500',
      description: 'Geo-fence radius in meters',
    },
  ];

  for (const config of configs) {
    await prisma.systemConfig.create({ data: config });
    console.log(`✅ Config created: ${config.key}`);
  }

  // Create Sample Attendance Records (Last 10 working days)
  console.log('📊 Creating sample attendance records...');
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < 10; i++) {
    const attendanceDate = new Date(today);
    attendanceDate.setDate(attendanceDate.getDate() - i);

    // Skip weekends
    if (attendanceDate.getDay() === 0 || attendanceDate.getDay() === 6) {
      continue;
    }

    for (const employee of employees) {
      const loginTime = new Date(attendanceDate);
      loginTime.setHours(9 + Math.floor(Math.random() * 1), Math.floor(Math.random() * 60), 0);

      const logoutTime = new Date(loginTime);
      logoutTime.setHours(loginTime.getHours() + 8 + Math.floor(Math.random() * 1), Math.floor(Math.random() * 60), 0);

      const workingHours = (logoutTime.getTime() - loginTime.getTime()) / (1000 * 60 * 60);
      
      let status = 'PRESENT';
      if (workingHours < 4.5) {
        status = 'HALF_DAY';
      } else if (workingHours < 1) {
        status = 'ABSENT';
      }

      await prisma.attendance.create({
        data: {
          employeeId: employee.id,
          attendanceDate,
          loginTime,
          logoutTime,
          workingHours: Math.round(workingHours * 100) / 100,
          status,
          loginLatitude: 28.6139,
          loginLongitude: 77.2090,
          logoutLatitude: 28.6139,
          logoutLongitude: 77.2090,
          faceVerified: true,
          faceVerificationTime: loginTime,
        },
      });
    }
  }
  console.log('✅ Attendance records created');

  // Create Sample Salary Records (Current Month)
  console.log('💰 Creating sample salary records...');
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth() + 1;
  const currentYear = currentDate.getFullYear();

  for (const employee of employees) {
    // Get attendance stats for current month
    const attendanceRecords = await prisma.attendance.findMany({
      where: {
        employeeId: employee.id,
        attendanceDate: {
          gte: new Date(currentYear, currentMonth - 1, 1),
          lt: new Date(currentYear, currentMonth, 1),
        },
      },
    });

    const presentDays = attendanceRecords.filter((a) => a.status === 'PRESENT').length;
    const halfDays = attendanceRecords.filter((a) => a.status === 'HALF_DAY').length;
    const absentDays = attendanceRecords.filter((a) => a.status === 'ABSENT').length;
    const totalWorkingHours = attendanceRecords.reduce((sum, a) => sum + a.workingHours, 0);

    const basicSalary = (employee.perDaySalary || 0) * 22;
    const salaryForPresentDays = (employee.perDaySalary || 0) * presentDays;
    const salaryForHalfDays = ((employee.perDaySalary || 0) / 2) * halfDays;
    const netSalary = salaryForPresentDays + salaryForHalfDays;

    await prisma.salary.create({
      data: {
        employeeId: employee.id,
        month: currentMonth,
        year: currentYear,
        totalWorkingDays: 22,
        presentDays,
        absentDays,
        halfDays,
        totalWorkingHours: Math.round(totalWorkingHours * 100) / 100,
        basicSalary,
        bonuses: 0,
        deductions: 0,
        netSalary: Math.round(netSalary * 100) / 100,
        isPaid: false,
      },
    });
    console.log(`✅ Salary record created for: ${employee.email}`);
  }

  console.log('\n✨ Database seeding completed successfully!\n');
  console.log('📝 Login Credentials:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('\nAdmin Login:');
  console.log('  Email: admin@company.com');
  console.log('  Username: admin');
  console.log('  Password: admin123');
  console.log('\nEmployee Login (Sample):');
  console.log('  Employee ID: EMP001');
  console.log('  Password: employee123');
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('\n🌍 Office Location (Geo-Fencing):');
  console.log('  Latitude: 28.6139');
  console.log('  Longitude: 77.2090');
  console.log('  Radius: 500 meters');
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });