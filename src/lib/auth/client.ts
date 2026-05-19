import { createAuthClient } from 'better-auth/client'
import { dashClient } from '@better-auth/infra/client'
import { sentinelClient } from '@better-auth/infra/client'

/**
 * Better Auth client with Sentinel security and audit logging
 * Includes:
 * - Sentinel: Device fingerprinting, PoW challenge solving, security tracking
 * - Dash: Audit log collection
 */
export const authClient = createAuthClient({
	baseURL: typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000',
	plugins: [
		dashClient() as any,
		sentinelClient({
			autoSolveChallenge: true,
			kvTimeout: 1000,
		}) as any,
	],
})
