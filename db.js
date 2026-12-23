require('dotenv').config();
const mysql = require('mysql2');

// ⚠️  CHANGE password TO YOUR MYSQL ROOT PASSWORD
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: process.env.DB_PASSWORD,
    database: 'farmbridge',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

const db = pool.promise();

pool.getConnection((err, conn) => {
    if (err) {
        console.error('❌  MySQL connection failed:', err.message);
        console.error('    → Check password in backend/db.js and make sure MySQL is running');
    } else {
        console.log('✅  MySQL connected!');
        conn.release();
    }
});

module.exports = db;
