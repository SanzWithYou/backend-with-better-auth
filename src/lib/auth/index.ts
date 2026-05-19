import { betterAuth } from 'better-auth'
import { dash } from '@better-auth/infra'
import { sentinel } from '@better-auth/infra'

import { drizzleAdapter } from 'better-auth/adapters/drizzle'

import { db } from '../../db/index.js'

import { env } from '../../config/env.js'
import { emailOTP } from 'better-auth/plugins'
import { getIPAddressConfigFromEnv } from '../ip-config.js'

const sentinelConfig = env.BETTER_AUTH_API_KEY
	? {
			apiKey: env.BETTER_AUTH_API_KEY,
			...(env.BETTER_AUTH_KV_URL && { kvUrl: env.BETTER_AUTH_KV_URL }),
			security: {
				// Credential Stuffing Protection
				credentialStuffing: {
					enabled: true,
					thresholds: {
						challenge: 3,
						block: 5,
					},
					windowSeconds: 3600,
					cooldownSeconds: 900,
				},

				// Impossible Travel Detection
				impossibleTravel: {
					enabled: true,
					maxSpeedKmh: 1000,
					action: 'challenge' as const,
				},

				// Compromised Password Detection
				compromisedPassword: {
					enabled: true,
					action: 'block' as const,
					minBreachCount: 1,
				},

				// Email Validation
				emailValidation: {
					enabled: true,
					strictness: 'medium' as const,
					action: 'block' as const,
				},

				// Email Normalization
				emailNormalization: {
					enabled: true,
				},

				// Free Trial Abuse Prevention
				freeTrialAbuse: {
					enabled: true,
					thresholds: {
						challenge: 2,
						block: 3,
					},
					maxAccountsPerVisitor: 3,
					action: 'block' as const,
				},

				// Velocity / Rate Limiting
				velocity: {
					enabled: true,
					thresholds: {
						challenge: 10,
						block: 20,
					},
					maxSignupsPerVisitor: 5,
					maxPasswordResetsPerIp: 10,
					maxSignInsPerIp: 50,
					windowSeconds: 3600,
					action: 'challenge' as const,
				},

				// Bot Blocking
				botBlocking: {
					action: 'challenge' as const,
				},

				// Suspicious IP Detection
				suspiciousIpBlocking: {
					action: 'block' as const,
				},

				// Stale Account Monitoring
				staleUsers: {
					enabled: true,
					staleDays: 90,
					action: 'log' as const,
					notifyUser: true,
					notifyAdmin: true,
					adminEmail: env.ADMIN_EMAIL,
				},

				// Challenge Difficulty
				challengeDifficulty: 18,
			},
		}
	: null

// Get IP address configuration based on deployment platform
const ipConfig = getIPAddressConfigFromEnv()

export const auth = betterAuth({
	database: drizzleAdapter(db, {
		provider: 'mysql',
	}),

	secret: env.BETTER_AUTH_SECRET,

	baseURL: env.BETTER_AUTH_URL,

	appName: env.APP_NAME,

	trustedOrigins: ['http://localhost:3000'],

	methods: ['GET', 'POST', 'PUT', 'DELETE'],

	credentials: true,

	// Enable experimental joins for 2x-3x performance improvement
	experimental: {
		joins: true,
	},

	// IP Address Configuration for Rate Limiting
	advanced: {
		ipAddress: {
			ipAddressHeaders: ipConfig.ipAddressHeaders,
			...(ipConfig.ipv6Subnet && { ipv6Subnet: ipConfig.ipv6Subnet }),
		},
	},

	// Rate Limiting Configuration
	rateLimit: {
		enabled: env.NODE_ENV === 'production',
		window: 60,
		max: 100,
		customRules: {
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
		},
	},

	plugins: [
		dash(),
		...(sentinelConfig ? [sentinel(sentinelConfig)] : []),
		emailOTP({
			// Use hashed storage for OTPs to prevent plaintext exposure in database breaches
			storeOTP: 'hashed',
			async sendVerificationOTP({ email, otp, type }) {
				console.log(`send otp`)
				console.log({
					email,
					otp,
					type,
				})
			},
		}),
	],

	emailAndPassword: {
		enabled: true,

		async sendResetPassword({ user, url, token }) {
			console.log({ user, url, token })
		},
	},
})
