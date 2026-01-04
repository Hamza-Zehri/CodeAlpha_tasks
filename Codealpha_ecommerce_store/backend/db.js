const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.resolve(__dirname, 'ecommerce.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        createTables();
    }
});

function createTables() {
    db.serialize(() => {
        // Users table
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE,
            email TEXT UNIQUE,
            password TEXT
        )`);

        // Products table
        db.run(`CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            description TEXT,
            price REAL,
            image_url TEXT
        )`);

        // Orders table
        db.run(`CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            total_price REAL,
            status TEXT DEFAULT 'pending',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id)
        )`);

        // Order Items table
        db.run(`CREATE TABLE IF NOT EXISTS order_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id INTEGER,
            product_id INTEGER,
            quantity INTEGER,
            price REAL,
            FOREIGN KEY (order_id) REFERENCES orders (id),
            FOREIGN KEY (product_id) REFERENCES products (id)
        )`);

        seedProducts();
    });
}

function seedProducts() {
    db.get("SELECT count(*) as count FROM products", (err, row) => {
        if (row && row.count === 0) {
            const products = [
                ['Wireless Headphones', 'Premium noise-canceling headphones with 40h battery life', 45000, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80'],
                ['Smart Watch', 'Series 9 equivalent high-end health tracking smartwatch', 65000, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80'],
                ['Mechanical Keyboard', 'Custom RGB backlit mechanical keyboard with brown tactile switches', 15500, 'https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=500&q=80'],
                ['Gaming Mouse', 'Ultra-lightweight wireless gaming mouse with 25k DPI', 12900, 'https://images.unsplash.com/photo-1527698266440-12104e498b76?w=500&q=80'],
                ['Portable SSD', '2TB high-speed NVMe portable solid state drive', 32000, 'https://images.unsplash.com/photo-1597740985671-2a8a3b80502e?w=500&q=80'],
                ['Laptop Stand', 'Adjustable ergonomic aluminum stand for MacBook and Windows laptops', 8500, 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500&q=80']
            ];

            const stmt = db.prepare("INSERT INTO products (name, description, price, image_url) VALUES (?, ?, ?, ?)");
            products.forEach(p => stmt.run(p));
            stmt.finalize();
            console.log('Products seeded.');
        }
    });
}

module.exports = db;
