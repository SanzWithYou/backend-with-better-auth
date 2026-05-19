import express, { Request, Response } from 'express'
import { auth } from '../lib/auth/index.js'

const router = express.Router()

/**
 * GET /api/audit-logs/me
 * Get current user's audit logs
 */
router.get('/me', async (req: Request, res: Response) => {
	try {
		const headers = new Headers()
		for (const [key, value] of Object.entries(req.headers)) {
			if (typeof value === 'string') {
				headers.set(key, value)
			}
		}

		const session = await auth.api.getSession({ headers })
		if (!session) {
			return res.status(401).json({ error: 'Unauthorized' })
		}

		const { limit = 50, offset = 0, eventType, organizationId } = req.query

		// Call the audit logs endpoint through Better Auth
		const response = await fetch(`${process.env.BETTER_AUTH_URL}/events/audit-logs`, {
			method: 'GET',
			headers: {
				'Content-Type': 'application/json',
				...Object.fromEntries(headers),
			},
			body: JSON.stringify({
				limit: Number(limit),
				offset: Number(offset),
				eventType: eventType as string | undefined,
				organizationId: organizationId as string | undefined,
			}),
		})

		const logs = await response.json()
		return res.json(logs)
	} catch (error) {
		console.error('Error fetching user audit logs:', error)
		return res.status(500).json({ error: 'Failed to fetch audit logs' })
	}
})

/**
 * GET /api/audit-logs/all
 * Get all audit logs for organizations where user is admin/owner
 */
router.get('/all', async (req: Request, res: Response) => {
	try {
		const headers = new Headers()
		for (const [key, value] of Object.entries(req.headers)) {
			if (typeof value === 'string') {
				headers.set(key, value)
			}
		}

		const session = await auth.api.getSession({ headers })
		if (!session) {
			return res.status(401).json({ error: 'Unauthorized' })
		}

		const { limit = 50, offset = 0, eventType, organizationId, userId } =
			req.query

		const response = await fetch(`${process.env.BETTER_AUTH_URL}/events/all-audit-logs`, {
			method: 'GET',
			headers: {
				'Content-Type': 'application/json',
				...Object.fromEntries(headers),
			},
			body: JSON.stringify({
				limit: Number(limit),
				offset: Number(offset),
				eventType: eventType as string | undefined,
				organizationId: organizationId as string | undefined,
				userId: userId as string | undefined,
			}),
		})

		const logs = await response.json()
		return res.json(logs)
	} catch (error) {
		console.error('Error fetching all audit logs:', error)
		return res.status(500).json({ error: 'Failed to fetch audit logs' })
	}
})

/**
 * GET /api/audit-logs/sign-ins
 * Get all sign-in events for current user
 */
router.get('/sign-ins', async (req: Request, res: Response) => {
	try {
		const headers = new Headers()
		for (const [key, value] of Object.entries(req.headers)) {
			if (typeof value === 'string') {
				headers.set(key, value)
			}
		}

		const session = await auth.api.getSession({ headers })
		if (!session) {
			return res.status(401).json({ error: 'Unauthorized' })
		}

		const response = await fetch(`${process.env.BETTER_AUTH_URL}/events/audit-logs`, {
			method: 'GET',
			headers: {
				'Content-Type': 'application/json',
				...Object.fromEntries(headers),
			},
			body: JSON.stringify({
				eventType: 'user_signed_in',
			}),
		})

		const logs = await response.json()
		return res.json(logs)
	} catch (error) {
		console.error('Error fetching sign-in logs:', error)
		return res.status(500).json({ error: 'Failed to fetch sign-in logs' })
	}
})

/**
 * GET /api/audit-logs/sign-ups
 * Get all sign-up events (admin only)
 */
router.get('/sign-ups', async (req: Request, res: Response) => {
	try {
		const headers = new Headers()
		for (const [key, value] of Object.entries(req.headers)) {
			if (typeof value === 'string') {
				headers.set(key, value)
			}
		}

		const session = await auth.api.getSession({ headers })
		if (!session) {
			return res.status(401).json({ error: 'Unauthorized' })
		}

		const response = await fetch(`${process.env.BETTER_AUTH_URL}/events/all-audit-logs`, {
			method: 'GET',
			headers: {
				'Content-Type': 'application/json',
				...Object.fromEntries(headers),
			},
			body: JSON.stringify({
				eventType: 'user_signed_up',
			}),
		})

		const logs = await response.json()
		return res.json(logs)
	} catch (error) {
		console.error('Error fetching sign-up logs:', error)
		return res.status(500).json({ error: 'Failed to fetch sign-up logs' })
	}
})

/**
 * GET /api/audit-logs/password-changes
 * Get all password change events for current user
 */
router.get('/password-changes', async (req: Request, res: Response) => {
	try {
		const headers = new Headers()
		for (const [key, value] of Object.entries(req.headers)) {
			if (typeof value === 'string') {
				headers.set(key, value)
			}
		}

		const session = await auth.api.getSession({ headers })
		if (!session) {
			return res.status(401).json({ error: 'Unauthorized' })
		}

		const response = await fetch(`${process.env.BETTER_AUTH_URL}/events/audit-logs`, {
			method: 'GET',
			headers: {
				'Content-Type': 'application/json',
				...Object.fromEntries(headers),
			},
			body: JSON.stringify({
				eventType: 'password_changed',
			}),
		})

		const logs = await response.json()
		return res.json(logs)
	} catch (error) {
		console.error('Error fetching password change logs:', error)
		return res
			.status(500)
			.json({ error: 'Failed to fetch password change logs' })
	}
})

/**
 * GET /api/audit-logs/security
 * Get all security events (admin only)
 */
router.get('/security', async (req: Request, res: Response) => {
	try {
		const headers = new Headers()
		for (const [key, value] of Object.entries(req.headers)) {
			if (typeof value === 'string') {
				headers.set(key, value)
			}
		}

		const session = await auth.api.getSession({ headers })
		if (!session) {
			return res.status(401).json({ error: 'Unauthorized' })
		}

		const securityEvents = [
			'security_blocked',
			'security_allowed',
			'security_credential_stuffing',
			'security_impossible_travel',
			'security_geo_blocked',
			'security_bot_blocked',
			'security_suspicious_ip',
			'security_velocity_exceeded',
			'security_free_trial_abuse',
			'security_compromised_password',
			'security_stale_account',
		]

		const allEvents = []

		for (const eventType of securityEvents) {
			const response = await fetch(`${process.env.BETTER_AUTH_URL}/events/all-audit-logs`, {
				method: 'GET',
				headers: {
					'Content-Type': 'application/json',
					...Object.fromEntries(headers),
				},
				body: JSON.stringify({
					eventType,
				}),
			})
			const logs = await response.json()
			allEvents.push(...(logs?.events ?? []))
		}

		return res.json({ events: allEvents, total: allEvents.length })
	} catch (error) {
		console.error('Error fetching security logs:', error)
		return res.status(500).json({ error: 'Failed to fetch security logs' })
	}
})

/**
 * GET /api/audit-logs/organization/:organizationId
 * Get organization activity logs (admin only)
 */
router.get('/organization/:organizationId', async (req: Request, res: Response) => {
	try {
		const headers = new Headers()
		for (const [key, value] of Object.entries(req.headers)) {
			if (typeof value === 'string') {
				headers.set(key, value)
			}
		}

		const session = await auth.api.getSession({ headers })
		if (!session) {
			return res.status(401).json({ error: 'Unauthorized' })
		}

		const { organizationId } = req.params
		const { limit = 50, offset = 0 } = req.query

		const response = await fetch(`${process.env.BETTER_AUTH_URL}/events/all-audit-logs`, {
			method: 'GET',
			headers: {
				'Content-Type': 'application/json',
				...Object.fromEntries(headers),
			},
			body: JSON.stringify({
				organizationId,
				limit: Number(limit),
				offset: Number(offset),
			}),
		})

		const logs = await response.json()
		return res.json(logs)
	} catch (error) {
		console.error('Error fetching organization audit logs:', error)
		return res
			.status(500)
			.json({ error: 'Failed to fetch organization audit logs' })
	}
})

/**
 * GET /api/audit-logs/user/:userId
 * Get specific user's activity across organizations (admin only)
 */
router.get('/user/:userId', async (req: Request, res: Response) => {
	try {
		const headers = new Headers()
		for (const [key, value] of Object.entries(req.headers)) {
			if (typeof value === 'string') {
				headers.set(key, value)
			}
		}

		const session = await auth.api.getSession({ headers })
		if (!session) {
			return res.status(401).json({ error: 'Unauthorized' })
		}

		const { userId } = req.params
		const { limit = 50, offset = 0 } = req.query

		const response = await fetch(`${process.env.BETTER_AUTH_URL}/events/all-audit-logs`, {
			method: 'GET',
			headers: {
				'Content-Type': 'application/json',
				...Object.fromEntries(headers),
			},
			body: JSON.stringify({
				userId,
				limit: Number(limit),
				offset: Number(offset),
			}),
		})

		const logs = await response.json()
		return res.json(logs)
	} catch (error) {
		console.error('Error fetching user audit logs:', error)
		return res.status(500).json({ error: 'Failed to fetch user audit logs' })
	}
})

export default router
