import { pool } from '../src/db/db.js';

async function seedDrugTests() {
    try {
        console.log('📝 Creating drug test records...');
        
        // Add drug tests for all students
        const students = [
            { studentId: '02230123', name: 'Test Student' },
            { studentId: '02240355', name: 'Choden User' },
            { studentId: '02230124', name: 'John Doe' },
            { studentId: '02230125', name: 'Jane Smith' }
        ];
        
        for (const student of students) {
            // Check if drug test already exists
            const existing = await pool.query(
                'SELECT * FROM drug_tests WHERE student_id = $1',
                [student.studentId]
            );
            
            if (existing.rows.length > 0) {
                console.log(`⚠️  Drug test already exists for ${student.studentId}, updating...`);
                // Update to verified
                await pool.query(
                    `UPDATE drug_tests 
                     SET status = 'verified', verified_at = NOW() 
                     WHERE student_id = $1`,
                    [student.studentId]
                );
            } else {
                // Insert new drug test
                await pool.query(
                    `INSERT INTO drug_tests (student_id, report_name, status, verified_at)
                     VALUES ($1, $2, 'verified', NOW())`,
                    [student.studentId, `Drug Test Report - ${student.name}`]
                );
                console.log(`✅ Drug test for ${student.studentId} (${student.name}) created and verified`);
            }
        }
        
        // Verify drug tests were created
        const result = await pool.query('SELECT * FROM drug_tests');
        console.log('\n📋 Drug Tests in database:');
        result.rows.forEach(row => {
            console.log(`   ${row.student_id}: ${row.status} (${row.report_name})`);
        });
        
        console.log('\n✅ All drug tests created successfully!');
        
    } catch (error) {
        console.error('❌ Failed to seed drug tests:', error);
    } finally {
        await pool.end();
    }
}

seedDrugTests();