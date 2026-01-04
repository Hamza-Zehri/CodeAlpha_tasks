const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');

const q = 'hamid';
const currentUserId = 1;

db.all(
    'SELECT id, username, email, avatar FROM users WHERE (username LIKE ? OR email LIKE ?) AND id != ? LIMIT 10',
    [`%${q}%`, `%${q}%`, currentUserId],
    (err, rows) => {
        if (err) {
            console.error(err);
            return;
        }
        console.log('Search Results for "' + q + '":');
        console.log(JSON.stringify(rows, null, 2));
        db.close();
    }
);
