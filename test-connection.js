require('dotenv').config();
const { Client } = require('pg');

const client = new Client({
    connectionString: process.env.DIRECT_URL,
});

async function testConnection() {
    console.log('Testing connection to:', process.env.DATABASE_URL.replace(/:[^:@]+@/, ':****@')); // Mask password
    try {
        await client.connect();
        console.log('✅ Connected successfully using pg client!');
        const res = await client.query('SELECT NOW()');
        console.log('Current time from DB:', res.rows[0]);
        await client.end();
    } catch (err) {
        console.error('❌ Connection failed:', err.message);
        process.exit(1);
    }
}

testConnection();
