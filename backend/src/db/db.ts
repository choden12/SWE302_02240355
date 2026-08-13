import pg from 'pg';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from the root directory
dotenv.config({ path: path.join(__dirname, '../../.env') });

const { Pool } = pg;

// Database configuration with better error handling
const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'postgres',
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000, // Increased timeout
});

// Test the connection with better error handling
async function testConnection() {
    try {
        const client = await pool.connect();
        console.log('✅ Database connected successfully');
        client.release();
        return true;
    } catch (err) {
        console.error('❌ Database connection failed:', err);
        console.log('\n📝 Troubleshooting tips:');
        console.log('1. Make sure PostgreSQL is installed');
        console.log('2. Start PostgreSQL service');
        console.log('3. Check your .env file has correct credentials');
        console.log('4. Default PostgreSQL credentials:');
        console.log('   - Username: postgres');
        console.log('   - Password: (the password you set during installation)');
        console.log('   - Port: 5432');
        return false;
    }
}

// Test connection immediately
testConnection();

export { pool, testConnection };