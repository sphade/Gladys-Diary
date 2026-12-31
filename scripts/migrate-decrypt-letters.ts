/**
 * One-time migration script: decrypt existing encrypted letters for a user.
 *
 * Usage: bun scripts/migrate-decrypt-letters.ts <email> <password>
 *
 * This script connects to the database, fetches the user's encryption metadata,
 * derives the AES-256-GCM key from the password + stored salt using PBKDF2,
 * verifies the key, then decrypts all encrypted letters and stores them as plaintext.
 */
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { sql } from 'drizzle-orm';

// ── CLI args ─────────────────────────────────────────────────────────
const [email, password] = process.argv.slice(2);

if (!email || !password) {
	console.error('Usage: bun scripts/migrate-decrypt-letters.ts <email> <password>');
	process.exit(1);
}

// ── Database connection ──────────────────────────────────────────────
const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
	console.error('DATABASE_URL not set');
	process.exit(1);
}

const url = new URL(DATABASE_URL);
const client = postgres({
	host: url.hostname,
	port: parseInt(url.port || '5432', 10),
	database: url.pathname.slice(1),
	username: url.username,
	password: url.password
});
const db = drizzle(client);

// ── Crypto helpers (Web Crypto API) ──────────────────────────────────

const PBKDF2_ITERATIONS = 600_000;

function base64ToBytes(b64: string): Uint8Array<ArrayBuffer> {
	// Normalize URL-safe base64 (- → +, _ → /) and fix missing padding
	let normalized = b64.replace(/-/g, '+').replace(/_/g, '/');
	const pad = normalized.length % 4;
	if (pad === 2) normalized += '==';
	else if (pad === 3) normalized += '=';

	const raw = atob(normalized);
	const buf = new ArrayBuffer(raw.length);
	const view = new Uint8Array(buf);
	for (let i = 0; i < raw.length; i++) {
		view[i] = raw.charCodeAt(i);
	}
	return view;
}



async function deriveKey(password: string, salt: Uint8Array<ArrayBuffer>): Promise<CryptoKey> {
	const encoder = new TextEncoder();
	const keyMaterial = await crypto.subtle.importKey(
		'raw',
		encoder.encode(password),
		'PBKDF2',
		false,
		['deriveKey']
	);

	return crypto.subtle.deriveKey(
		{
			name: 'PBKDF2',
			salt,
			iterations: PBKDF2_ITERATIONS,
			hash: 'SHA-256'
		},
		keyMaterial,
		{ name: 'AES-GCM', length: 256 },
		false,
		['encrypt', 'decrypt']
	);
}

async function decryptRaw(ciphertext: string, iv: string, key: CryptoKey): Promise<string> {
	const ciphertextBytes = base64ToBytes(ciphertext);
	const ivBytes = base64ToBytes(iv);

	const plainBuffer = await crypto.subtle.decrypt(
		{ name: 'AES-GCM', iv: ivBytes },
		key,
		ciphertextBytes
	);

	return new TextDecoder().decode(plainBuffer);
}

/**
 * Check if a string looks like base64-encoded ciphertext.
 * Must be at least 16 chars (AES-GCM has 16-byte auth tag minimum)
 * and contain only valid base64 characters.
 */
function looksLikeBase64(s: string): boolean {
	return s.length >= 16 && /^[A-Za-z0-9+/\-_]+=*$/.test(s);
}

/**
 * Decrypt content that may have HTML tags wrapping base64 ciphertext.
 * The original encryption only encrypted some text nodes — others may
 * already be plaintext. We detect which nodes are base64 ciphertext
 * and only decrypt those, leaving plaintext nodes untouched.
 */
async function decryptContent(content: string, iv: string, key: CryptoKey): Promise<string> {
	// If it's clean base64 (no HTML), decrypt directly
	if (!content.includes('<')) {
		return decryptRaw(content, iv, key);
	}

	// Split on HTML tags, attempt decryption only on base64-looking text nodes
	const parts = content.split(/(<[^>]+>)/);
	const decrypted: string[] = [];

	for (const part of parts) {
		if (part.startsWith('<')) {
			decrypted.push(part);
		} else if (part.trim().length > 0 && looksLikeBase64(part.trim())) {
			// Looks like ciphertext — try to decrypt, fall back to original if it fails
			try {
				decrypted.push(await decryptRaw(part, iv, key));
			} catch {
				decrypted.push(part);
			}
		} else {
			decrypted.push(part);
		}
	}

	return decrypted.join('');
}

async function verifyKey(
	key: CryptoKey,
	keyCheck: string,
	keyCheckIv: string
): Promise<boolean> {
	try {
		await decryptRaw(keyCheck, keyCheckIv, key);
		return true;
	} catch {
		return false;
	}
}

// ── Main ─────────────────────────────────────────────────────────────

type EncryptionMeta = Record<string, unknown> & {
	salt: string;
	key_check: string;
	key_check_iv: string;
};

type EncryptedLetter = Record<string, unknown> & {
	id: string;
	title: string;
	content: string;
	iv: string;
	title_iv: string;
};

try {
	// 1. Look up user by email
	const users = await db.execute<{ id: string }>(sql`
		SELECT id FROM "user" WHERE email = ${email} LIMIT 1
	`);

	if (users.length === 0) {
		console.error(`No user found with email: ${email}`);
		await client.end();
		process.exit(1);
	}

	const userId = users[0].id;
	console.log(`Found user: ${userId}`);

	// 2. Fetch encryption metadata
	const metas = await db.execute<EncryptionMeta>(sql`
		SELECT salt, key_check, key_check_iv
		FROM encryption_meta
		WHERE user_id = ${userId}
		LIMIT 1
	`);

	if (metas.length === 0) {
		console.error('No encryption metadata found for this user.');
		await client.end();
		process.exit(1);
	}

	const { salt, key_check, key_check_iv } = metas[0];

	// 3. Derive key from password + salt
	const saltBytes = base64ToBytes(salt);
	const key = await deriveKey(password, saltBytes);

	// 4. Verify key against stored key-check
	const valid = await verifyKey(key, key_check, key_check_iv);
	if (!valid) {
		console.error('Wrong password — key verification failed.');
		await client.end();
		process.exit(1);
	}

	console.log('Key verified successfully.');

	// 5. Fetch encrypted letters
	const letters = await db.execute<EncryptedLetter>(sql`
		SELECT id, title, content, iv, title_iv
		FROM letter
		WHERE user_id = ${userId}
		  AND iv IS NOT NULL
		  AND title_iv IS NOT NULL
	`);

	if (letters.length === 0) {
		console.log('No encrypted letters found. Nothing to migrate.');
		await client.end();
		process.exit(0);
	}

	console.log(`Found ${letters.length} encrypted letter(s). Decrypting...`);

	// DEBUG: inspect first letter's data format
	const sample = letters[0];
	console.log('\n── DEBUG: Sample letter data ──');
	console.log(`  IV (first 40 chars):       "${sample.iv.slice(0, 40)}"`);
	console.log(`  IV length:                 ${sample.iv.length}`);
	console.log(`  Title IV (first 40 chars): "${sample.title_iv.slice(0, 40)}"`);
	console.log(`  Title (first 80 chars):    "${sample.title.slice(0, 80)}"`);
	console.log(`  Content (first 80 chars):  "${sample.content.slice(0, 80)}"`);
	console.log(`  Has commas in content:     ${sample.content.includes(',')}`);
	console.log(`  Has spaces in content:     ${sample.content.includes(' ')}`);
	console.log(`  Has newlines in content:   ${sample.content.includes('\n')}`);

	// 6. Decrypt each letter
	let successful = 0;
	let failed = 0;

	for (const letter of letters) {
		try {
			const plainTitle = await decryptRaw(letter.title, letter.title_iv, key);
			const plainContent = await decryptContent(letter.content, letter.iv, key);

			await db.execute(sql`
				UPDATE letter
				SET title = ${plainTitle},
				    content = ${plainContent},
				    iv = NULL,
				    title_iv = NULL
				WHERE id = ${letter.id}
			`);

			successful++;
		} catch (err) {
			failed++;
			console.error(`  ✗ Failed to decrypt letter ${letter.id}:`, err instanceof Error ? err.message : err);
		}
	}

	// 7. Report summary
	console.log('\n── Migration Summary ──');
	console.log(`  Total:      ${letters.length}`);
	console.log(`  Successful: ${successful}`);
	console.log(`  Failed:     ${failed}`);

	if (failed > 0) {
		console.log('\nFailed letters still have their original ciphertext intact.');
	}
} catch (err) {
	console.error('Migration failed:', err instanceof Error ? err.message : err);
	process.exit(1);
} finally {
	await client.end();
}
