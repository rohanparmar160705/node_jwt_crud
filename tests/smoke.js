// Simple smoke script to exercise key endpoints without a test runner
// Usage: node backend/tests/smoke.js (ensure server is running on PORT)
// This script performs: health -> signup -> login -> get users

const http = require('http');

const BASE = `http://127.0.0.1:${process.env.PORT || 5000}`;

function request(method, path, body, token) {
    return new Promise((resolve, reject) => {
        const data = body ? JSON.stringify(body) : null;
        const headers = { 'Content-Type': 'application/json' };
        if (data) headers['Content-Length'] = Buffer.byteLength(data);
        if (token) headers['Authorization'] = `Bearer ${token}`;

        const req = http.request(`${BASE}${path}`, { method, headers }, (res) => {
            let chunks = '';
            res.on('data', (c) => (chunks += c));
            res.on('end', () => {
                try {
                    const json = chunks ? JSON.parse(chunks) : {};
                    resolve({ status: res.statusCode, json });
                } catch (e) {
                    resolve({ status: res.statusCode, json: chunks });
                }
            });
        });
        req.on('error', reject);
        if (data) req.write(data);
        req.end();
    });
}

(async () => {
    console.log('Health...');
    console.log(await request('GET', '/api/health'));

    const ts = Date.now();
    const email = `user${ts}@example.com`;
    console.log('Signup...');
    const signup = await request('POST', '/api/auth/signup', {
        firstName: 'Test',
        lastName: 'User',
        email,
        phone: '1234567890',
        password: 'password123'
    });
    console.log(signup);

    console.log('Login...');
    const login = await request('POST', '/api/auth/login', { email, password: 'password123' });
    console.log(login);

    const token = login.json && login.json.token;
    if (!token) {
        console.error('No token returned from login; aborting');
        process.exit(1);
    }

    console.log('Get users (protected)...');
    const users = await request('GET', '/api/users', null, token);
    console.log(users);
})();


