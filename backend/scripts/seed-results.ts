import { pool } from '../src/db/db.js';

async function seedResults() {
    try {
        console.log('📝 Creating student results...');
        
        const results = [
            { studentId: '02230123', moduleCode: 'SWE302', grade: 'A' },
            { studentId: '02230123', moduleCode: 'WEB303', grade: 'B+' },
            { studentId: '02230123', moduleCode: 'Mat205', grade: 'C' },
            { studentId: '02240355', moduleCode: 'SWE302', grade: 'B' },
            { studentId: '02240355', moduleCode: 'WEB303', grade: 'A-' },
            { studentId: '02230124', moduleCode: 'SWE302', grade: 'B+' },
        ];
        
        for (const result of results) {
            await pool.query(
                `INSERT INTO results (student_id, module_code, grade)
                 VALUES ($1, $2, $3)
                 ON CONFLICT (student_id, module_code) DO UPDATE 
                 SET grade = $3`,
                [result.studentId, result.moduleCode, result.grade]
            );
            console.log(`✅ Result for ${result.studentId} - ${result.moduleCode}: ${result.grade}`);
        }
        
        console.log('\n✅ All results created successfully!');
        
    } catch (error) {
        console.error('❌ Failed to seed results:', error);
    } finally {
        await pool.end();
    }
}

seedResults();