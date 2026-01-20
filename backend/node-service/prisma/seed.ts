import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Clear existing data
  console.log('🗑️  Clearing existing data...');
  await prisma.salary.deleteMany();
  await prisma.employee.deleteMany();
  await prisma.admin.deleteMany();
  await prisma.geoFence.deleteMany();
  await prisma.systemConfig.deleteMany();

  // Create Super Admin
  console.log('👤 Creating super admin...');
  const hashedAdminPassword = await bcrypt.hash('admin123', 10);
  
  const superAdmin = await prisma.admin.create({
    data: {
      username: 'superadmin',
      email: 'admin@company.com',
      password: hashedAdminPassword,
      fullName: 'Super Administrator',
      role: 'SUPER_ADMIN',
      isActive: true,
    },
  });
  console.log('✅ Super admin created:', superAdmin.email);

  // Create Regular Admin
  const regularAdmin = await prisma.admin.create({
    data: {
      username: 'admin',
      email: 'hr@company.com',
      password: hashedAdminPassword,
      fullName: 'HR Manager',
      role: 'ADMIN',
      isActive: true,
    },
  });
  console.log('✅ Admin created:', regularAdmin.email);

  // Create Sample Employees
  console.log('👥 Creating sample employees...');
  const hashedEmployeePassword = await bcrypt.hash('employee123', 10);

  const employees = [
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

  for (const employeeData of employees) {
    const employee = await prisma.employee.create({
      data: {
        ...employeeData,
        password: hashedEmployeePassword,
        role: 'EMPLOYEE',
        isActive: true,
        isVerified: false,
      },
    });
    console.log(`✅ Employee created: ${employee.email}`);
  }

  // Create Geo-Fence Configuration
  console.log('📍 Creating geo-fence configuration...');
  const geoFence = await prisma.geoFence.create({
    data: {
      locationName: 'Head Office',
      latitude: 28.6139,
      longitude: 77.2090,
      radiusMeters: 200,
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
  ];

  for (const config of configs) {
    await prisma.systemConfig.create({ data: config });
    console.log(`✅ Config created: ${config.key}`);
  }

  console.log('\n✨ Database seeding completed successfully!\n');
  console.log('📝 Login Credentials:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('Super Admin:');
  console.log('  Email: admin@company.com');
  console.log('  Password: admin123');
  console.log('\nAdmin:');
  console.log('  Email: hr@company.com');
  console.log('  Password: admin123');
  console.log('\nEmployee (Sample):');
  console.log('  Employee ID: EMP001');
  console.log('  Password: employee123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });