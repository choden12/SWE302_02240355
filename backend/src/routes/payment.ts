import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { pool } from '../db/db.js';
import { validateTransactionNumber } from '../utils/validation.js';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, '../../uploads/payments');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer for file upload
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, `${uniqueSuffix}-${file.originalname}`);
    }
});

const upload = multer({
    storage,
    fileFilter: (req, file, cb) => {
        const allowedTypes = ['image/jpeg', 'image/png'];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Only JPG, JPEG, and PNG files are allowed'));
        }
    }
});

router.post('/payments', upload.single('screenshot'), async (req, res) => {
    try {
        const { studentId, paymentMethod, transactionNumber } = req.body;
        const file = req.file;
        
        console.log('📝 Payment submission:', { studentId, paymentMethod, transactionNumber });
        
        // Validate payment method (R5)
        if (paymentMethod !== 'mobile') {
            return res.status(400).json({ 
                message: 'Payment must be made using Mobile Banking.' 
            });
        }
        
        // Validate screenshot (R6)
        if (!file) {
            return res.status(400).json({ 
                message: 'Please upload a JPG, JPEG or PNG screenshot.' 
            });
        }
        
        // Validate transaction number (R7)
        if (!validateTransactionNumber(transactionNumber)) {
            return res.status(400).json({ 
                message: 'Transaction number must follow 123-123456789 format.' 
            });
        }
        
        // Check if student exists
        const studentCheck = await pool.query(
            'SELECT student_id FROM students WHERE student_id = $1',
            [studentId]
        );
        
        if (studentCheck.rows.length === 0) {
            return res.status(404).json({ 
                message: 'Student not found.' 
            });
        }
        
        // Save payment record with 'verified' status for testing
        const result = await pool.query(
            `INSERT INTO payments 
             (student_id, payment_method, transaction_number, screenshot_path, status, verified_at)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING *`,
            [studentId, paymentMethod, transactionNumber, file.path, 'verified', new Date()]
        );
        
        console.log('✅ Payment saved:', result.rows[0]);
        
        // Generate receipt (R8)
        const receipt = {
            paymentId: result.rows[0].id,
            studentId: studentId,
            transactionNumber: transactionNumber,
            date: new Date().toISOString(),
            amount: '2500.00',
            status: 'verified'
        };
        
        res.json({
            message: 'Payment submitted successfully. Electronic receipt generated.',
            receipt: receipt,
            payment: result.rows[0]
        });
    } catch (error) {
        console.error('❌ Payment error:', error);
        res.status(500).json({ 
            message: 'Payment submission failed: ' + (error as Error).message 
        });
    }
});

router.put('/payments/:id/verify', async (req, res) => {
    try {
        const paymentId = req.params.id;
        
        const result = await pool.query(
            'UPDATE payments SET status = $1, verified_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
            ['verified', paymentId]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ 
                message: 'Payment not found.' 
            });
        }
        
        res.json({
            message: 'Payment verified successfully.',
            payment: result.rows[0]
        });
    } catch (error) {
        console.error('❌ Verification error:', error);
        res.status(500).json({ message: 'Payment verification failed' });
    }
});

// Add route to check payment status
router.get('/payments/:studentId/status', async (req, res) => {
    try {
        const { studentId } = req.params;
        
        const result = await pool.query(
            `SELECT * FROM payments 
             WHERE student_id = $1 
             ORDER BY created_at DESC 
             LIMIT 1`,
            [studentId]
        );
        
        if (result.rows.length === 0) {
            return res.json({ 
                hasPayment: false,
                status: 'none',
                message: 'No payment found'
            });
        }
        
        const payment = result.rows[0];
        res.json({
            hasPayment: true,
            status: payment.status,
            payment: payment
        });
    } catch (error) {
        console.error('❌ Payment status error:', error);
        res.status(500).json({ message: 'Failed to check payment status' });
    }
});

export default router;