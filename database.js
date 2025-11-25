const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

function initDb() {
    db.serialize(() => {
        // Users Table
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE,
            password TEXT,
            role TEXT DEFAULT 'user'
        )`);

        // Products Table
        db.run(`CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT,
            price REAL,
            description TEXT,
            category TEXT,
            image TEXT
        )`);

        // Carts Table
        db.run(`CREATE TABLE IF NOT EXISTS carts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            userId INTEGER,
            products TEXT, -- JSON string of product objects with quantity
            FOREIGN KEY(userId) REFERENCES users(id)
        )`);

        // Seed Admin User
        const adminPass = 'admin123';
        const salt = bcrypt.genSaltSync(10);
        const hash = bcrypt.hashSync(adminPass, salt);

        db.get("SELECT * FROM users WHERE username = ?", ['admin'], (err, row) => {
            if (!row) {
                db.run("INSERT INTO users (username, password, role) VALUES (?, ?, ?)", ['admin', hash, 'admin']);
                console.log("Admin user created (admin/admin123)");
            }
        });

        // Seed Products if empty
        db.get("SELECT count(*) as count FROM products", (err, row) => {
            if (row.count === 0) {
                console.log("Seeding products from FakeStoreAPI...");
                fetch('https://fakestoreapi.com/products')
                    .then(res => res.json())
                    .then(products => {
                        const stmt = db.prepare("INSERT INTO products (title, price, description, category, image) VALUES (?, ?, ?, ?, ?)");
                        products.forEach(p => {
                            stmt.run(p.title, p.price, p.description, p.category, p.image);
                        });
                        stmt.finalize();
                        console.log("Products seeded.");
                    })
                    .catch(err => console.error("Failed to seed products:", err));
            }
        });
    });
}

module.exports = { db, initDb };
