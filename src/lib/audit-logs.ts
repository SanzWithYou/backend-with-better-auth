/**
 * Audit logs utilities for Better Auth
 * Provides helper functions to query and paginate through audit events
 */

/**
 * Paginate through all audit logs for current user
 * Fetches events in batches of 100 until all results are retrieved
 */
export async function fetchAllUserAuditLogs(
	authClient: any,
	options?: {
		organizationId?: string
		identifier?: string
		eventType?: string
	}
) {
	const limit = 100
	let offset = 0
	const allEvents = []

	// eslint-disable-next-line no-constant-condition
	while (true) {
		const result = await authClient.dash.getAuditLogs({
			limit,
			offset,
			organizationId: options?.organizationId,
			identifier: options?.identifier,
			eventType: options?.eventType,
		})

		const events = result?.events ?? []
		allEvents.push(...events)

		if (events.length < limit) break
		offset += limit
	}

	return allEvents
}

/**
 * Paginate through all audit logs for admin organizations
 * Returns logs for organizations where user is admin/owner
 */
export async function fetchAllAdminAuditLogs(
	authClient: any,
	options?: {
		organizationId?: string
		userId?: string
		eventType?: string
		identifier?: string
	}
) {
	const limit = 100
	let offset = 0
	const allEvents = []

	// eslint-disable-next-line no-constant-condition
	while (true) {
		const result = await authClient.dash.getAllAuditLogs({
			limit,
			offset,
			organizationId: options?.organizationId,
			userId: options?.userId,
			eventType: options?.eventType,
			identifier: options?.identifier,
		})

		const events = result?.events ?? []
		allEvents.push(...events)

		if (events.length < limit) break
		offset += limit
	}

	return allEvents
}

/**
 * Get all sign-in events for current user
 */
export async function getUserSignInLogs(authClient: any) {
	return await fetchAllUserAuditLogs(authClient, {
		eventType: 'user_signed_in',
	})
}

/**
 * Get all sign-up events (admin only)
 */
export async function getSignUpLogs(authClient: any) {
	return await fetchAllAdminAuditLogs(authClient, {
		eventType: 'user_signed_up',
	})
}

/**
 * Get all password change events for current user
 */
export async function getUserPasswordChangeLogs(authClient: any) {
	return await fetchAllUserAuditLogs(authClient, {
		eventType: 'password_changed',
	})
}

/**
 * Get all security events (admin only)
 */
export async function getSecurityEventLogs(authClient: any) {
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
		const events = await fetchAllAdminAuditLogs(authClient, {
			eventType,
		})
		allEvents.push(...events)
	}

	return allEvents
}

/**
 * Get organization activity logs (admin only)
 */
export async function getOrganizationActivityLogs(
	authClient: any,
	organizationId: string
) {
	return await fetchAllAdminAuditLogs(authClient, {
		organizationId,
	})
}

/**
 * Get specific user's activity across organizations (admin only)
 */
export async function getUserActivityLogs(authClient: any, userId: string) {
	return await fetchAllAdminAuditLogs(authClient, {
		userId,
	})
}
