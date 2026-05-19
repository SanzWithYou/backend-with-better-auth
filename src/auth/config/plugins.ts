import { dash } from '@better-auth/infra'
import { sentinel } from '@better-auth/infra'
import { emailOTP } from 'better-auth/plugins'

import { env } from '../../config/env.js'

/**
 * Sentinel security configuration
 * Provides comprehensive security and abuse protection
 */
function getSentinelConfig() {
	if (!env.BETTER_AUTH_API_KEY) {
		return null
	}

	return {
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
}

/**
 * Create Better Auth plugins
 * Includes dashboard, security, and email OTP plugins
 */
export function createAuthPlugins() {
	const sentinelConfig = getSentinelConfig()

	return [
		// Dashboard plugin for analytics and monitoring
		dash(),

		// Sentinel security plugin (if API key is configured)
		...(sentinelConfig ? [sentinel(sentinelConfig)] : []),

		// Email OTP plugin for passwordless authentication
		emailOTP({
			// Use hashed storage for OTPs to prevent plaintext exposure in database breaches
			storeOTP: 'hashed',
			async sendVerificationOTP({ email, otp, type }) {
				console.log(`[OTP] Sending ${type} OTP to ${email}`)
				console.log({
					email,
					otp,
					type,
				})
			},
		}),
	]
}
