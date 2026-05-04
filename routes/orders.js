const router = require('express').Router();
const db     = require('../db');
const jwt    = require('jsonwebtoken');
const SECRET = 'fb_secret_2024';

function auth(req, res, next) {
    try { req.user = jwt.verify(req.headers.authorization?.split(' ')[1], SECRET); next(); }
    catch { res.status(401).json({ error:'Unauthorized' }); }
}

/* ── CART ── */
router.get('/cart', auth, async (req, res) => {
    try {
        const [rows] = await db.execute(
            `SELECT c.*,p.name,p.price,p.image_url,p.unit,p.stock_quantity,u.name farmer_name
             FROM cart c JOIN products p ON c.product_id=p.id
             JOIN users u ON p.farmer_id=u.id WHERE c.buyer_id=?`, [req.user.id]);
        res.json(rows);
    } catch(e) { res.status(500).json({ error:e.message }); }
});

router.post('/cart', auth, async (req, res) => {
    try {
        const { product_id, quantity=1 } = req.body;
        const [ex] = await db.execute('SELECT id,quantity FROM cart WHERE buyer_id=? AND product_id=?', [req.user.id, product_id]);
        if (ex.length) await db.execute('UPDATE cart SET quantity=quantity+? WHERE id=?', [quantity, ex[0].id]);
        else await db.execute('INSERT INTO cart(buyer_id,product_id,quantity)VALUES(?,?,?)', [req.user.id, product_id, quantity]);
        res.json({ message:'Added' });
    } catch(e) { res.status(500).json({ error:e.message }); }
});

router.put('/cart/:id', auth, async (req, res) => {
    try {
        const { quantity } = req.body;
        if (quantity <= 0) await db.execute('DELETE FROM cart WHERE id=? AND buyer_id=?', [req.params.id, req.user.id]);
        else await db.execute('UPDATE cart SET quantity=? WHERE id=? AND buyer_id=?', [quantity, req.params.id, req.user.id]);
        res.json({ message:'Updated' });
    } catch(e) { res.status(500).json({ error:e.message }); }
});

router.delete('/cart/:id', auth, async (req, res) => {
    try {
        await db.execute('DELETE FROM cart WHERE id=? AND buyer_id=?', [req.params.id, req.user.id]);
        res.json({ message:'Removed' });
    } catch(e) { res.status(500).json({ error:e.message }); }
});

/* ── PLACE ORDER ── */
router.post('/place', auth, async (req, res) => {
    try {
        const { delivery_address, order_notes='' } = req.body;
        if (!delivery_address) return res.status(400).json({ error:'Address required' });

        const [items] = await db.execute(
            `SELECT c.*,p.price,p.farmer_id,p.stock_quantity,p.name pname
             FROM cart c JOIN products p ON c.product_id=p.id WHERE c.buyer_id=?`, [req.user.id]);
        if (!items.length) return res.status(400).json({ error:'Cart is empty' });

        // Group by farmer
        const groups = {};
        for (const i of items) {
            if (!groups[i.farmer_id]) groups[i.farmer_id] = [];
            groups[i.farmer_id].push(i);
        }
        const orderIds = [];
        for (const [fid, list] of Object.entries(groups)) {
            const total = list.reduce((s,i) => s + i.price*i.quantity, 0);
            const [ord] = await db.execute(
                'INSERT INTO orders(buyer_id,farmer_id,total_amount,delivery_address,order_notes)VALUES(?,?,?,?,?)',
                [req.user.id, fid, total, delivery_address, order_notes]
            );
            for (const i of list) {
                await db.execute('INSERT INTO order_items(order_id,product_id,quantity,price_at_order)VALUES(?,?,?,?)',
                    [ord.insertId, i.product_id, i.quantity, i.price]);
                await db.execute('UPDATE products SET stock_quantity=stock_quantity-? WHERE id=?', [i.quantity, i.product_id]);
            }
            // Notify farmer
            await db.execute('INSERT INTO notifications(user_id,title,message)VALUES(?,?,?)',
                [fid, 'New Order Received!',
                 `You have a new order from ${req.user.name} for ${list.length} item(s). Total: ₹${total.toFixed(2)}`]);
            orderIds.push(ord.insertId);
        }
        await db.execute('DELETE FROM cart WHERE buyer_id=?', [req.user.id]);
        res.json({ message:'Order placed', orderIds });
    } catch(e) { res.status(500).json({ error:e.message }); }
});

/* ── BUYER ORDERS ── */
router.get('/my', auth, async (req, res) => {
    try {
        const [orders] = await db.execute(
            `SELECT o.*,u.name farmer_name FROM orders o JOIN users u ON o.farmer_id=u.id
             WHERE o.buyer_id=? ORDER BY o.created_at DESC`, [req.user.id]);
        for (const o of orders) {
            const [items] = await db.execute(
                `SELECT oi.*,p.name,p.image_url FROM order_items oi JOIN products p ON oi.product_id=p.id WHERE oi.order_id=?`, [o.id]);
            o.items = items;
        }
        res.json(orders);
    } catch(e) { res.status(500).json({ error:e.message }); }
});

/* ── FARMER INCOMING ORDERS ── */
router.get('/incoming', auth, async (req, res) => {
    try {
        if (req.user.role !== 'farmer') return res.status(403).json({ error:'Farmers only' });
        const [orders] = await db.execute(
            `SELECT o.*,u.name buyer_name,u.email buyer_email FROM orders o JOIN users u ON o.buyer_id=u.id
             WHERE o.farmer_id=? ORDER BY o.created_at DESC`, [req.user.id]);
        for (const o of orders) {
            const [items] = await db.execute(
                `SELECT oi.*,p.name,p.image_url FROM order_items oi JOIN products p ON oi.product_id=p.id WHERE oi.order_id=?`, [o.id]);
            o.items = items;
        }
        res.json(orders);
    } catch(e) { res.status(500).json({ error:e.message }); }
});

/* ── UPDATE ORDER STATUS ── */
router.put('/:id/status', auth, async (req, res) => {
    try {
        const { status } = req.body;
        await db.execute('UPDATE orders SET status=? WHERE id=? AND farmer_id=?', [status, req.params.id, req.user.id]);
        const [[ord]] = await db.execute('SELECT buyer_id FROM orders WHERE id=?', [req.params.id]);
        if (ord) await db.execute('INSERT INTO notifications(user_id,title,message)VALUES(?,?,?)',
            [ord.buyer_id, 'Order Status Updated', `Your Order #${req.params.id} is now: ${status}`]);
        res.json({ message:'Status updated' });
    } catch(e) { res.status(500).json({ error:e.message }); }
});

/* ── NOTIFICATIONS ── */
router.get('/notifications', auth, async (req, res) => {
    try {
        const [rows] = await db.execute(
            'SELECT * FROM notifications WHERE user_id=? ORDER BY created_at DESC LIMIT 30', [req.user.id]);
        res.json(rows);
    } catch(e) { res.status(500).json({ error:e.message }); }
});

router.put('/notifications/read-all', auth, async (req, res) => {
    try {
        await db.execute('UPDATE notifications SET is_read=TRUE WHERE user_id=?', [req.user.id]);
        res.json({ message:'All read' });
    } catch(e) { res.status(500).json({ error:e.message }); }
});

router.put('/notifications/:id/read', auth, async (req, res) => {
    try {
        await db.execute('UPDATE notifications SET is_read=TRUE WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
        res.json({ message:'Read' });
    } catch(e) { res.status(500).json({ error:e.message }); }
});

module.exports = router;