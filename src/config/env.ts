import 'dotenv/config'

/**
 * Get required environment variable
 * Throws error if not found
 */
function getEnv(key: string): string {
	const value = process.env[key]

	if (!value) {
		throw new Error(`Missing environment variable: ${key}`)
	}

	return value
}

/**
 * Get optional environment variable with fallback
 */
function getOptionalEnv(key: string, fallback: string): string {
	return process.env[key] ?? fallback
}

/**
 * Environment configuration
 * Centralized configuration management for the application
 */
export const env = {
	// Node environment
	NODE_ENV: (process.env.NODE_ENV ?? 'development') as 'development' | 'production' | 'test',
	PORT: Number(process.env.PORT ?? 3000),

	// Database configuration
	DB_HOST: getEnv('DB_HOST'),
	DB_PORT: Number(getEnv('DB_PORT')),
	DB_USER: getEnv('DB_USER'),
	DB_PASSWORD: getEnv('DB_PASSWORD'),
	DB_NAME: getEnv('DB_NAME'),

	// Better Auth configuration
	BETTER_AUTH_SECRET: getEnv('BETTER_AUTH_SECRET'),
	BETTER_AUTH_URL: getEnv('BETTER_AUTH_URL'),
	APP_NAME: getOptionalEnv('APP_NAME', 'My App'),

	// Better Auth Infrastructure (Sentinel & Dashboard)
	BETTER_AUTH_API_KEY: process.env.BETTER_AUTH_API_KEY,
	BETTER_AUTH_KV_URL: process.env.BETTER_AUTH_KV_URL,

	// Admin configuration
	ADMIN_EMAIL: getOptionalEnv('ADMIN_EMAIL', 'admin@example.com'),

	// Deployment platform
	DEPLOYMENT_PLATFORM: process.env.DEPLOYMENT_PLATFORM as
		| 'nginx'
		| 'vercel'
		| 'cloudflare'
		| 'aws'
		| 'generic'
		| undefined,
} as const

/**
 * Validate environment configuration
 * Ensures all required variables are set
 */
export function validateEnv(): void {
	const required = [
		'DB_HOST',
		'DB_PORT',
		'DB_USER',
		'DB_PASSWORD',
		'DB_NAME',
		'BETTER_AUTH_SECRET',
		'BETTER_AUTH_URL',
	]

	const missing = required.filter((key) => !process.env[key])

	if (missing.length > 0) {
		throw new Error(`Missing required environment variables: ${missing.join(', ')}`)
	}
}
