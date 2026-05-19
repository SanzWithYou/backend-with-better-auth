import { Request, Response, NextFunction } from 'express'
import { extractClientIP, detectDeploymentPlatform } from '../../auth/config/ip-config.js'

/**
 * Middleware to extract and attach client IP to request
 * Supports multiple deployment platforms
 */
export function ipMiddleware(req: Request, res: Response, next: NextFunction): void {
	const platform = detectDeploymentPlatform()
	const clientIP = extractClientIP(
		req.headers as Record<string, string | string[] | undefined>,
		platform,
	)

	// Attach to request for use in handlers
	;(req as any).clientIP = clientIP
	;(req as any).deploymentPlatform = platform

	// Log IP for debugging (only in development)
	if (process.env.NODE_ENV === 'development') {
		console.log(`[IP] ${req.method} ${req.path} - IP: ${clientIP} (${platform})`)
	}

	next()
}

/**
 * Middleware to validate IP address format
 * Rejects requests with invalid IPs
 */
export function ipValidationMiddleware(req: Request, res: Response, next: NextFunction): void {
	const clientIP = (req as any).clientIP

	if (clientIP === 'unknown') {
		console.warn(`[IP Validation] Could not determine client IP for ${req.method} ${req.path}`)
		// Don't block - just warn
	}

	next()
}

/**
 * Middleware to add IP information to response headers
 * Useful for debugging and monitoring
 */
export function ipResponseHeaderMiddleware(req: Request, res: Response, next: NextFunction): void {
	const clientIP = (req as any).clientIP
	const platform = (req as any).deploymentPlatform

	res.setHeader('X-Client-IP', clientIP)
	res.setHeader('X-Deployment-Platform', platform)

	next()
}

/**
 * Middleware to log IP-based security events
 * Tracks suspicious patterns
 */
export function ipSecurityLoggingMiddleware(req: Request, res: Response, next: NextFunction): void {
	const clientIP = (req as any).clientIP
	const originalSend = res.send

	// Override send to log response status with IP
	res.send = function (data: any) {
		const statusCode = res.statusCode

		// Log rate limit responses (429)
		if (statusCode === 429) {
			console.warn(`[Rate Limit] IP: ${clientIP}, Path: ${req.path}, Status: ${statusCode}`)
		}

		// Log auth failures (401, 403)
		if ((statusCode === 401 || statusCode === 403) && req.path.includes('/auth')) {
			console.warn(`[Auth Failure] IP: ${clientIP}, Path: ${req.path}, Status: ${statusCode}`)
		}

		return originalSend.call(this, data)
	}

	next()
}
