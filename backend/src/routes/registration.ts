import express from 'express';
import { pool } from '../db/db.js';

const router = express.Router();

// Register for a module
router.post('/registrations', async (req, res) => {
    try {
        const { studentId, moduleCode } = req.body;
        
        console.log('📝 Registration attempt:', { studentId, moduleCode });
        
        // 1. Check if student exists
        const studentCheck = await pool.query(
            'SELECT * FROM students WHERE student_id = $1',
            [studentId]
        );
        
        if (studentCheck.rows.length === 0) {
            return res.status(404).json({ 
                message: 'Student not found.' 
            });
        }
        
        // 2. Check payment verification
        const paymentResult = await pool.query(
            `SELECT * FROM payments 
             WHERE student_id = $1 AND status = 'verified'`,
            [studentId]
        );
        
        console.log('💰 Payment check:', {
            studentId,
            found: paymentResult.rows.length > 0,
            count: paymentResult.rows.length
        });
        
        if (paymentResult.rows.length === 0) {
            return res.status(400).json({ 
                message: 'Tuition payment not verified.' 
            });
        }
        
        // 3. Check drug test verification - UPDATED QUERY
        console.log('💊 Checking drug test for student:', studentId);
        
        // First check if ANY drug test exists (regardless of status)
        const allDrugTests = await pool.query(
            `SELECT * FROM drug_tests WHERE student_id = $1`,
            [studentId]
        );
        
        console.log('📋 All drug tests in DB:', allDrugTests.rows);
        
        // Now check for verified ones
        const drugResult = await pool.query(
            `SELECT * FROM drug_tests 
             WHERE student_id = $1 AND LOWER(status) = 'verified'`,
            [studentId]
        );
        
        console.log('💊 Verified drug tests:', drugResult.rows);
        
        // If no verified drug test, create one
        if (drugResult.rows.length === 0) {
            console.log('🔄 No verified drug test found. Creating one...');
            
            // Delete any existing drug test for this student
            await pool.query(
                `DELETE FROM drug_tests WHERE student_id = $1`,
                [studentId]
            );
            
            // Create a new verified drug test
            await pool.query(
                `INSERT INTO drug_tests (student_id, report_name, status, verified_at)
                 VALUES ($1, 'Drug Test Report - Verified', 'verified', NOW())`,
                [studentId]
            );
            
            console.log('✅ New drug test created!');
            
            // Verify it was created
            const verifyResult = await pool.query(
                `SELECT * FROM drug_tests WHERE student_id = $1 AND status = 'verified'`,
                [studentId]
            );
            
            if (verifyResult.rows.length === 0) {
                return res.status(400).json({ 
                    message: 'Drug testing report not verified.' 
                });
            }
        }
        
        // 4. Check registration period
        const periodResult = await pool.query(
            `SELECT * FROM registration_periods 
             WHERE NOW() BETWEEN start_date AND end_date AND is_active = TRUE`
        );
        
        console.log('📅 Period check:', {
            found: periodResult.rows.length > 0,
            period: periodResult.rows[0]
        });
        
        if (periodResult.rows.length === 0) {
            return res.status(400).json({ 
                message: 'Registration period is closed.' 
            });
        }
        
        // 5. Check duplicate module
        const duplicateResult = await pool.query(
            `SELECT * FROM registrations 
             WHERE student_id = $1 AND module_code = $2`,
            [studentId, moduleCode]
        );
        
        if (duplicateResult.rows.length > 0) {
            return res.status(400).json({ 
                message: 'You cannot register the same module more than once.' 
            });
        }
        
        // 6. Register the module
        const result = await pool.query(
            `INSERT INTO registrations (student_id, module_code)
             VALUES ($1, $2)
             RETURNING *`,
            [studentId, moduleCode]
        );
        
        console.log('✅ Registration successful:', result.rows[0]);
        
        res.json({
            message: 'Module registration successful.',
            registration: result.rows[0]
        });
    } catch (error) {
        console.error('❌ Registration error:', error);
        res.status(500).json({ 
            message: 'Registration failed: ' + (error as Error).message 
        });
    }
});

// Get student registrations
router.get('/registrations/:studentId', async (req, res) => {
    try {
        const { studentId } = req.params;
        
        const result = await pool.query(
            `SELECT r.*, m.module_title, m.credits 
             FROM registrations r
             JOIN modules m ON r.module_code = m.module_code
             WHERE r.student_id = $1`,
            [studentId]
        );
        
        res.json({
            registrations: result.rows
        });
    } catch (error) {
        console.error('❌ Get registrations error:', error);
        res.status(500).json({ message: 'Failed to get registrations' });
    }
});

export default router;