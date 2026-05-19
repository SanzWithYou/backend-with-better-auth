import express, { Request, Response } from 'express'
import { auth } from '../lib/auth/index.js'

const router = express.Router()

/**
 * GET /api/security/events
 * Get security events for current user
 */
router.get('/events', async (req: Request, res: Response) => {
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

		const { limit = 50, offset = 0 } = req.query

		// Fetch security events from audit logs
		const response = await fetch(`${process.env.BETTER_AUTH_URL}/events/audit-logs`, {
			method: 'GET',
			headers: {
				'Content-Type': 'application/json',
				...Object.fromEntries(headers),
			},
			body: JSON.stringify({
				limit: Number(limit),
				offset: Number(offset),
				eventType: 'security_%', // Match all security events
			}),
		})

		const events = await response.json()
		return res.json(events)
	} catch (error) {
		console.error('Error fetching security events:', error)
		return res.status(500).json({ error: 'Failed to fetch security events' })
	}
})

/**
 * GET /api/security/threats
 * Get active threats and blocked requests
 */
router.get('/threats', async (req: Request, res: Response) => {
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

		const threatTypes = [
			'security_blocked',
			'security_credential_stuffing',
			'security_impossible_travel',
			'security_geo_blocked',
			'security_bot_blocked',
			'security_suspicious_ip',
			'security_velocity_exceeded',
			'security_free_trial_abuse',
			'security_compromised_password',
		]

		const allThreats = []

		for (const threatType of threatTypes) {
			const response = await fetch(`${process.env.BETTER_AUTH_URL}/events/all-audit-logs`, {
				method: 'GET',
				headers: {
					'Content-Type': 'application/json',
					...Object.fromEntries(headers),
				},
				body: JSON.stringify({
					eventType: threatType,
					limit: 100,
				}),
			})

			const threats = await response.json()
			allThreats.push(...(threats?.events ?? []))
		}

		// Sort by most recent
		allThreats.sort(
			(a, b) =>
				new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
		)

		return res.json({
			threats: allThreats.slice(0, 100),
			total: allThreats.length,
		})
	} catch (error) {
		console.error('Error fetching threats:', error)
		return res.status(500).json({ error: 'Failed to fetch threats' })
	}
})

/**
 * GET /api/security/summary
 * Get security summary and statistics
 */
router.get('/summary', async (req: Request, res: Response) => {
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

		const eventTypes = [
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

		const summary: Record<string, number> = {}

		for (const eventType of eventTypes) {
			const response = await fetch(`${process.env.BETTER_AUTH_URL}/events/all-audit-logs`, {
				method: 'GET',
				headers: {
					'Content-Type': 'application/json',
					...Object.fromEntries(headers),
				},
				body: JSON.stringify({
					eventType,
					limit: 1,
				}),
			})

			const data = await response.json()
			summary[eventType] = data?.total ?? 0
		}

		const totalBlocked = summary['security_blocked'] ?? 0
		const totalAllowed = summary['security_allowed'] ?? 0
		const totalThreats = Object.values(summary).reduce((a, b) => a + b, 0)

		return res.json({
			summary,
			stats: {
				totalBlocked,
				totalAllowed,
				totalThreats,
				blockRate: totalBlocked + totalAllowed > 0 
					? (totalBlocked / (totalBlocked + totalAllowed) * 100).toFixed(2) + '%'
					: '0%',
			},
		})
	} catch (error) {
		console.error('Error fetching security summary:', error)
		return res.status(500).json({ error: 'Failed to fetch security summary' })
	}
})

/**
 * GET /api/security/credential-stuffing
 * Get credential stuffing attempts
 */
router.get('/credential-stuffing', async (req: Request, res: Response) => {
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
				eventType: 'security_credential_stuffing',
				limit: 100,
			}),
		})

		const events = await response.json()
		return res.json(events)
	} catch (error) {
		console.error('Error fetching credential stuffing events:', error)
		return res.status(500).json({ error: 'Failed to fetch credential stuffing events' })
	}
})

/**
 * GET /api/security/impossible-travel
 * Get impossible travel detections
 */
router.get('/impossible-travel', async (req: Request, res: Response) => {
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
				eventType: 'security_impossible_travel',
				limit: 100,
			}),
		})

		const events = await response.json()
		return res.json(events)
	} catch (error) {
		console.error('Error fetching impossible travel events:', error)
		return res.status(500).json({ error: 'Failed to fetch impossible travel events' })
	}
})

/**
 * GET /api/security/free-trial-abuse
 * Get free trial abuse attempts
 */
router.get('/free-trial-abuse', async (req: Request, res: Response) => {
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
				eventType: 'security_free_trial_abuse',
				limit: 100,
			}),
		})

		const events = await response.json()
		return res.json(events)
	} catch (error) {
		console.error('Error fetching free trial abuse events:', error)
		return res.status(500).json({ error: 'Failed to fetch free trial abuse events' })
	}
})

/**
 * GET /api/security/stale-accounts
 * Get stale account reactivations
 */
router.get('/stale-accounts', async (req: Request, res: Response) => {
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
				eventType: 'security_stale_account',
				limit: 100,
			}),
		})

		const events = await response.json()
		return res.json(events)
	} catch (error) {
		console.error('Error fetching stale account events:', error)
		return res.status(500).json({ error: 'Failed to fetch stale account events' })
	}
})

export default router
