import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  fullName: z.string().min(2, 'Full name is required'),
});

export const postSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  price: z.number().min(0, 'Price cannot be negative'),
  category: z.string().min(1, 'Category is required'),
  condition: z.enum(['new', 'like_new', 'good', 'fair', 'poor']),
  location: z.string().min(3, 'Location is required'),
  is_negotiable: z.boolean().default(false),
});

export const verificationSchema = z.object({
  mssv: z.string().min(1, 'Student ID is required'),
  school: z.string().min(1, 'School name is required'),
});

export const alertSchema = z.object({
  keyword: z.string().optional(),
  min_price: z.number().optional(),
  max_price: z.number().optional(),
  category: z.string().optional(),
});
