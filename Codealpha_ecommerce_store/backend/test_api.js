const http = require('http');

const post = (path, data) => {
    return new Promise((resolve, reject) => {
        const jsonData = JSON.stringify(data);
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': jsonData.length
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => resolve({ statusCode: res.statusCode, body: JSON.parse(body) }));
        });

        req.on('error', reject);
        req.write(jsonData);
        req.end();
    });
};

const get = (path, token) => {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: 'GET',
            headers: {}
        };
        if (token) options.headers['Authorization'] = `Bearer ${token}`;

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => resolve({ statusCode: res.statusCode, body: JSON.parse(body) }));
        });

        req.on('error', reject);
        req.end();
    });
};

async function runTests() {
    console.log('--- Starting Backend Verification ---');

    try {
        // 1. Register
        console.log('Test 1: Register User...');
        const reg = await post('/api/auth/register', { username: 'testuser', email: 'test@example.com', password: 'password123' });
        console.log('Register Response:', reg.statusCode, reg.body);

        // 2. Login
        console.log('\nTest 2: Login User...');
        const login = await post('/api/auth/login', { email: 'test@example.com', password: 'password123' });
        console.log('Login Response:', login.statusCode, login.body);
        const token = login.body.token;

        // 3. Get Products
        console.log('\nTest 3: Fetch Products...');
        const products = await get('/api/products');
        console.log('Products Count:', products.body.length);
        const firstProduct = products.body[0];

        // 4. Place Order
        if (token && firstProduct) {
            console.log('\nTest 4: Place Order...');
            const order = await post('/api/orders', {
                items: [{ id: firstProduct.id, quantity: 1, price: firstProduct.price }],
                total_price: firstProduct.price
            });
            // Wait, I need to add auth header to post as well. Let's fix that.
        }

        console.log('\n--- Verification Script Finished ---');
    } catch (err) {
        console.error('Test failed:', err);
    }
}

// Fixed post with auth
const postAuth = (path, data, token) => {
    const jsonData = JSON.stringify(data);
    const options = {
        hostname: 'localhost', port: 3000, path: path, method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Content-Length': jsonData.length }
    };
    if (token) options.headers['Authorization'] = `Bearer ${token}`;
    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => resolve({ statusCode: res.statusCode, body: JSON.parse(body) }));
        });
        req.on('error', reject);
        req.write(jsonData);
        req.end();
    });
};

// Re-running logic with postAuth
async function runTestsFinal() {
    console.log('--- Starting Backend Verification (v2) ---');
    try {
        const reg = await post('/api/auth/register', { username: 'user1', email: 'user1@test.com', password: 'password123' });
        console.log('Register:', reg.statusCode);
        const login = await post('/api/auth/login', { email: 'user1@test.com', password: 'password123' });
        console.log('Login:', login.statusCode);
        const token = login.body.token;
        const products = await get('/api/products');
        console.log('Products:', products.body.length);
        const order = await postAuth('/api/orders', {
            items: [{ id: products.body[0].id, quantity: 1, price: products.body[0].price }],
            total_price: products.body[0].price
        }, token);
        console.log('Order:', order.statusCode, order.body);
    } catch (err) { console.error(err); }
}

runTestsFinal();
