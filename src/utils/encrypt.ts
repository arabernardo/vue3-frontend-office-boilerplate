import JSEncrypt from 'jsencrypt'

/**
 * Encrypt a value with the per-environment RSA public key (`VITE_RSA_PUBLIC_KEY`). Throws if the key is missing so nothing is ever sent unencrypted by mistake. 中文：使用各环境的 RSA 公钥（VITE_RSA_PUBLIC_KEY）加密；缺少公钥时抛错，避免误发未加密数据。
 */
export const encryptValue = (value: string): string => {
	const publicKey = import.meta.env.VITE_RSA_PUBLIC_KEY
	if (!publicKey) throw new Error('VITE_RSA_PUBLIC_KEY is not set')

	const encryptor = new JSEncrypt()
	encryptor.setPublicKey(publicKey)
	const encrypted = encryptor.encrypt(value)
	if (!encrypted) throw new Error('RSA encryption failed')
	return encrypted
}
