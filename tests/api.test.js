process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';
process.env.JWT_EXPIRES = '1h';
process.env.CLIENT_URL = 'http://localhost:5173';

const mongoose = require('mongoose');
const request = require('supertest');
const bcrypt = require('bcrypt');
const app = require('../app');
const Product = require('../src/models/Product');
const User = require('../src/models/User');
const Order = require('../src/models/Order');

// Test data
let adminToken;
let userToken;
let userId;
let productId;

beforeAll(async () => {
  // Connect to a dedicated test database
  const testUri = process.env.MONGO_URI_TEST || 'mongodb://127.0.0.1:27017/catalogue_test';
  await mongoose.connect(testUri);
}, 20000);

beforeEach(async () => {
  // Clean the database before each test
  await Promise.all([Product.deleteMany({}), User.deleteMany({}), Order.deleteMany({})]);

  // Create an admin user
  const adminPassword = await bcrypt.hash('AdminPass123', 10);
  await User.create({
    nom: 'Admin',
    email: 'admin@test.com',
    password: adminPassword,
    role: 'admin',
  });

  // Create a normal user
  const userPassword = await bcrypt.hash('UserPass123', 10);
  const user = await User.create({
    nom: 'User',
    email: 'user@test.com',
    password: userPassword,
    role: 'user',
  });
  userId = user._id.toString();

  // Create a sample product
  const product = await Product.create({
    title: 'iPhone 15',
    description: 'A smartphone',
    category: 'smartphones',
    price: 999,
    stock: 10,
    rating: 4.5,
    thumbnail: 'http://example.com/iphone.jpg',
  });
  productId = product._id.toString();

  // Create another product for pagination/filter tests
  await Product.create({
    title: 'Galaxy S24',
    description: 'Another smartphone',
    category: 'smartphones',
    price: 899,
    stock: 5,
    rating: 4.2,
    thumbnail: 'http://example.com/galaxy.jpg',
  });
  await Product.create({
    title: 'Dell XPS',
    description: 'A laptop',
    category: 'laptops',
    price: 1299,
    stock: 3,
    rating: 4.7,
    thumbnail: 'http://example.com/dell.jpg',
  });

  // Login as admin
  const adminRes = await request(app)
    .post('/api/v1/auth/login')
    .send({ email: 'admin@test.com', password: 'AdminPass123' });
  adminToken = adminRes.body.token;

  // Login as user
  const userRes = await request(app)
    .post('/api/v1/auth/login')
    .send({ email: 'user@test.com', password: 'UserPass123' });
  userToken = userRes.body.token;
});

afterAll(async () => {
  // Close the database connection after tests
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
});

describe('GET /api/v1/products', () => {
  test('returns 200 with product list', async () => {
    const res = await request(app).get('/api/v1/products');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.total).toBe(3);
  });

  test('returns paginated products', async () => {
    const res = await request(app).get('/api/v1/products?page=1&limit=2');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.page).toBe(1);
    expect(res.body.pages).toBe(2);
  });

  test('filters products by category', async () => {
    const res = await request(app).get('/api/v1/products?category=laptops');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].category).toBe('laptops');
  });
});

describe('GET /api/v1/products/:id', () => {
  test('returns 200 for an existing product', async () => {
    const res = await request(app).get(`/api/v1/products/${productId}`);
    expect(res.status).toBe(200);
    expect(res.body.data.title).toBe('iPhone 15');
  });

  test('returns 404 for an unknown product', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app).get(`/api/v1/products/${fakeId}`);
    expect(res.status).toBe(404);
  });
});

describe('POST /api/v1/auth/register', () => {
  test('returns 201 for a valid registration', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      nom: 'New User',
      email: 'new@test.com',
      password: 'Password123',
    });
    expect(res.status).toBe(201);
    expect(res.body.data.email).toBe('new@test.com');
    expect(res.body.data.password).toBeUndefined();
  });

  test('returns 400 for invalid data', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      nom: '',
      email: 'not-an-email',
      password: '123',
    });
    expect(res.status).toBe(400);
  });

  test('returns 409 for a duplicate email', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      nom: 'Another',
      email: 'user@test.com',
      password: 'Password123',
    });
    expect(res.status).toBe(409);
  });
});

describe('POST /api/v1/auth/login', () => {
  test('returns 200 and a token for valid credentials', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'user@test.com',
      password: 'UserPass123',
    });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  test('returns 401 for invalid credentials', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'user@test.com',
      password: 'wrongpassword',
    });
    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid credentials');
  });
});

describe('POST /api/v1/products', () => {
  const newProduct = {
    title: 'New Product',
    description: 'Desc',
    category: 'test',
    price: 50,
    stock: 20,
    rating: 4,
    thumbnail: 'http://example.com/new.jpg',
  };

  test('returns 401 without token', async () => {
    const res = await request(app).post('/api/v1/products').send(newProduct);
    expect(res.status).toBe(401);
  });

  test('returns 403 for a normal user', async () => {
    const res = await request(app)
      .post('/api/v1/products')
      .set('Authorization', `Bearer ${userToken}`)
      .send(newProduct);
    expect(res.status).toBe(403);
  });

  test('returns 201 for an admin', async () => {
    const res = await request(app)
      .post('/api/v1/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(newProduct);
    expect(res.status).toBe(201);
    expect(res.body.data.title).toBe('New Product');
  });
});

describe('POST /api/v1/orders', () => {
  test('creates an order successfully', async () => {
    const res = await request(app)
      .post('/api/v1/orders')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ items: [{ productId, quantity: 2 }] });
    expect(res.status).toBe(201);
    expect(res.body.data.total).toBe(1998);
    expect(res.body.data.items).toHaveLength(1);
  });

  test('returns 400 when stock is insufficient', async () => {
    const res = await request(app)
      .post('/api/v1/orders')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ items: [{ productId, quantity: 999 }] });
    expect(res.status).toBe(400);
  });
});
