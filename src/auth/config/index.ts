import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'

import { db } from '../../database/index.js'
import { env } from '../../config/env.js'
import { getIPAddressConfigFromEnv } from '../config/ip-config.js'
import { createAuthPlugins } from './plugins.js'

/**
 * Better Auth instance
 * Centralized authentication configuration
 */
export const auth = betterAuth({
	// Database configuration
	database: drizzleAdapter(db, {
		provider: 'mysql',
	}),

	// Core configuration
	secret: env.BETTER_AUTH_SECRET,
	baseURL: env.BETTER_AUTH_URL,
	appName: env.APP_NAME,

	// CORS and security
	trustedOrigins: ['http://localhost:3000'],
	methods: ['GET', 'POST', 'PUT', 'DELETE'],
	credentials: true,

	// Performance optimizations
	experimental: {
		joins: true, // Enable database joins for 2x-3x performance improvement
	},

	// IP Address Configuration for Rate Limiting
	advanced: {
		ipAddress: getIPAddressConfigFromEnv(),
	},

	// Rate Limiting Configuration
	rateLimit: {
		// Always enabled, with relaxed limits in development
		enabled: true,
		
		// Storage: Use database for persistence across restarts and instances
		storage: 'database',
		modelName: 'rateLimit',
		
		// Global rate limits
		window: env.NODE_ENV === 'production' ? 60 : 300, // 1 min prod, 5 min dev
		max: env.NODE_ENV === 'production' ? 100 : 1000,  // Relaxed in dev for testing
		
		// Custom rules for sensitive endpoints
		customRules: {
			// Authentication endpoints - Very strict (3 attempts per 10 seconds)
			'/sign-in/email': {
				window: 10,
				max: 3,
			},
			'/sign-up': {
				window: 10,
				max: 3,
			},
			'/forgot-password': {
				window: 10,
				max: 3,
			},
			
			// Password/Email changes - Strict (5 attempts per minute)
			'/reset-password': {
				window: 60,
				max: 5,
			},
			'/change-password': {
				window: 60,
				max: 5,
			},
			'/change-email': {
				window: 60,
				max: 5,
			},
			
			// Verification endpoints - Moderate (10 attempts per minute)
			'/verify-email': {
				window: 60,
				max: 10,
			},
			'/resend-verification': {
				window: 60,
				max: 5,
			},
			
			// Session management - Relaxed
			'/get-session': false, // Disable rate limiting for session checks
			'/refresh-session': {
				window: 60,
				max: 30,
			},
			
			// Two-factor authentication - Very strict (if using 2FA plugin)
			'/two-factor/verify': {
				window: 10,
				max: 3,
			},
			'/two-factor/enable': {
				window: 60,
				max: 5,
			},
			'/two-factor/*': {
				window: 10,
				max: 5,
			},
		},
	},

	// Plugins
	plugins: createAuthPlugins(),

	// Email and password authentication
	emailAndPassword: {
		enabled: true,

		async sendResetPassword({ user, url, token }) {
			console.log({ user, url, token })
		},
	},
})

export type Auth = typeof auth
