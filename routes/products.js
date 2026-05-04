const router = require('express').Router();
const db     = require('../db');
const jwt    = require('jsonwebtoken');
const SECRET = 'fb_secret_2024';

function auth(req, res, next) {
    try {
        req.user = jwt.verify(req.headers.authorization?.split(' ')[1], SECRET);
        next();
    } catch { res.status(401).json({ error:'Unauthorized' }); }
}

// Public: all available products
router.get('/', async (req, res) => {
    try {
        const { category, search } = req.query;
        let q = `SELECT p.*,u.name farmer_name,f.farm_name,f.location
                 FROM products p
                 JOIN users u ON p.farmer_id=u.id
                 LEFT JOIN farms f ON p.farm_id=f.id
                 WHERE p.is_available=TRUE AND p.stock_quantity>0`;
        const params = [];
        if (category && category !== 'All') { q += ' AND p.category=?'; params.push(category); }
        if (search) {
            q += ' AND (p.name LIKE ? OR p.description LIKE ? OR p.tags LIKE ? OR u.name LIKE ?)';
            const s = `%${search}%`;
            params.push(s,s,s,s);
        }
        q += ' ORDER BY p.created_at DESC';
        const [rows] = await db.execute(q, params);
        res.json(rows);
    } catch(e) { res.status(500).json({ error:e.message }); }
});

// Farmer's own products (all, including hidden)
router.get('/my', auth, async (req, res) => {
    try {
        const [rows] = await db.execute(
            'SELECT * FROM products WHERE farmer_id=? ORDER BY created_at DESC', [req.user.id]);
        res.json(rows);
    } catch(e) { res.status(500).json({ error:e.message }); }
});

// Add product
router.post('/', auth, async (req, res) => {
    try {
        if (req.user.role !== 'farmer') return res.status(403).json({ error:'Farmers only' });
        const { name, description, category, price, unit, stock_quantity, season, tags, image_url, is_available } = req.body;
        if (!name || !price || !category) return res.status(400).json({ error:'Name, price, category required' });
        const [[farm]] = await db.execute('SELECT id FROM farms WHERE farmer_id=? LIMIT 1', [req.user.id]);
        const [r] = await db.execute(
            `INSERT INTO products (farmer_id,farm_id,name,description,category,price,unit,stock_quantity,season,tags,image_url,is_available)
             VALUES(?,?,?,?,?,?,?,?,?,?,?,?)`,
            [req.user.id, farm?.id||null, name, description||'', category, price, unit||'kg',
             stock_quantity||0, season||'All Year', tags||'', image_url||'', is_available!==false]
        );
        res.json({ id:r.insertId, message:'Product added' });
    } catch(e) { res.status(500).json({ error:e.message }); }
});

// Update product
router.put('/:id', auth, async (req, res) => {
    try {
        if (req.user.role !== 'farmer') return res.status(403).json({ error:'Farmers only' });
        const { name, description, category, price, unit, stock_quantity, season, tags, image_url, is_available } = req.body;
        await db.execute(
            `UPDATE products SET name=?,description=?,category=?,price=?,unit=?,stock_quantity=?,
             season=?,tags=?,image_url=?,is_available=? WHERE id=? AND farmer_id=?`,
            [name, description||'', category, price, unit||'kg', stock_quantity||0,
             season||'All Year', tags||'', image_url||'', is_available!==false, req.params.id, req.user.id]
        );
        res.json({ message:'Updated' });
    } catch(e) { res.status(500).json({ error:e.message }); }
});

// Delete product
router.delete('/:id', auth, async (req, res) => {
    try {
        if (req.user.role !== 'farmer') return res.status(403).json({ error:'Farmers only' });
        await db.execute('DELETE FROM products WHERE id=? AND farmer_id=?', [req.params.id, req.user.id]);
        res.json({ message:'Deleted' });
    } catch(e) { res.status(500).json({ error:e.message }); }
});

module.exports = router;