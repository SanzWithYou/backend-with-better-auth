/**
 * Rate Limiting Analysis & Configuration
 * Comprehensive guide for Better Auth rate limiting implementation
 */

/**
 * PROBLEM ANALYSIS
 * ================
 * 
 * Without proper rate limiting, applications face:
 * 1. Brute Force Attacks - Attackers try multiple password combinations
 * 2. DDoS Attacks - Overwhelming requests exhaust server resources
 * 3. API Abuse - Scrapers or bots consume excessive bandwidth
 * 4. Account Enumeration - Attackers discover valid usernames
 * 5. Resource Exhaustion - Database and memory overload
 * 6. Service Degradation - Legitimate users experience slowdowns
 */

/**
 * CURRENT IMPLEMENTATION ANALYSIS
 * ================================
 */

export const CURRENT_RATE_LIMIT_CONFIG = {
	// Global Settings
	enabled: true, // Only in production
	window: 60, // 60 second window
	max: 100, // 100 requests per window

	// Custom Rules (Stricter for sensitive endpoints)
	customRules: {
		'/sign-in/email': {
			window: 10,
			max: 3, // 3 attempts per 10 seconds
		},
		'/sign-up': {
			window: 10,
			max: 3,
		},
		'/forgot-password': {
			window: 10,
			max: 3,
		},
	},
}

/**
 * RISK ASSESSMENT
 * ===============
 */

export const RISK_ASSESSMENT = {
	// Current Risks
	risks: [
		{
			severity: 'HIGH',
			issue: 'Rate limiting only enabled in production',
			impact: 'Development/staging environments vulnerable to testing attacks',
			mitigation: 'Enable in all environments, adjust thresholds per environment',
		},
		{
			severity: 'MEDIUM',
			issue: 'Limited endpoint coverage',
			impact: 'Other sensitive endpoints (2FA, email verification) not protected',
			mitigation: 'Add rules for all authentication endpoints',
		},
		{
			severity: 'MEDIUM',
			issue: 'No distributed rate limiting',
			impact: 'In-memory storage fails in multi-instance deployments',
			mitigation: 'Use database or Redis for rate limit storage',
		},
		{
			severity: 'LOW',
			issue: 'No custom storage backend',
			impact: 'Cannot integrate with existing rate limiting infrastructure',
			mitigation: 'Implement custom storage adapter if needed',
		},
	],

	// Strengths
	strengths: [
		'IP address detection configured for multiple platforms',
		'IPv6 support with subnet-based rate limiting',
		'Custom rules for sensitive endpoints',
		'Sentinel plugin provides additional velocity checks',
		'Proper error handling with X-Retry-After header',
	],
}

/**
 * RECOMMENDED RATE LIMIT RULES
 * =============================
 */

export const RECOMMENDED_RATE_LIMITS = {
	// Authentication Endpoints (Highest Priority)
	authentication: {
		'/sign-in/email': {
			window: 10,
			max: 3,
			description: 'Email sign-in attempts',
		},
		'/sign-in/password': {
			window: 10,
			max: 3,
			description: 'Password sign-in attempts',
		},
		'/sign-up': {
			window: 10,
			max: 3,
			description: 'Account registration',
		},
		'/forgot-password': {
			window: 10,
			max: 3,
			description: 'Password reset requests',
		},
		'/reset-password': {
			window: 10,
			max: 3,
			description: 'Password reset confirmation',
		},
	},

	// Verification Endpoints (High Priority)
	verification: {
		'/verify-email': {
			window: 10,
			max: 5,
			description: 'Email verification attempts',
		},
		'/resend-verification-email': {
			window: 60,
			max: 3,
			description: 'Resend verification email',
		},
		'/two-factor/verify': {
			window: 10,
			max: 3,
			description: '2FA code verification',
		},
	},

	// Account Management (Medium Priority)
	accountManagement: {
		'/change-password': {
			window: 60,
			max: 5,
			description: 'Password change requests',
		},
		'/change-email': {
			window: 60,
			max: 3,
			description: 'Email change requests',
		},
		'/delete-account': {
			window: 60,
			max: 1,
			description: 'Account deletion (most restrictive)',
		},
	},

	// OAuth & Social (Medium Priority)
	oauth: {
		'/oauth/authorize': {
			window: 60,
			max: 10,
			description: 'OAuth authorization requests',
		},
		'/oauth/callback': {
			window: 60,
			max: 10,
			description: 'OAuth callback handling',
		},
	},

	// General API (Low Priority)
	general: {
		'/get-session': false, // Disable rate limiting for session checks
		'/list-accounts': {
			window: 60,
			max: 30,
			description: 'List linked accounts',
		},
	},
}

/**
 * BEST PRACTICES
 * ==============
 */

export const BEST_PRACTICES = [
	{
		category: 'Configuration',
		practices: [
			'Enable rate limiting in all environments (adjust thresholds)',
			'Use stricter limits for sensitive operations (auth, password reset)',
			'Use looser limits for read-only operations (get-session)',
			'Implement progressive delays (challenge before block)',
			'Use database storage for distributed deployments',
		],
	},
	{
		category: 'Monitoring',
		practices: [
			'Log all rate limit violations with IP and endpoint',
			'Track patterns to identify attack campaigns',
			'Alert on unusual spike in rate limit hits',
			'Monitor X-Retry-After header responses',
			'Analyze rate limit data for tuning',
		],
	},
	{
		category: 'User Experience',
		practices: [
			'Provide clear error messages with retry timing',
			'Implement exponential backoff on client side',
			'Show remaining attempts before lockout',
			'Offer alternative verification methods',
			'Whitelist trusted IPs/devices if applicable',
		],
	},
	{
		category: 'Security',
		practices: [
			'Combine rate limiting with other security measures',
			'Use IP-based rate limiting (not user-based alone)',
			'Implement CAPTCHA after rate limit threshold',
			'Block IPs with excessive violations',
			'Monitor for distributed attacks (multiple IPs)',
		],
	},
	{
		category: 'Infrastructure',
		practices: [
			'Use Redis or database for rate limit storage',
			'Ensure rate limit data persists across restarts',
			'Synchronize rate limits across multiple instances',
			'Monitor storage backend performance',
			'Plan for cleanup of expired rate limit entries',
		],
	},
]

/**
 * IMPLEMENTATION ROADMAP
 * ======================
 */

export const IMPLEMENTATION_ROADMAP = [
	{
		phase: 'Phase 1: Foundation',
		steps: [
			'Enable rate limiting in all environments',
			'Configure IP address headers correctly',
			'Add comprehensive custom rules',
			'Test rate limit responses',
		],
		timeline: '1-2 days',
	},
	{
		phase: 'Phase 2: Monitoring',
		steps: [
			'Implement rate limit logging',
			'Create monitoring dashboard',
			'Set up alerts for violations',
			'Analyze patterns',
		],
		timeline: '2-3 days',
	},
	{
		phase: 'Phase 3: Storage',
		steps: [
			'Migrate from in-memory to database storage',
			'Test with multiple instances',
			'Verify data persistence',
			'Performance testing',
		],
		timeline: '3-5 days',
	},
	{
		phase: 'Phase 4: Optimization',
		steps: [
			'Tune thresholds based on data',
			'Implement progressive challenges',
			'Add whitelist/bypass mechanisms',
			'Production deployment',
		],
		timeline: '5-7 days',
	},
]

/**
 * POTENTIAL ATTACK VECTORS & MITIGATIONS
 * =======================================
 */

export const ATTACK_VECTORS = [
	{
		attack: 'Brute Force Attack',
		description: 'Attacker tries multiple passwords for known username',
		mitigation: [
			'Strict rate limits on /sign-in/email (3 per 10s)',
			'Progressive challenges after threshold',
			'Account lockout after repeated failures',
			'Sentinel credential stuffing detection',
		],
	},
	{
		attack: 'Account Enumeration',
		description: 'Attacker discovers valid usernames via response timing',
		mitigation: [
			'Same response time for valid/invalid users',
			'Rate limit /forgot-password endpoint',
			'Sentinel email validation',
			'Monitor for enumeration patterns',
		],
	},
	{
		attack: 'Distributed Brute Force',
		description: 'Multiple IPs attack simultaneously',
		mitigation: [
			'Monitor for coordinated attacks',
			'Implement CAPTCHA after threshold',
			'Block suspicious IP ranges',
			'Sentinel bot detection',
		],
	},
	{
		attack: 'Credential Stuffing',
		description: 'Attacker uses leaked credentials from other services',
		mitigation: [
			'Sentinel credential stuffing detection',
			'Rate limiting on sign-in',
			'Compromised password detection',
			'Require 2FA for accounts',
		],
	},
	{
		attack: 'DDoS Attack',
		description: 'Overwhelming requests exhaust resources',
		mitigation: [
			'Global rate limit (100 per 60s)',
			'Database storage for persistence',
			'CDN/WAF for DDoS protection',
			'Sentinel bot blocking',
		],
	},
	{
		attack: 'API Scraping',
		description: 'Bots extract data via API calls',
		mitigation: [
			'Rate limit read endpoints',
			'Disable rate limiting for get-session',
			'Sentinel bot detection',
			'Monitor for scraping patterns',
		],
	},
]

/**
 * TESTING STRATEGY
 * ================
 */

export const TESTING_STRATEGY = {
	unitTests: [
		'Verify rate limit calculation',
		'Test IP extraction from headers',
		'Validate custom rule matching',
		'Test IPv6 subnet normalization',
	],
	integrationTests: [
		'Test rate limit enforcement',
		'Verify X-Retry-After header',
		'Test custom rules application',
		'Verify database storage',
	],
	loadTests: [
		'Simulate brute force attack',
		'Test distributed attack scenario',
		'Measure rate limit performance',
		'Verify storage backend scaling',
	],
	securityTests: [
		'Test IP spoofing prevention',
		'Verify rate limit bypass attempts',
		'Test with various IP formats',
		'Verify IPv6 handling',
	],
}

/**
 * MONITORING METRICS
 * ==================
 */

export const MONITORING_METRICS = [
	{
		metric: 'Rate Limit Hit Rate',
		description: 'Percentage of requests hitting rate limits',
		threshold: '< 1% normal, > 5% indicates attack',
	},
	{
		metric: 'Unique IPs Hitting Limits',
		description: 'Number of unique IPs triggering rate limits',
		threshold: 'Alert if > 10 IPs in 5 minutes',
	},
	{
		metric: 'Endpoint-Specific Violations',
		description: 'Which endpoints are most frequently rate limited',
		threshold: 'Investigate if single endpoint > 50% of violations',
	},
	{
		metric: 'Retry-After Distribution',
		description: 'Distribution of retry-after times',
		threshold: 'Monitor for patterns indicating attacks',
	},
	{
		metric: 'Storage Backend Latency',
		description: 'Time to check/update rate limit data',
		threshold: '< 10ms for optimal performance',
	},
]
