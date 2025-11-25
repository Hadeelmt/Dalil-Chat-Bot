const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const bcrypt = require('bcrypt');
const { db, initDb } = require('./database');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Initialize DB
initDb();

// --- Middleware ---
const authenticate = (req, res, next) => {
    // Simple header-based auth for demo (In real app use JWT/Session)
    // Client sends 'x-user-id' header
    const userId = req.headers['x-user-id'];
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });
    req.userId = userId;
    next();
};

// --- Auth Routes ---
app.post('/api/auth/register', (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: 'Missing fields' });

    const hash = bcrypt.hashSync(password, 10);
    db.run("INSERT INTO users (username, password) VALUES (?, ?)", [username, hash], function (err) {
        if (err) return res.status(400).json({ error: 'Username already exists' });
        res.json({ id: this.lastID, username, role: 'user' });
    });
});

app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    db.get("SELECT * FROM users WHERE username = ?", [username], (err, user) => {
        if (!user) return res.status(400).json({ error: 'User not found' });

        if (bcrypt.compareSync(password, user.password)) {
            res.json({ id: user.id, username: user.username, role: user.role });
        } else {
            res.status(400).json({ error: 'Invalid password' });
        }
    });
});

// --- Product Routes ---
app.get('/api/products', (req, res) => {
    db.all("SELECT * FROM products", (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/products', (req, res) => {
    const { title, price, description, category, image } = req.body;
    db.run("INSERT INTO products (title, price, description, category, image) VALUES (?, ?, ?, ?, ?)",
        [title, price, description, category, image],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID, ...req.body });
        }
    );
});

app.put('/api/products/:id', (req, res) => {
    const { title, price, description, category, image } = req.body;
    db.run(`UPDATE products SET title=?, price=?, description=?, category=?, image=? WHERE id=?`,
        [title, price, description, category, image, req.params.id],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Updated' });
        }
    );
});

app.delete('/api/products/:id', (req, res) => {
    db.run("DELETE FROM products WHERE id = ?", [req.params.id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Deleted' });
    });
});

// --- Cart Routes ---
app.get('/api/cart', authenticate, (req, res) => {
    db.get("SELECT * FROM carts WHERE userId = ?", [req.userId], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(row ? JSON.parse(row.products) : []);
    });
});

app.post('/api/cart', authenticate, (req, res) => {
    const { products } = req.body; // Array of products
    const productsJson = JSON.stringify(products);

    db.get("SELECT * FROM carts WHERE userId = ?", [req.userId], (err, row) => {
        if (row) {
            db.run("UPDATE carts SET products = ? WHERE userId = ?", [productsJson, req.userId], (err) => {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ message: 'Cart updated' });
            });
        } else {
            db.run("INSERT INTO carts (userId, products) VALUES (?, ?)", [req.userId, productsJson], (err) => {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ message: 'Cart created' });
            });
        }
    });
});

// Export app for testing
module.exports = app;

// Start server if not in test mode
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
}
