import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function seedDemoStudent() {
    try {
        // Check if demo student already exists
        const existingStudent = await prisma.student.findFirst({
            where: {
                mobile: '9876543210',
                name: 'Rahul Kumar'
            }
        });

        if (existingStudent) {
            console.log('✓ Demo student already exists');
            return;
        }

        console.log('Creating demo student with overdue payments...');

        // Create demo student
        const student = await prisma.student.create({
            data: {
                name: 'Rahul Kumar',
                fatherName: 'Suresh Kumar',
                motherName: 'Priya Kumar',
                dob: new Date('2008-05-15'),
                gender: 'Male',
                mobile: '9876543210',
                whatsAppNo: '9876543210',
                parentMobile: '9876543211',
                email: 'rahul.kumar@example.com',
                aadharNo: '123456789012',
                addressPresent: '123 MG Road, Bangalore, Karnataka',
                addressPermanent: '123 MG Road, Bangalore, Karnataka',
                schoolName: 'Government High School',
                shift: 'Morning',
                monthlyFee: 500,
                paymentReminderDay: 5,
                isActive: true
            }
        });

        // Calculate payment dates (3 months ago and 2 months ago)
        const currentDate = new Date();
        const currentMonth = currentDate.getMonth() + 1;
        const currentYear = currentDate.getFullYear();

        let paymentMonth1 = currentMonth - 3;
        let paymentYear1 = currentYear;
        if (paymentMonth1 <= 0) {
            paymentMonth1 += 12;
            paymentYear1 -= 1;
        }

        let paymentMonth2 = currentMonth - 2;
        let paymentYear2 = currentYear;
        if (paymentMonth2 <= 0) {
            paymentMonth2 += 12;
            paymentYear2 -= 1;
        }

        // Add old payments (creating overdue for last month and current month)
        await prisma.payment.createMany({
            data: [
                {
                    studentId: student.id,
                    month: paymentMonth1,
                    year: paymentYear1,
                    amount: 500,
                    method: 'CASH',
                    createdBy: 'admin'
                },
                {
                    studentId: student.id,
                    month: paymentMonth2,
                    year: paymentYear2,
                    amount: 500,
                    method: 'UPI',
                    createdBy: 'admin'
                }
            ]
        });

        // Add some attendance records
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        const twoDaysAgo = new Date(today);
        twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);

        await prisma.attendance.createMany({
            data: [
                {
                    studentId: student.id,
                    date: today,
                    status: 'PRESENT',
                    markedBy: 'admin'
                },
                {
                    studentId: student.id,
                    date: yesterday,
                    status: 'PRESENT',
                    markedBy: 'admin'
                },
                {
                    studentId: student.id,
                    date: twoDaysAgo,
                    status: 'ABSENT',
                    markedBy: 'admin'
                }
            ]
        });

        console.log('✓ Demo student created: Rahul Kumar');
        console.log('  Mobile/WhatsApp: 9876543210');
        console.log('  Monthly Fee: ₹500');
        console.log('  Overdue Months: 2 (Last month + Current month)');
        console.log('  Total Overdue: ₹1000');
    } catch (error) {
        console.error('Error creating demo student:', error);
        // Don't throw - let the app continue
    }
}
