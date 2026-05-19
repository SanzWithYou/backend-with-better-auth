/**
 * Enhanced Rate Limiting Configuration
 * Comprehensive protection against various attack vectors
 */

export function createEnhancedRateLimitConfig(nodeEnv: string) {
	return {
		// Enable in all environments (adjust thresholds per environment)
		enabled: true,

		// Global rate limit (applies to all endpoints)
		window: 60, // 60 second window
		max: nodeEnv === 'production' ? 100 : 200, // More lenient in dev/staging

		// Custom rules for specific endpoints
		customRules: {
			// ============================================
			// AUTHENTICATION ENDPOINTS (Highest Priority)
			// ============================================

			// Email/Password Sign-in
			'/sign-in/email': {
				window: 10,
				max: 3, // 3 attempts per 10 seconds
			},
			'/sign-in/password': {
				window: 10,
				max: 3,
			},

			// Account Registration
			'/sign-up': {
				window: 10,
				max: 3, // Prevent rapid account creation
			},

			// Password Reset
			'/forgot-password': {
				window: 10,
				max: 3, // Prevent enumeration attacks
			},
			'/reset-password': {
				window: 10,
				max: 3,
			},

			// ============================================
			// VERIFICATION ENDPOINTS (High Priority)
			// ============================================

			// Email Verification
			'/verify-email': {
				window: 10,
				max: 5, // Slightly more lenient (user might mistype)
			},
			'/resend-verification-email': {
				window: 60,
				max: 3, // Prevent spam
			},

			// Two-Factor Authentication
			'/two-factor/verify': {
				window: 10,
				max: 3, // Strict for 2FA
			},
			'/two-factor/enable': {
				window: 60,
				max: 5,
			},
			'/two-factor/disable': {
				window: 60,
				max: 3, // Strict for disabling 2FA
			},

			// ============================================
			// ACCOUNT MANAGEMENT (Medium Priority)
			// ============================================

			// Password Management
			'/change-password': {
				window: 60,
				max: 5,
			},

			// Email Management
			'/change-email': {
				window: 60,
				max: 3,
			},
			'/verify-new-email': {
				window: 10,
				max: 5,
			},

			// Account Deletion (Most Restrictive)
			'/delete-account': {
				window: 3600, // 1 hour window
				max: 1, // Only 1 attempt per hour
			},

			// ============================================
			// OAUTH & SOCIAL LOGIN (Medium Priority)
			// ============================================

			'/oauth/authorize': {
				window: 60,
				max: 10,
			},
			'/oauth/callback': {
				window: 60,
				max: 10,
			},
			'/link-account': {
				window: 60,
				max: 5,
			},
			'/unlink-account': {
				window: 60,
				max: 5,
			},

			// ============================================
			// SESSION & READ OPERATIONS (Low Priority)
			// ============================================

			// Disable rate limiting for session checks
			'/get-session': false,

			// Account listing
			'/list-accounts': {
				window: 60,
				max: 30,
			},

			// ============================================
			// ORGANIZATION ENDPOINTS (if using org plugin)
			// ============================================

			'/organization/create': {
				window: 3600,
				max: 5, // Prevent org spam
			},
			'/organization/invite': {
				window: 60,
				max: 10,
			},
			'/organization/remove-member': {
				window: 60,
				max: 10,
			},

			// ============================================
			// API KEY ENDPOINTS (if using API key plugin)
			// ============================================

			'/api-key/create': {
				window: 3600,
				max: 10,
			},
			'/api-key/revoke': {
				window: 60,
				max: 20,
			},

			// ============================================
			// WILDCARD PATTERNS
			// ============================================

			// All two-factor operations
			'/two-factor/*': {
				window: 10,
				max: 5,
			},

			// All OAuth operations
			'/oauth/*': {
				window: 60,
				max: 10,
			},

			// All organization operations
			'/organization/*': {
				window: 60,
				max: 10,
			},
		},
	}
}

/**
 * Environment-specific rate limit configurations
 */

export const RATE_LIMIT_CONFIGS = {
	development: {
		enabled: true,
		window: 60,
		max: 500, // Very lenient for testing
		customRules: {
			'/sign-in/email': { window: 10, max: 50 },
			'/sign-up': { window: 10, max: 50 },
			'/forgot-password': { window: 10, max: 50 },
		},
	},

	staging: {
		enabled: true,
		window: 60,
		max: 200, // Moderate limits
		customRules: {
			'/sign-in/email': { window: 10, max: 10 },
			'/sign-up': { window: 10, max: 10 },
			'/forgot-password': { window: 10, max: 10 },
		},
	},

	production: {
		enabled: true,
		window: 60,
		max: 100, // Strict limits
		customRules: {
			'/sign-in/email': { window: 10, max: 3 },
			'/sign-up': { window: 10, max: 3 },
			'/forgot-password': { window: 10, max: 3 },
		},
	},
}

/**
 * Get rate limit config based on environment
 */
export function getRateLimitConfig(nodeEnv: string = 'production') {
	const env = (nodeEnv || 'production').toLowerCase()
	return RATE_LIMIT_CONFIGS[env as keyof typeof RATE_LIMIT_CONFIGS] || RATE_LIMIT_CONFIGS.production
}

/**
 * Rate Limit Storage Options
 * Choose based on deployment architecture
 */

export const RATE_LIMIT_STORAGE_OPTIONS = {
	// Option 1: In-Memory (Default, suitable for single instance)
	memory: {
		description: 'In-memory storage (default)',
		pros: ['Fast', 'No external dependencies', 'Simple setup'],
		cons: ['Lost on restart', 'Not suitable for distributed systems', 'Memory overhead'],
		suitable: ['Development', 'Single instance deployments'],
	},

	// Option 2: Database Storage
	database: {
		description: 'Store rate limit data in database',
		pros: ['Persistent', 'Works across instances', 'Survives restarts'],
		cons: ['Slower than memory', 'Database overhead', 'Requires migration'],
		suitable: ['Production', 'Multi-instance deployments'],
		config: {
			storage: 'database',
			modelName: 'rateLimit', // Table name
		},
	},

	// Option 3: Secondary Storage (Redis)
	secondaryStorage: {
		description: 'Use configured secondary storage (Redis)',
		pros: ['Fast', 'Distributed', 'Persistent'],
		cons: ['Requires Redis setup', 'Additional infrastructure'],
		suitable: ['High-traffic production', 'Distributed systems'],
		config: {
			storage: 'secondary-storage',
		},
	},

	// Option 4: Custom Storage
	custom: {
		description: 'Implement custom storage backend',
		pros: ['Full control', 'Can integrate with existing systems'],
		cons: ['Complex implementation', 'Maintenance burden'],
		suitable: ['Advanced use cases', 'Existing infrastructure'],
		example: `
customStorage: {
	get: async (key) => {
		// Retrieve rate limit data from your backend
		return await redis.get(key)
	},
	set: async (key, value) => {
		// Store rate limit data
		await redis.set(key, value, 'EX', 3600)
	},
}
		`,
	},
}

/**
 * Rate Limit Error Handling
 * Client-side handling strategies
 */

export const RATE_LIMIT_ERROR_HANDLING = {
	// Global error handler
	globalHandler: `
import { createAuthClient } from "better-auth/client";

export const authClient = createAuthClient({
	fetchOptions: {
		onError: async (context) => {
			const { response } = context;
			if (response.status === 429) {
				const retryAfter = response.headers.get("X-Retry-After");
				console.log(\`Rate limit exceeded. Retry after \${retryAfter} seconds\`);
				
				// Show user-friendly message
				showNotification({
					type: 'warning',
					message: \`Too many attempts. Please try again in \${retryAfter} seconds.\`,
				});
			}
		},
	}
});
	`,

	// Per-request error handler
	perRequestHandler: `
await authClient.signIn.email({
	email: "user@example.com",
	password: "password",
	fetchOptions: {
		onError: async (context) => {
			const { response } = context;
			if (response.status === 429) {
				const retryAfter = response.headers.get("X-Retry-After");
				// Handle rate limit for this specific request
				await delay(parseInt(retryAfter) * 1000);
				// Retry the request
			}
		},
	}
});
	`,

	// Exponential backoff strategy
	exponentialBackoff: `
async function signInWithRetry(email, password, maxRetries = 3) {
	for (let attempt = 0; attempt < maxRetries; attempt++) {
		try {
			return await authClient.signIn.email({ email, password });
		} catch (error) {
			if (error.status === 429) {
				const retryAfter = parseInt(error.headers.get("X-Retry-After"));
				const delay = retryAfter * Math.pow(2, attempt); // Exponential backoff
				await new Promise(resolve => setTimeout(resolve, delay * 1000));
			} else {
				throw error;
			}
		}
	}
}
	`,
}
