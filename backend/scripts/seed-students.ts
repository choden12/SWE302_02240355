import { pool } from '../src/db/db.js';
import bcrypt from 'bcryptjs';

async function seedStudents() {
    try {
        console.log('📝 Creating test students...');
        
        const students = [
            { studentId: '02230123', password: 'Abcd1234', fullName: 'Test Student' },
            { studentId: '02240355', password: 'Choden12', fullName: 'Choden User' },
            { studentId: '02230124', password: 'Password1', fullName: 'John Doe' },
            { studentId: '02230125', password: 'SecurePass1', fullName: 'Jane Smith' }
        ];
        
        for (const student of students) {
            const passwordHash = await bcrypt.hash(student.password, 10);
            
            await pool.query(
                `INSERT INTO students (student_id, password_hash, full_name)
                 VALUES ($1, $2, $3)
                 ON CONFLICT (student_id) DO UPDATE 
                 SET password_hash = $2, full_name = $3`,
                [student.studentId, passwordHash, student.fullName]
            );
            
            console.log(`✅ Student ${student.studentId} (${student.fullName}) created/updated`);
        }
        
        console.log('\n📋 Test Credentials:');
        console.log('   ┌─────────────────┬──────────────┐');
        console.log('   │ Student ID      │ Password     │');
        console.log('   ├─────────────────┼──────────────┤');
        console.log('   │ 02230123        │ Abcd1234     │');
        console.log('   │ 02240355        │ Choden12     │');
        console.log('   │ 02230124        │ Password1    │');
        console.log('   │ 02230125        │ SecurePass1  │');
        console.log('   └─────────────────┴──────────────┘');
        
    } catch (error) {
        console.error('❌ Failed to seed students:', error);
    } finally {
        await pool.end();
    }
}

seedStudents();