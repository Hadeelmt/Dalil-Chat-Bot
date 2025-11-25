const request = require('supertest');
const app = require('../server');
const { db } = require('../database');

describe('Auth Endpoints', () => {
    const testUser = {
        username: 'testuser_' + Date.now(),
        password: 'password123'
    };

    afterAll((done) => {
        // Clean up test user
        db.run("DELETE FROM users WHERE username = ?", [testUser.username], () => {
            db.close(); // Close DB connection
            done();
        });
    });

    it('should register a new user', async () => {
        const res = await request(app)
            .post('/api/auth/register')
            .send(testUser);

        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty('id');
        expect(res.body).toHaveProperty('username', testUser.username);
    });

    it('should login the user', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .send(testUser);

        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty('id');
        expect(res.body).toHaveProperty('role', 'user');
    });

    it('should fail login with wrong password', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .send({
                username: testUser.username,
                password: 'wrongpassword'
            });

        expect(res.statusCode).toEqual(400);
    });
});
