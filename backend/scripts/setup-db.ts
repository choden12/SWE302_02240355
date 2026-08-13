import { pool } from '../src/db/db.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function setupDatabase() {
    try {
        console.log('🔄 Setting up database...');
        
        // Read the SQL file from the backend root
        const sqlPath = path.join(__dirname, '..', 'database-schema.sql');
        
        // Check if file exists
        if (!fs.existsSync(sqlPath)) {
            console.error('❌ Database schema file not found at:', sqlPath);
            console.log('Please create database-schema.sql in the backend folder');
            process.exit(1);
        }
        
        console.log('📄 Reading schema from:', sqlPath);
        const sql = fs.readFileSync(sqlPath, 'utf8');
        
        // Execute the SQL
        console.log('🔄 Creating tables...');
        await pool.query(sql);
        
        console.log('✅ Database setup completed successfully!');
        
        // Verify tables were created
        const tables = await pool.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
            ORDER BY table_name;
        `);
        
        console.log('\n📋 Tables created:');
        tables.rows.forEach(row => {
            console.log(`   ✅ ${row.table_name}`);
        });
        
    } catch (error) {
        console.error('❌ Database setup failed:', error);
        process.exit(1);
    } finally {
        await pool.end();
    }
}

setupDatabase();