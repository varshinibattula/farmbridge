const express = require('express');
const cors    = require('cors');
const path    = require('path');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve frontend
app.use(express.static(path.join(__dirname, '../frontend')));

// API
app.use('/api/auth',     require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders',   require('./routes/orders'));

// SPA fallback
app.get('*', (req, res) => {
    if (!req.path.startsWith('/api'))
        res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`\n🌾  FarmBridge is running!`);
    console.log(`🌐  Open: http://localhost:${PORT}\n`);
});