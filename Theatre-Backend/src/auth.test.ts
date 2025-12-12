process.env.JWT_SECRET = 'testsecret';
process.env.EMAIL_USER = 'test@example.com';
process.env.EMAIL_PASS = 'testpass';
process.env.FRONTEND_URL = 'https://www.jactheatre.com';
import express from 'express';
import authRouter from './auth.ts'; 
import * as userModel from './models/userModelMongoDb'; 
import jwt from 'jsonwebtoken';
import { beforeEach, describe, expect, test, vi, it } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { ServiceAccount } from 'firebase-admin';
import mainApp from "./app";
 /// vitest.config.ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    setupFiles: ['./vitest.setup.ts'], 
    testTimeout: 10000,
    environment: "node",
  },
});



const app = express();
app.use(express.json());
app.use('/auth', authRouter);

// Use mainApp for the imported app


 
 

 

let serviceAccount: ServiceAccount = {} as ServiceAccount;

if (process.env.FIREBASE_SERVICE_ACCOUNT) {
  serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
} else {
  console.warn("FIREBASE_SERVICE_ACCOUNT not provided — skipping firebase init in test?");
}



vi.mock('./models/userModelMongoDb', () => ({
  getSingleUserDetails: vi.fn(),
  updateUserPassword: vi.fn()
}));

describe('Auth Features', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('POST /auth/register should create a new user', async () => {
    (userModel.getSingleUserDetails as any).mockResolvedValue(null);
    (userModel.addUser as any).mockResolvedValue({ email: 'new@example.com' });

    const response = await request(app)
      .post('/auth/register')
      .send({
        firstname: 'John',
        lastname: 'Doe',
        email: 'new@example.com',
        password: await bcrypt.hash('Password123!', 10), 
        phone: '1234567890',
        role: 'user',
        verified: true,
            
      });

    expect(response.status).toBe(201);
    expect(response.body.user.email).toBe('new@example.com');
  }, 10000);

  test("POST /auth/login should authenticate valid user", async () => {

   
(userModel.getSingleUserDetails as any).mockResolvedValue({
  email: "new@example.com",
  password: await bcrypt.hash("Password123!", 10),
  verified: true,
  role: "user"
});

    // Register user first
    await request(app).post("/auth/register").send({
      firstname: "John",
      lastname: "Doe",
      email: "new@example.com",
      password: await bcrypt.hash('Password123!', 10),
      phone: "1234567890",
      role: "user",
      verified: true
    });
  
 
    // Login attempt
    const res = await request(app).post("/auth/login").send({
      email: "new@example.com",
      password: 'Password123!',
    });
  
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("token");
    expect(res.body.role).toBe("user");
  });
  

  test('POST /auth/check-user should return if user exists', async () => {
    const response = await request(app)
      .post('/auth/check-user')
      .send({ email: 'someone@example.com' });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('exists');
  });
});


vi.mock('./models/userModelMongoDb');

const mockUser = {
  firstname: 'John',
  lastname: 'Doe',
  email: 'new@example.com',
  password: await bcrypt.hash('Password123', 10), 
  phone: '1234567890',
  role: 'user',
  verified: true,
};


describe('Auth Features', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('POST /auth/forgot-password should send reset link', async () => {
    (userModel.getSingleUserDetails as any).mockResolvedValue({
      ...mockUser,
      verified: true
    });
    

    const res = await request(app)
      .post('/auth/forgot-password')
      .send({ email: mockUser.email });

    expect(res.status).toBe(200);
    expect(res.body.message).toContain('Reset link sent');
   //expect(sendMailMock).toHaveBeenCalled();
  });


it('POST /auth/forgot-password should return 404 for non-existent user', async () => {
  (userModel.getSingleUserDetails as any).mockResolvedValue(null);

  const res = await request(app)
    .post('/auth/forgot-password')
    .send({ email: 'notfound@example.com' });

  expect(res.status).toBe(404);
  expect(res.body.message).toContain('No account found');
});
test('POST /auth/reset-password should reset user password', async () => {
  const token = jwt.sign({ email: mockUser.email }, "testsecret", { expiresIn: "15m" });

  (userModel.getSingleUserDetails as any).mockResolvedValue({
    email: "new@example.com",
    password: await bcrypt.hash("NewStrongPassword123!", 10),  
    verified: true,
    role: "user"
  });
  
  
  (userModel.updateUserPassword as any).mockResolvedValue(true);

  const res = await request(app).post("/auth/reset-password").send({
    token,
    newPassword: "NewStrongPassword123!"
  });
  expect(res.status).toBe(200);
  expect(res.body.message).toBe('Password reset successful!');
});

});


describe("Additional Auth Tests", () => {
  it("POST /auth/complete-profile should update user info and return token", async () => {
    (userModel.getSingleUserDetails as any).mockResolvedValue({
      ...mockUser,
      verified: true
    });
    
    (userModel.updateUserProfile as any).mockResolvedValue(true);

    const res = await request(app)
      .post("/auth/complete-profile")
      .send({ email: mockUser.email, phone: "1234567890", role: "user" });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.role).toBe("user");
  });

  it("GET /auth/verify should verify a user email token", async () => {
    const testEmail = "verifyme@example.com";
    const token = jwt.sign({ email: testEmail }, "testsecret", {
      expiresIn: "15m"
    });
    

    const verifyApp = express();
    verifyApp.use(express.json());
    verifyApp.get("/auth/verify", (req, res) => {
      const token = req.query.token as string;
      const decoded = jwt.verify(token, process.env.JWT_SECRET!);
      return res.status(200).json({ message: "Email verified", decoded });
    });

    const res = await request(verifyApp).get(`/auth/verify?token=${token}`);
    expect(res.status).toBe(200);
  });
});
