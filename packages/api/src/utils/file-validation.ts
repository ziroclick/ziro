/**
 * File Type Validation
 * Validates file types by checking magic bytes (file signatures)
 * to prevent malicious file uploads disguised as safe types.
 */

// Magic byte signatures for common file types
const FILE_SIGNATURES: Record<string, { bytes: number[]; offset?: number }[]> = {
    // Images
    'image/jpeg': [{ bytes: [0xFF, 0xD8, 0xFF] }],
    'image/png': [{ bytes: [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A] }],
    'image/gif': [{ bytes: [0x47, 0x49, 0x46, 0x38] }], // GIF87a or GIF89a
    'image/webp': [{ bytes: [0x52, 0x49, 0x46, 0x46], offset: 0 }, { bytes: [0x57, 0x45, 0x42, 0x50], offset: 8 }],
    'image/svg+xml': [{ bytes: [0x3C, 0x73, 0x76, 0x67] }], // <svg
    'image/bmp': [{ bytes: [0x42, 0x4D] }], // BM
    'image/x-icon': [{ bytes: [0x00, 0x00, 0x01, 0x00] }],

    // Documents
    'application/pdf': [{ bytes: [0x25, 0x50, 0x44, 0x46] }], // %PDF

    // Video
    'video/mp4': [{ bytes: [0x66, 0x74, 0x79, 0x70], offset: 4 }], // ftyp at offset 4
    'video/webm': [{ bytes: [0x1A, 0x45, 0xDF, 0xA3] }],
    'video/quicktime': [{ bytes: [0x66, 0x74, 0x79, 0x70, 0x71, 0x74], offset: 4 }],

    // Audio
    'audio/mpeg': [{ bytes: [0xFF, 0xFB] }, { bytes: [0xFF, 0xFA] }, { bytes: [0x49, 0x44, 0x33] }], // MP3
    'audio/wav': [{ bytes: [0x52, 0x49, 0x46, 0x46] }], // RIFF
    'audio/ogg': [{ bytes: [0x4F, 0x67, 0x67, 0x53] }], // OggS

    // Archives (blocked by default)
    'application/zip': [{ bytes: [0x50, 0x4B, 0x03, 0x04] }],
    'application/x-rar-compressed': [{ bytes: [0x52, 0x61, 0x72, 0x21] }],
};

// Allowed MIME types for upload
const ALLOWED_MIME_TYPES = new Set([
    // Images
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'image/svg+xml',
    'image/bmp',
    'image/x-icon',

    // Documents
    'application/pdf',

    // Video
    'video/mp4',
    'video/webm',
    'video/quicktime',

    // Audio
    'audio/mpeg',
    'audio/wav',
    'audio/ogg',
]);

// Blocked extensions regardless of content
const BLOCKED_EXTENSIONS = new Set([
    'exe', 'bat', 'cmd', 'sh', 'php', 'pl', 'py', 'rb', 'js', 'jsx', 'ts', 'tsx',
    'dll', 'so', 'dylib', 'class', 'jar', 'war', 'msi', 'dmg', 'app',
    'html', 'htm', 'xhtml', 'asp', 'aspx', 'jsp', 'cgi',
]);

export interface ValidationResult {
    valid: boolean;
    error?: string;
    detectedType?: string;
}

/**
 * Validates a file by checking:
 * 1. Extension is not in blocklist
 * 2. MIME type is in allowlist
 * 3. Magic bytes match declared MIME type
 */
export async function validateFileType(
    file: File,
    options: { maxSizeBytes?: number } = {}
): Promise<ValidationResult> {
    const { maxSizeBytes = 10 * 1024 * 1024 } = options;

    // 1. Check extension
    const extension = file.name.split('.').pop()?.toLowerCase() || '';
    if (BLOCKED_EXTENSIONS.has(extension)) {
        return { valid: false, error: `File extension .${extension} is not allowed` };
    }

    // 2. Check MIME type is allowed
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
        return { valid: false, error: `File type ${file.type} is not allowed` };
    }

    // 3. Check file size
    if (file.size > maxSizeBytes) {
        return { valid: false, error: `File size exceeds ${Math.round(maxSizeBytes / 1024 / 1024)}MB limit` };
    }

    // 4. Read first bytes and check magic signature
    const signatures = FILE_SIGNATURES[file.type];
    if (signatures) {
        const buffer = await file.slice(0, 16).arrayBuffer();
        const bytes = new Uint8Array(buffer);

        let signatureMatched = false;

        for (const sig of signatures) {
            const offset = sig.offset || 0;
            let matches = true;

            for (let i = 0; i < sig.bytes.length; i++) {
                if (bytes[offset + i] !== sig.bytes[i]) {
                    matches = false;
                    break;
                }
            }

            if (matches) {
                signatureMatched = true;
                break;
            }
        }

        if (!signatureMatched) {
            return {
                valid: false,
                error: `File content does not match declared type ${file.type}`
            };
        }
    }

    return { valid: true, detectedType: file.type };
}

/**
 * Get human-readable list of allowed file types
 */
export function getAllowedTypes(): string[] {
    return Array.from(ALLOWED_MIME_TYPES);
}
