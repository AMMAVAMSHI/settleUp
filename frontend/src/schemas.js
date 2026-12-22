import { z } from 'zod';

const email = z.string().trim().email('Enter a valid email');
const amount = z.coerce.number().min(0.01, 'Amount must be at least 0.01');

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  email,
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const groupSchema = z.object({
  name: z.string().trim().min(1, 'Group name is required'),
});

export const memberSchema = z.object({ email });

export const entrySchema = z.object({ amount, note: z.string().trim() });

export const settleSchema = z.object({
  toUserId: z.coerce.number().positive('Choose who to pay'),
  amount,
});