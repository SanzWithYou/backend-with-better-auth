import { Request, Response, NextFunction, Router } from 'express'

/**
 * Rate Limit Monitoring & Analytics
 * Track and analyze rate limit violations
 */

interface RateLimitEvent {
	timestamp: Date
	ip: string
	endpoint: string
	statusCode: number
	retryAfter?: number | undefined
	userAgent?: string | undefined
	userId?: string | undefined
}

interface RateLimitStats {
	totalViolations: number
	uniqueIPs: number
	violationsByEndpoint: Record<string, number>
	violationsByIP: Record<string, number>
	topAttackingIPs: Array<{ ip: string; count: number }>
	topTargetedEndpoints: Array<{ endpoint: string; count: number }>
}

/**
 * In-memory rate limit event store
 * For production, use database or time-series database
 */
class RateLimitMonitor {
	private events: RateLimitEvent[] = []
	private maxEvents = 10000 // Keep last 10k events

	/**
	 * Record a rate limit event
	 */
	recordEvent(event: RateLimitEvent): void {
		this.events.push(event)

		// Keep only recent events
		if (this.events.length > this.maxEvents) {
			this.events = this.events.slice(-this.maxEvents)
		}
	}

	/**
	 * Get statistics for the last N minutes
	 */
	getStats(minutesBack: number = 60): RateLimitStats {
		const cutoffTime = new Date(Date.now() - minutesBack * 60 * 1000)
		const recentEvents = this.events.filter((e) => e.timestamp > cutoffTime)

		const stats: RateLimitStats = {
			totalViolations: recentEvents.length,
			uniqueIPs: new Set(recentEvents.map((e) => e.ip)).size,
			violationsByEndpoint: {},
			violationsByIP: {},
			topAttackingIPs: [],
			topTargetedEndpoints: [],
		}

		// Count violations by endpoint
		for (const event of recentEvents) {
			stats.violationsByEndpoint[event.endpoint] =
				(stats.violationsByEndpoint[event.endpoint] || 0) + 1
			stats.violationsByIP[event.ip] = (stats.violationsByIP[event.ip] || 0) + 1
		}

		// Get top attacking IPs
		stats.topAttackingIPs = Object.entries(stats.violationsByIP)
			.map(([ip, count]) => ({ ip, count }))
			.sort((a, b) => b.count - a.count)
			.slice(0, 10)

		// Get top targeted endpoints
		stats.topTargetedEndpoints = Object.entries(stats.violationsByEndpoint)
			.map(([endpoint, count]) => ({ endpoint, count }))
			.sort((a, b) => b.count - a.count)
			.slice(0, 10)

		return stats
	}

	/**
	 * Detect potential attack patterns
	 */
	detectAttackPatterns(minutesBack: number = 5): {
		isAttack: boolean
		severity: 'low' | 'medium' | 'high' | 'critical'
		reason: string
		affectedIPs: string[]
	} {
		const stats = this.getStats(minutesBack)

		// Check for distributed attack (many IPs)
		if (stats.uniqueIPs > 20) {
			return {
				isAttack: true,
				severity: 'critical',
				reason: `Distributed attack detected: ${stats.uniqueIPs} unique IPs`,
				affectedIPs: stats.topAttackingIPs.map((x) => x.ip),
			}
		}

		// Check for single IP attack (many violations)
		const topIP = stats.topAttackingIPs[0]
		if (topIP && topIP.count > 50) {
			return {
				isAttack: true,
				severity: 'high',
				reason: `Single IP attack: ${topIP.ip} with ${topIP.count} violations`,
				affectedIPs: [topIP.ip],
			}
		}

		// Check for endpoint-specific attack
		const topEndpoint = stats.topTargetedEndpoints[0]
		if (topEndpoint && topEndpoint.count > 30) {
			return {
				isAttack: true,
				severity: 'medium',
				reason: `Endpoint attack: ${topEndpoint.endpoint} targeted ${topEndpoint.count} times`,
				affectedIPs: stats.topAttackingIPs.slice(0, 5).map((x) => x.ip),
			}
		}

		// Check for rapid increase
		const recentStats = this.getStats(1)
		if (recentStats.totalViolations > 20) {
			return {
				isAttack: true,
				severity: 'medium',
				reason: `Rapid rate limit violations: ${recentStats.totalViolations} in last minute`,
				affectedIPs: stats.topAttackingIPs.slice(0, 5).map((x) => x.ip),
			}
		}

		return {
			isAttack: false,
			severity: 'low',
			reason: 'No attack patterns detected',
			affectedIPs: [],
		}
	}

	/**
	 * Get events for a specific IP
	 */
	getEventsByIP(ip: string, limit: number = 100): RateLimitEvent[] {
		return this.events.filter((e) => e.ip === ip).slice(-limit)
	}

	/**
	 * Get events for a specific endpoint
	 */
	getEventsByEndpoint(endpoint: string, limit: number = 100): RateLimitEvent[] {
		return this.events.filter((e) => e.endpoint === endpoint).slice(-limit)
	}

	/**
	 * Clear old events
	 */
	clearOldEvents(minutesOld: number = 1440): number {
		const cutoffTime = new Date(Date.now() - minutesOld * 60 * 1000)
		const initialLength = this.events.length
		this.events = this.events.filter((e) => e.timestamp > cutoffTime)
		return initialLength - this.events.length
	}
}

// Global monitor instance
export const rateLimitMonitor = new RateLimitMonitor()

/**
 * Middleware to capture rate limit violations
 */
export function rateLimitMonitoringMiddleware(req: Request, res: Response, next: NextFunction) {
	const originalSend = res.send

	res.send = function (data: any) {
		// Check if this is a rate limit response (429)
		if (res.statusCode === 429) {
			const event: RateLimitEvent = {
				timestamp: new Date(),
				ip: (req as any).clientIP || req.ip || 'unknown',
				endpoint: req.path,
				statusCode: 429,
				retryAfter: parseInt(res.getHeader('X-Retry-After') as string) || undefined,
				userAgent: req.get('user-agent'),
				userId: (req as any).userId,
			}

			rateLimitMonitor.recordEvent(event)

			// Log the violation
			console.warn(`[Rate Limit] ${event.ip} -> ${event.endpoint} (Retry after: ${event.retryAfter}s)`)

			// Check for attack patterns
			const attack = rateLimitMonitor.detectAttackPatterns(5)
			if (attack.isAttack && attack.severity !== 'low') {
				console.error(`[SECURITY ALERT] ${attack.severity.toUpperCase()}: ${attack.reason}`)
			}
		}

		return originalSend.call(this, data)
	}

	next()
}

/**
 * Express routes for rate limit monitoring
 */
export function createRateLimitMonitoringRoutes() {
	const router = Router()

	/**
	 * GET /api/monitoring/rate-limits/stats
	 * Get rate limit statistics
	 */
	router.get('/stats', (req: Request, res: Response) => {
		const minutes = parseInt(req.query.minutes as string) || 60
		const stats = rateLimitMonitor.getStats(minutes)
		res.json(stats)
	})

	/**
	 * GET /api/monitoring/rate-limits/attacks
	 * Detect attack patterns
	 */
	router.get('/attacks', (req: Request, res: Response) => {
		const minutesBack = parseInt(req.query.minutesBack as string) || 5
		const attack = rateLimitMonitor.detectAttackPatterns(minutesBack)
		res.json(attack)
	})

	/**
	 * GET /api/monitoring/rate-limits/ip/:ip
	 * Get events for specific IP
	 */
	router.get('/ip/:ip', (req: Request, res: Response) => {
		const { ip } = req.params
		if (!ip || Array.isArray(ip)) {
			return res.status(400).json({ error: 'Missing or invalid IP parameter' })
		}
		const limit = parseInt(req.query.limit as string) || 100
		const events = rateLimitMonitor.getEventsByIP(ip, limit)
		res.json({ ip, count: events.length, events })
	})

	/**
	 * GET /api/monitoring/rate-limits/endpoint
	 * Get events for specific endpoint
	 */
	router.get('/endpoint', (req: Request, res: Response) => {
		const pathQuery = req.query.path
		if (!pathQuery || typeof pathQuery !== 'string') {
			return res.status(400).json({ error: 'Missing path parameter' })
		}
		const limit = parseInt(req.query.limit as string) || 100
		const events = rateLimitMonitor.getEventsByEndpoint(pathQuery, limit)
		res.json({ endpoint: pathQuery, count: events.length, events })
	})

	/**
	 * POST /api/monitoring/rate-limits/cleanup
	 * Clean up old events
	 */
	router.post('/cleanup', (req: Request, res: Response) => {
		const minutesOld = parseInt(req.body.minutesOld) || 1440
		const removed = rateLimitMonitor.clearOldEvents(minutesOld)
		res.json({ removed, message: `Removed ${removed} events older than ${minutesOld} minutes` })
	})

	return router
}

/**
 * Alert system for rate limit violations
 */
export class RateLimitAlertSystem {
	private alerts: Array<{
		timestamp: Date
		severity: string
		message: string
		data: any
	}> = []

	/**
	 * Send alert (implement with your notification system)
	 */
	async sendAlert(severity: 'low' | 'medium' | 'high' | 'critical', message: string, data: any) {
		const alert = {
			timestamp: new Date(),
			severity,
			message,
			data,
		}

		this.alerts.push(alert)

		// Log to console
		console.error(`[ALERT - ${severity.toUpperCase()}] ${message}`, data)

		// TODO: Integrate with your notification system
		// - Send email to admin
		// - Send Slack message
		// - Send PagerDuty alert
		// - Log to monitoring service
	}

	/**
	 * Get recent alerts
	 */
	getRecentAlerts(limit: number = 100) {
		return this.alerts.slice(-limit)
	}
}

export const alertSystem = new RateLimitAlertSystem()
