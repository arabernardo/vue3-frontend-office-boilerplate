/** Trusted parent domains: prod, FAT, UAT. 中文：可信父页面域名：生产、FAT、UAT。 */
const ALLOWED_PARENT_DOMAINS = ['xinba66.com', 'dgfat.com', 'uatnalfront66.com']
/** Extra hosts allowed only in local development. 中文：仅本地开发允许的主机。 */
const DEV_HOSTS = ['localhost', '127.0.0.1']

/**
 * True when a postMessage origin is a trusted parent app. HTTPS only; matches the domain or a subdomain, never a lookalike suffix. 中文：判断 postMessage 来源是否为可信父应用；仅 HTTPS，匹配域名或子域名，不匹配相似后缀。
 */
export const isAllowedOrigin = (origin: string, isDev: boolean = import.meta.env.DEV): boolean => {
	try {
		const { protocol, hostname } = new URL(origin)
		if (isDev && DEV_HOSTS.includes(hostname)) return true
		return (
			protocol === 'https:' &&
			ALLOWED_PARENT_DOMAINS.some(
				(domain) => hostname === domain || hostname.endsWith(`.${domain}`)
			)
		)
	} catch {
		return false
	}
}
