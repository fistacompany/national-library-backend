const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function seedDemoStudent() {
    try {
        console.log('Creating demo student with overdue payments...');

        // Create a demo student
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

        console.log('✓ Demo student created:', student.name);

        // Add some old payments (3 months ago, 2 months ago)
        const currentDate = new Date();
        const currentMonth = currentDate.getMonth() + 1; // 1-12
        const currentYear = currentDate.getFullYear();

        // Calculate months for demo payments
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

        // Add payment for 3 months ago
        await prisma.payment.create({
            data: {
                studentId: student.id,
                month: paymentMonth1,
                year: paymentYear1,
                amount: 500,
                method: 'CASH',
                createdBy: 'admin'
            }
        });

        console.log(`✓ Payment added for month ${paymentMonth1}/${paymentYear1}`);

        // Add payment for 2 months ago
        await prisma.payment.create({
            data: {
                studentId: student.id,
                month: paymentMonth2,
                year: paymentYear2,
                amount: 500,
                method: 'UPI',
                createdBy: 'admin'
            }
        });

        console.log(`✓ Payment added for month ${paymentMonth2}/${paymentYear2}`);

        // Current month and last month are NOT paid - this creates overdue
        console.log('✓ Last month and current month payments are MISSING (overdue)');

        // Add some attendance records
        const today = new Date();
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

        console.log('✓ Attendance records added');

        console.log('\n=== Demo Student Summary ===');
        console.log('Name:', student.name);
        console.log('Mobile/WhatsApp:', student.whatsAppNo);
        console.log('Monthly Fee: ₹', student.monthlyFee);
        console.log('\nPayment Status:');
        console.log(`  ✓ Paid: ${paymentMonth1}/${paymentYear1}`);
        console.log(`  ✓ Paid: ${paymentMonth2}/${paymentYear2}`);
        console.log(`  ✗ OVERDUE: Last month (${currentMonth - 1}/${currentYear})`);
        console.log(`  ✗ OVERDUE: Current month (${currentMonth}/${currentYear})`);
        console.log('\nTotal Overdue: ₹', student.monthlyFee * 2);
        console.log('\n✅ Demo student created successfully!');
        console.log('\nNow you can:');
        console.log('1. Go to Dashboard → Overdue Payments');
        console.log('2. You should see "Rahul Kumar" with 2 months overdue');
        console.log('3. Click to send WhatsApp reminder');
        console.log('4. Check if the pre-filled message is correct');

    } catch (error) {
        console.error('❌ Error creating demo student:', error.message);
    } finally {
        await prisma.$disconnect();
    }
}

seedDemoStudent();
