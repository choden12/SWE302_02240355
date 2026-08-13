import express from 'express';
import PDFDocument from 'pdfkit';
import { pool } from '../db/db.js';

const router = express.Router();

// Get student results
router.get('/results/:studentId', async (req: express.Request, res: express.Response) => {
    try {
        const { studentId } = req.params;
        
        console.log('📊 Getting results for:', studentId);
        
        // SIMPLE QUERY - Get results directly
        const result = await pool.query(
            `SELECT 
                r.module_code, 
                m.module_title, 
                r.grade
             FROM results r
             LEFT JOIN modules m ON r.module_code = m.module_code
             WHERE r.student_id = $1
             ORDER BY r.module_code`,
            [studentId]
        );
        
        console.log('📊 Results found:', result.rows.length);
        
        // Return results (even if empty)
        res.json({
            results: result.rows || []
        });
        
    } catch (error) {
        console.error('❌ Get results error:', error);
        res.status(500).json({ 
            message: 'Failed to get results',
            error: (error as Error).message 
        });
    }
});

// Download results as PDF
router.get('/results/:studentId/pdf', async (req: express.Request, res: express.Response) => {
    try {
        const { studentId } = req.params;
        
        console.log('📄 Generating PDF for:', studentId);
        
        // Get student info
        const studentResult = await pool.query(
            'SELECT * FROM students WHERE student_id = $1',
            [studentId]
        );
        
        if (studentResult.rows.length === 0) {
            return res.status(404).json({ message: 'Student not found.' });
        }
        
        const student = studentResult.rows[0];
        
        // Get results
        const resultsResult = await pool.query(
            `SELECT 
                r.module_code, 
                m.module_title, 
                r.grade
             FROM results r
             LEFT JOIN modules m ON r.module_code = m.module_code
             WHERE r.student_id = $1
             ORDER BY r.module_code`,
            [studentId]
        );
        
        if (resultsResult.rows.length === 0) {
            return res.status(404).json({ 
                message: 'No results available for this student.' 
            });
        }
        
        // Create PDF
        const doc = new PDFDocument();
        const filename = `${studentId}-results.pdf`;
        
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        doc.pipe(res);
        
        // Header
        doc.fontSize(20)
           .text('Student Results', { align: 'center' })
           .moveDown();
        
        // Student info
        doc.fontSize(12)
           .text(`Student Name: ${student.full_name}`)
           .text(`Student ID: ${student.student_id}`)
           .text(`Date: ${new Date().toLocaleDateString()}`)
           .moveDown();
        
        // Table
        const tableTop = doc.y + 10;
        const headers = ['Module Code', 'Module Title', 'Grade'];
        const widths = [100, 250, 80];
        const startX = 50;
        
        // Headers
        doc.font('Helvetica-Bold');
        let x = startX;
        headers.forEach((header, i) => {
            doc.text(header, x, tableTop, { 
                width: widths[i], 
                align: 'center',
                underline: true 
            });
            x += widths[i];
        });
        
        // Rows
        doc.font('Helvetica');
        let y = tableTop + 25;
        resultsResult.rows.forEach((row) => {
            x = startX;
            doc.text(row.module_code, x, y, { width: widths[0], align: 'center' });
            x += widths[0];
            doc.text(row.module_title || row.module_code, x, y, { width: widths[1], align: 'left' });
            x += widths[1];
            doc.text(row.grade, x, y, { width: widths[2], align: 'center' });
            y += 25;
        });
        
        doc.end();
        
        console.log('✅ PDF generated successfully for:', studentId);
        
    } catch (error) {
        console.error('❌ PDF generation error:', error);
        res.status(500).json({ 
            message: 'Failed to generate PDF' 
        });
    }
});

export default router;