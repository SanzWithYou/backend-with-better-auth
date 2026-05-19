/**
 * IP Address Configuration for Better Auth
 * Supports multiple deployment platforms: Nginx, Vercel, Cloudflare, AWS, Generic
 */

export type DeploymentPlatform = 'nginx' | 'vercel' | 'cloudflare' | 'aws' | 'generic'

interface IPAddressConfig {
	ipAddressHeaders: string[]
	ipv6Subnet?: number
}

/**
 * Get IP address headers based on deployment platform
 * @param platform - The deployment platform
 * @returns IP address configuration
 */
export function getIPAddressConfig(platform: DeploymentPlatform): IPAddressConfig {
	const configs: Record<DeploymentPlatform, IPAddressConfig> = {
		// Nginx: Uses x-real-ip header set by proxy_set_header
		nginx: {
			ipAddressHeaders: ['x-real-ip', 'x-forwarded-for'],
			ipv6Subnet: 64,
		},

		// Vercel: Uses x-vercel-forwarded-for header
		vercel: {
			ipAddressHeaders: ['x-vercel-forwarded-for', 'x-forwarded-for'],
			ipv6Subnet: 64,
		},

		// Cloudflare: Uses cf-connecting-ip header
		cloudflare: {
			ipAddressHeaders: ['cf-connecting-ip', 'x-forwarded-for'],
			ipv6Subnet: 64,
		},

		// AWS (ALB/NLB): Uses x-forwarded-for header
		aws: {
			ipAddressHeaders: ['x-forwarded-for'],
			ipv6Subnet: 64,
		},

		// Generic: Standard x-forwarded-for header
		generic: {
			ipAddressHeaders: ['x-forwarded-for'],
			ipv6Subnet: 64,
		},
	}

	return configs[platform]
}

/**
 * Detect deployment platform from environment variables
 * @returns Detected platform or 'generic' as fallback
 */
export function detectDeploymentPlatform(): DeploymentPlatform {
	// Vercel detection
	if (process.env.VERCEL === '1' || process.env.VERCEL_ENV) {
		return 'vercel'
	}

	// Cloudflare detection
	if (process.env.CF_PAGES === '1' || process.env.CLOUDFLARE_ENVIRONMENT_ID) {
		return 'cloudflare'
	}

	// AWS detection
	if (process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.AWS_REGION) {
		return 'aws'
	}

	// Nginx detection (custom environment variable)
	if (process.env.DEPLOYMENT_PLATFORM === 'nginx') {
		return 'nginx'
	}

	// Default to generic
	return (process.env.DEPLOYMENT_PLATFORM as DeploymentPlatform) || 'generic'
}

/**
 * Get IP address configuration based on environment
 * Automatically detects platform or uses explicit configuration
 * @returns IP address configuration for Better Auth
 */
export function getIPAddressConfigFromEnv(): IPAddressConfig {
	const platform = detectDeploymentPlatform()
	const config = getIPAddressConfig(platform)

	console.log(`[IP Config] Detected deployment platform: ${platform}`)
	console.log(`[IP Config] Using IP headers: ${config.ipAddressHeaders.join(', ')}`)
	console.log(`[IP Config] IPv6 subnet: /${config.ipv6Subnet}`)

	return config
}

/**
 * Extract client IP from request headers
 * Useful for logging and debugging
 * @param headers - Request headers
 * @param platform - Deployment platform
 * @returns Client IP address or 'unknown'
 */
export function extractClientIP(
	headers: Record<string, string | string[] | undefined>,
	platform: DeploymentPlatform = 'generic',
): string {
	const config = getIPAddressConfig(platform)

	for (const header of config.ipAddressHeaders) {
		const value = headers[header.toLowerCase()]
		if (!value) continue

		// Handle array of values
		const ipString = Array.isArray(value) ? value[0] : value
		if (!ipString) continue

		// Extract first IP if comma-separated
		const firstIP = ipString.split(',')[0]?.trim()
		if (firstIP && isValidIP(firstIP)) {
			return firstIP
		}
	}

	return 'unknown'
}

/**
 * Validate IP address format
 * @param ip - IP address to validate
 * @returns true if valid IPv4 or IPv6
 */
export function isValidIP(ip: string): boolean {
	// IPv4 validation
	const ipv4Regex =
		/^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/
	if (ipv4Regex.test(ip)) {
		return true
	}

	// IPv6 validation (simplified)
	const ipv6Regex =
		/^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4})$/
	if (ipv6Regex.test(ip)) {
		return true
	}

	return false
}

/**
 * Normalize IPv6 address to prevent bypass attacks
 * Converts different representations to canonical form
 * @param ip - IPv6 address
 * @returns Normalized IPv6 address
 */
export function normalizeIPv6(ip: string): string {
	// Handle IPv4-mapped IPv6 addresses (::ffff:192.0.2.1)
	if (ip.startsWith('::ffff:')) {
		const ipv4 = ip.substring(7)
		if (isValidIP(ipv4)) {
			return ipv4
		}
	}

	// For other IPv6 addresses, return as-is
	// (Full normalization would require a library like 'ipaddr.js')
	return ip
}

/**
 * Get IPv6 subnet from address
 * @param ip - IPv6 address
 * @param subnetPrefix - Subnet prefix length (default 64)
 * @returns IPv6 subnet
 */
export function getIPv6Subnet(ip: string, subnetPrefix: number = 64): string {
	// Simplified implementation
	// For production, use a library like 'ipaddr.js'
	if (!ip.includes(':')) {
		return ip // Not IPv6
	}

	// This is a simplified version - production should use proper IPv6 parsing
	const parts = ip.split(':')
	const groupsToKeep = Math.ceil(subnetPrefix / 16)
	return parts.slice(0, groupsToKeep).join(':') + '::'
}

/**
 * Validate IPv6 subnet configuration
 * @param subnet - Subnet prefix length
 * @returns true if valid
 */
export function isValidIPv6Subnet(subnet: number): boolean {
	return subnet >= 0 && subnet <= 128
}
