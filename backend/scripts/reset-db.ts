import { pool } from '../src/db/db.js';

async function resetDatabase() {
    try {
        console.log('⚠️  WARNING: This will delete all data!');
        console.log('🔄 Resetting database...');
        
        // Drop all tables in correct order (respecting foreign keys)
        await pool.query(`
            DROP TABLE IF EXISTS 
                payment_receipts,
                results,
                registrations,
                registration_periods,
                drug_tests,
                payments,
                modules,
                students
            CASCADE;
        `);
        
        console.log('✅ Database reset completed!');
        console.log('💡 Run "npm run db:setup" to recreate tables with sample data');
        
    } catch (error) {
        console.error('❌ Database reset failed:', error);
        process.exit(1);
    } finally {
        await pool.end();
    }
}

resetDatabase();