/**
 * ZIRO API - Auth Schemas
 * Zod validation for authentication endpoints
 */

import { z } from 'zod';

export const loginSchema = z.object({
    email: z.string().email('Invalid email format'),
    password: z.string().regex(/^\d{6}$/, 'PIN must be exactly 6 digits'),
});

export const registerSchema = z.object({
    email: z.string().email('Invalid email format'),
    password: z.string().regex(/^\d{6}$/, 'PIN must be exactly 6 digits'),
    name: z.string().min(2).max(100).optional(),
});

export const refreshTokenSchema = z.object({
    refreshToken: z.string().min(1, 'Refresh token required'),
});

export const changePasswordSchema = z.object({
    currentPassword: z.string().min(1, 'Current password required'),
    newPassword: z.string().regex(/^\d{6}$/, 'New PIN must be exactly 6 digits'),
});

export const forgotPasswordSchema = z.object({
    email: z.string().email('Invalid email format'),
});

export const resetPasswordSchema = z.object({
    token: z.string().min(1, 'Reset token required'),
    newPassword: z.string().regex(/^\d{6}$/, 'PIN must be exactly 6 digits'),
});

export const updateProfileSchema = z.object({
    name: z.string().min(2).max(100).optional(),
    avatar: z.string().url().optional().nullable(),
});

// Export types
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
