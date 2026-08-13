import express from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../db/db.js';
import { validateStudentId, validatePassword } from '../utils/validation.js';

const router = express.Router();

router.post('/login', async (req, res) => {
    const { studentId, password } = req.body;
    
    // Validate student ID
    if (!studentId) {
        return res.status(400).json({ message: 'Student ID is mandatory.' });
    }
    
    if (!validateStudentId(studentId)) {
        return res.status(400).json({ 
            message: 'Student ID must contain exactly 8 digits.' 
        });
    }
    
    // Validate password
    if (!password) {
        return res.status(400).json({ message: 'Password is mandatory.' });
    }
    
    if (!validatePassword(password)) {
        return res.status(400).json({ 
            message: 'Password must contain 8-12 characters with uppercase, lowercase and number.' 
        });
    }
    
    try {
        // Check if student exists
        const result = await pool.query(
            'SELECT * FROM students WHERE student_id = $1',
            [studentId]
        );
        
        if (result.rows.length === 0) {
            return res.status(401).json({ 
                message: 'Invalid student ID or password.' 
            });
        }
        
        // Verify password
        const student = result.rows[0];
        const isValid = await bcrypt.compare(password, student.password_hash);
        
        if (!isValid) {
            return res.status(401).json({ 
                message: 'Invalid student ID or password.' 
            });
        }
        
        // Return student info (without password)
        res.json({
            message: 'Login successful',
            student: {
                studentId: student.student_id,
                fullName: student.full_name
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error during login' });
    }
});

export default router;