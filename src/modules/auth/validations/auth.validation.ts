import { z } from 'zod';
import { VALIDATION } from '../../../utils/constants';

export const loginSchema = z.object({
	email: z
		.string()
		.email('Invalid email format')
		.min(1, 'Email is required'),
	password: z
		.string()
		.min(VALIDATION.PASSWORD_MIN_LENGTH, `Password must be at least ${VALIDATION.PASSWORD_MIN_LENGTH} characters`),
});

export const registerSchema = z.object({
	email: z
		.string()
		.email('Invalid email format')
		.min(1, 'Email is required'),
	password: z
		.string()
		.min(VALIDATION.PASSWORD_MIN_LENGTH, `Password must be at least ${VALIDATION.PASSWORD_MIN_LENGTH} characters`)
		.regex(VALIDATION.PASSWORD_REGEX, 'Password must contain letters, numbers, and special characters'),
	confirmPassword: z.string(),
	firstName: z
		.string()
		.min(2, 'First name must be at least 2 characters')
		.max(50, 'First name must be less than 50 characters'),
	lastName: z
		.string()
		.min(2, 'Last name must be at least 2 characters')
		.max(50, 'Last name must be less than 50 characters'),
	type: z
		.enum(['customer', 'artist'])
		.default('customer'),
	phone: z
		.string()
		.regex(VALIDATION.PHONE_REGEX, 'Invalid phone number')
		.optional(),
}).refine((data) => data.password === data.confirmPassword, {
	message: 'Passwords do not match',
	path: ['confirmPassword'],
});

export const refreshTokenSchema = z.object({
	refreshToken: z
		.string()
		.min(1, 'Refresh token is required'),
});

export const setPasswordSchema = z.object({
	email: z
		.string()
		.email('Invalid email format')
		.min(1, 'Email is required'),
	password: z
		.string()
		.min(VALIDATION.PASSWORD_MIN_LENGTH, `Password must be at least ${VALIDATION.PASSWORD_MIN_LENGTH} characters`)
		.regex(VALIDATION.PASSWORD_REGEX, 'Password must contain letters, numbers, and special characters'),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;
export type SetPasswordInput = z.infer<typeof setPasswordSchema>;
