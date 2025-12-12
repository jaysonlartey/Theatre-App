// vitest.setup.ts
import { vi } from 'vitest';


const sendMailMock = vi.fn().mockResolvedValue({ messageId: 'mocked' });
globalThis.sendMailMock = sendMailMock;

vi.mock("nodemailer", () => {
  const sendMailMock = vi.fn().mockResolvedValue({ messageId: "test-message-id" });
  return {
    createTransport: () => ({
      sendMail: sendMailMock,
      verify: vi.fn().mockResolvedValue(true),
    }),
  };
});


vi.mock('qrcode', () => ({
  default: {
    toDataURL: vi.fn().mockResolvedValue("data:image/png;base64,MockQRCode"),
  },
}));

vi.mock("stripe", () => {
  return {
    default: class {
      checkout = {
        sessions: {
          create: vi.fn().mockResolvedValue({ url: "https://mock-stripe-link.com" })
        }
      };
    }
  };
});
vi.mock('./models/userModelMongoDb', () => ({
  getSingleUserDetails: vi.fn(),
  updateUserPassword: vi.fn(),
  updateUserProfile: vi.fn(),
  addUser: vi.fn(),
  getCollection: vi.fn(() => ({
    findOne: vi.fn().mockResolvedValue({
      email: "new@example.com",
      verified: false,
    }),
    updateOne: vi.fn().mockResolvedValue({ modifiedCount: 1 }),
  })),
}));
