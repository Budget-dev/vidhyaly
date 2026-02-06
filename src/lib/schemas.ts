import { z } from 'zod';

export const SignUpSchema = z.object({
  username: z.string().min(3, { message: "Username must be at least 3 characters." }),
  email: z.string().email({ message: "Please enter a valid email." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
  age: z.coerce.number().min(13, { message: "You must be at least 13 years old." }).max(100),
  phoneNumber: z.string().min(10, { message: "Please enter a valid phone number." }),
});

export type SignUpInput = z.infer<typeof SignUpSchema>;


export const LogInSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email." }),
  password: z.string().min(1, { message: "Password is required." }),
});

export type LogInInput = z.infer<typeof LogInSchema>;
