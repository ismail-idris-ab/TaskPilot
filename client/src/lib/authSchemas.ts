import { z } from "zod";

const email = z.string().trim().email("Enter a valid email");

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Password is required")
});

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  email,
  password: z.string().min(8, "Password must be at least 8 characters")
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
