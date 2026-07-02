const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
let app;
const User = require('../server/models/User');
const Category = require('../server/models/Category');
const Task = require('../server/models/Task');

let mongoServer;

describe('Auth API', () => {
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongoServer.getUri();
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
    await mongoose.connect(process.env.MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
    app = require('../server/app');
  });

  afterAll(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close(true);
    }
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await Category.deleteMany({});
    await Task.deleteMany({});
  });

  test('register creates a new user', async () => {
    const response = await request(app).post('/api/auth/register').send({ name: 'Test User', email: 'test@example.com', password: 'Password123!' });
    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.user.email).toBe('test@example.com');
  });

  test('login returns token for valid credentials', async () => {
    await request(app).post('/api/auth/register').send({ name: 'Test User', email: 'test2@example.com', password: 'Password123!' });
    const response = await request(app).post('/api/auth/login').send({ email: 'test2@example.com', password: 'Password123!' });
    expect(response.status).toBe(200);
    expect(response.body.data.token).toBeDefined();
  });

  test('authenticated user can create a category and task', async () => {
    const registerResponse = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Task User', email: 'task@example.com', password: 'Password123!' });

    const token = registerResponse.body.data.token;

    const categoryResponse = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Math' });

    expect(categoryResponse.status).toBe(201);
    expect(categoryResponse.body.data.name).toBe('Math');

    const taskResponse = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Algebra Homework',
        description: 'Complete chapter 4 problems',
        category: categoryResponse.body.data._id,
        dueDate: '2026-07-10',
        priority: 'high'
      });

    expect(taskResponse.status).toBe(201);
    expect(taskResponse.body.data.title).toBe('Algebra Homework');
    expect(taskResponse.body.data.category.toString()).toBe(categoryResponse.body.data._id);
  });
});
