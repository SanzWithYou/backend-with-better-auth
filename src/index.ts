import express from 'express'
import { toNodeHandler } from 'better-auth/node'

import { auth } from './auth/config/index.js'
import { checkDatabaseHealth } from './database/index.js'
import { env, validateEnv } from './config/env.js'
import {
	ipMiddleware,
	ipValidationMiddleware,
	ipResponseHeaderMiddleware,
	ipSecurityLoggingMiddleware,
} from './common/middleware/ip.js'

/**
 * Initialize Express application
 */
const app = express()

/**
 * Middleware setup
 */
app.use(express.json())

// IP Address Detection Middleware (must be early in chain)
app.use(ipMiddleware)
app.use(ipValidationMiddleware)
app.use(ipResponseHeaderMiddleware)
app.use(ipSecurityLoggingMiddleware)

/**
 * Routes
 */

// Better Auth routes
app.use('/api/auth/*splat', toNodeHandler(auth))

// Health check endpoint
app.get('/health', async (req, res) => {
	const dbHealthy = await checkDatabaseHealth()

	if (!dbHealthy) {
		return res.status(503).json({
			status: 'unhealthy',
			message: 'Database connection failed',
		})
	}

	res.json({
		status: 'healthy',
		timestamp: new Date().toISOString(),
	})
})

// Get current session
app.get('/me', async (req, res) => {
	const headers = new Headers()

	for (const [key, value] of Object.entries(req.headers)) {
		if (typeof value === 'string') {
			headers.set(key, value)
		}
	}

	const session = await auth.api.getSession({
		headers,
	})

	if (!session) {
		return res.status(401).json({
			message: 'Unauthorized',
		})
	}

	return res.json(session)
})

// IP Debug endpoint (development only)
app.get('/api/debug/ip', (req, res) => {
	if (process.env.NODE_ENV !== 'development') {
		return res.status(403).json({ error: 'Not available in production' })
	}

	res.json({
		clientIP: (req as any).clientIP,
		deploymentPlatform: (req as any).deploymentPlatform,
		headers: {
			'x-forwarded-for': req.headers['x-forwarded-for'],
			'x-real-ip': req.headers['x-real-ip'],
			'x-vercel-forwarded-for': req.headers['x-vercel-forwarded-for'],
			'cf-connecting-ip': req.headers['cf-connecting-ip'],
		},
	})
})

/**
 * Error handling
 */
app.use(
	(
		err: any,
		req: express.Request,
		res: express.Response,
		_next: express.NextFunction
	) => {
		console.error('[Error]', err)

		res.status(err.status || 500).json({
			error: err.message || 'Internal server error',
			...(env.NODE_ENV === 'development' && { stack: err.stack }),
		})
	}
)

/**
 * Start server
 */
async function startServer() {
	try {
		// Validate environment
		validateEnv()

		// Check database connection
		const dbHealthy = await checkDatabaseHealth()
		if (!dbHealthy) {
			throw new Error('Failed to connect to database')
		}

		// Start listening
		app.listen(env.PORT, () => {
			console.log(`[Server] Running on port ${env.PORT}`)
			console.log(`[Environment] ${env.NODE_ENV}`)
			console.log(`[App Name] ${env.APP_NAME}`)
		})
	} catch (error) {
		console.error('[Startup Error]', error)
		process.exit(1)
	}
}

startServer()

export default app
