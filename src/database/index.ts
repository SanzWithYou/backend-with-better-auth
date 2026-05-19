import mysql from 'mysql2/promise'
import { drizzle } from 'drizzle-orm/mysql2'

import { env } from '../config/env.js'
import * as schema from './schema/index.js'

/**
 * Create MySQL connection pool
 * Reuses connections for better performance
 */
const pool = mysql.createPool({
	host: env.DB_HOST,
	port: env.DB_PORT,
	user: env.DB_USER,
	password: env.DB_PASSWORD,
	database: env.DB_NAME,
	connectionLimit: 10,
	waitForConnections: true,
	queueLimit: 0,
})

/**
 * Drizzle ORM instance with schema
 * Includes all relations for experimental joins support
 */
export const db = drizzle({
	client: pool,
	schema,
	mode: 'default',
})

/**
 * Health check for database connection
 */
export async function checkDatabaseHealth(): Promise<boolean> {
	try {
		const connection = await pool.getConnection()
		await connection.ping()
		connection.release()
		return true
	} catch (error) {
		console.error('[Database] Health check failed:', error)
		return false
	}
}

export type Database = typeof db
