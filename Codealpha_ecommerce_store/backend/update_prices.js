const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.resolve(__dirname, 'ecommerce.db');

const db = new sqlite3.Database(dbPath);

console.log('--- Updating Prices to PKR ---');

const prices = {
    'Wireless Headphones': 45000,
    'Smart Watch': 65000,
    'Mechanical Keyboard': 15500,
    'Gaming Mouse': 12900,
    'Portable SSD': 32000,
    'Laptop Stand': 8500
};

db.serialize(() => {
    Object.entries(prices).forEach(([name, price]) => {
        db.run('UPDATE products SET price = ? WHERE name = ?', [price, name], (err) => {
            if (err) console.error(`Error updating ${name}:`, err.message);
            else console.log(`Updated ${name} price to Rs. ${price}`);
        });
    });
});

db.close((err) => {
    if (err) console.error(err.message);
    else console.log('Database updated and closed.');
});
