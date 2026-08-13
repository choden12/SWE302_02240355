import { pool } from '../src/db/db.js';

async function seedPayments() {
    try {
        console.log('📝 Creating payment records...');
        
        const students = [
            '02230123', '02240355', '02230124', '02230125'
        ];
        
        for (const studentId of students) {
            // Check if payment already exists
            const existing = await pool.query(
                'SELECT * FROM payments WHERE student_id = $1',
                [studentId]
            );
            
            if (existing.rows.length > 0) {
                console.log(`⚠️  Payment already exists for ${studentId}, updating...`);
                // Update to verified
                await pool.query(
                    `UPDATE payments 
                     SET status = 'verified', verified_at = NOW() 
                     WHERE student_id = $1`,
                    [studentId]
                );
            } else {
                // Insert new payment
                await pool.query(
                    `INSERT INTO payments (student_id, payment_method, transaction_number, screenshot_path, status, verified_at)
                     VALUES ($1, 'mobile', '123-456789012', '/uploads/payments/test.jpg', 'verified', NOW())`,
                    [studentId]
                );
                console.log(`✅ Payment for ${studentId} created and verified`);
            }
        }
        
        console.log('\n✅ All payments created successfully!');
        
    } catch (error) {
        console.error('❌ Failed to seed payments:', error);
    } finally {
        await pool.end();
    }
}

seedPayments();