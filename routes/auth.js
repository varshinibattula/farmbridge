const router  = require('express').Router();
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const db      = require('../db');
const SECRET  = 'fb_secret_2024';

// Register
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, role, phone, address } = req.body;
        if (!name || !email || !password || !role)
            return res.status(400).json({ error: 'All fields required' });

        const [ex] = await db.execute('SELECT id FROM users WHERE email=?', [email]);
        if (ex.length) return res.status(400).json({ error: 'Email already registered' });

        const hash = await bcrypt.hash(password, 10);
        const [r]  = await db.execute(
            'INSERT INTO users (name,email,password,role,phone,address) VALUES(?,?,?,?,?,?)',
            [name, email, hash, role, phone||'', address||'']
        );
        if (role === 'farmer') {
            await db.execute(
                'INSERT INTO farms (farmer_id,farm_name,location) VALUES(?,?,?)',
                [r.insertId, name+"'s Farm", address||'']
            );
        }
        const token = jwt.sign({ id:r.insertId, name, email, role }, SECRET, { expiresIn:'7d' });
        res.json({ token, user:{ id:r.insertId, name, email, role } });
    } catch(e) { res.status(500).json({ error:e.message }); }
});

// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const [rows] = await db.execute('SELECT * FROM users WHERE email=?', [email]);
        if (!rows.length) return res.status(400).json({ error:'Invalid email or password' });
        const u = rows[0];
        if (!await bcrypt.compare(password, u.password))
            return res.status(400).json({ error:'Invalid email or password' });
        const token = jwt.sign({ id:u.id, name:u.name, email:u.email, role:u.role }, SECRET, { expiresIn:'7d' });
        res.json({ token, user:{ id:u.id, name:u.name, email:u.email, role:u.role } });
    } catch(e) { res.status(500).json({ error:e.message }); }
});

// Me
router.get('/me', async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) return res.status(401).json({ error:'No token' });
        const d = jwt.verify(token, SECRET);
        const [rows] = await db.execute('SELECT id,name,email,role,phone,address FROM users WHERE id=?', [d.id]);
        res.json(rows[0]);
    } catch(e) { res.status(401).json({ error:'Invalid token' }); }
});

module.exports = router;