import crypto from 'crypto';

const accessKeyId = process.env.R2_ACCESS_KEY_ID || '';
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY || '';
const endpoint = (process.env.R2_ENDPOINT || 'https://46e79e5159b74236254d3398d3153259.r2.cloudflarestorage.com').replace(/\/$/, '');
const bucketName = process.env.R2_BUCKET_NAME || 'bdfab';
const publicUrl = (process.env.R2_PUBLIC_URL || 'https://pub-75ae320b7858462688320a970ee20aef.r2.dev').replace(/\/$/, '');

function hmac(key: string | Buffer, data: string): Buffer {
  return crypto.createHmac('sha256', key).update(data, 'utf8').digest();
}

function hash(data: string | Buffer): string {
  return crypto.createHash('sha256').update(data).digest('hex');
}

/**
 * Generates an AWS Signature Version 4 pre-signed PUT URL for direct R2 browser uploads.
 * Requires zero external dependencies — uses Node.js standard `crypto`.
 */
export async function getPresignedUploadUrl(key: string, contentType = 'application/octet-stream', expiresInSeconds = 3600) {
  if (!accessKeyId || !secretAccessKey) {
    throw new Error('R2 cloud storage credentials (R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY) are not configured');
  }
  const urlObj = new URL(`${endpoint}/${bucketName}/${key}`);
  const host = urlObj.host;
  const path = urlObj.pathname;

  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, ''); // YYYYMMDDTHHMMSSZ
  const dateStamp = amzDate.substring(0, 8); // YYYYMMDD
  const region = 'auto';
  const service = 's3';

  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;

  const queryParams = new URLSearchParams({
    'X-Amz-Algorithm': 'AWS4-HMAC-SHA256',
    'X-Amz-Credential': `${accessKeyId}/${credentialScope}`,
    'X-Amz-Date': amzDate,
    'X-Amz-Expires': String(expiresInSeconds),
    'X-Amz-SignedHeaders': 'host',
  });

  // Sort query parameters alphabetically for canonical query string
  queryParams.sort();
  const canonicalQueryString = queryParams.toString();

  const canonicalHeaders = `host:${host}\n`;
  const signedHeaders = 'host';
  const payloadHash = 'UNSIGNED-PAYLOAD';

  const canonicalRequest = [
    'PUT',
    path,
    canonicalQueryString,
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join('\n');

  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    hash(canonicalRequest),
  ].join('\n');

  // Derive signature key
  const kDate = hmac(`AWS4${secretAccessKey}`, dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, service);
  const kSigning = hmac(kService, 'aws4_request');
  const signature = crypto.createHmac('sha256', kSigning).update(stringToSign, 'utf8').digest('hex');

  const uploadUrl = `${endpoint}/${bucketName}/${key}?${canonicalQueryString}&X-Amz-Signature=${signature}`;
  const fileUrl = `${publicUrl}/${key}`;

  return { uploadUrl, fileUrl, key };
}

/**
 * Direct server-side upload to Cloudflare R2 using AWS SigV4 authorization header.
 */
export async function uploadBufferToR2(key: string, buffer: Buffer, contentType = 'application/octet-stream') {
  if (!accessKeyId || !secretAccessKey) {
    throw new Error('R2 cloud storage credentials (R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY) are not configured');
  }
  const url = `${endpoint}/${bucketName}/${key}`;
  const urlObj = new URL(url);
  const host = urlObj.host;
  const path = urlObj.pathname;

  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.substring(0, 8);
  const region = 'auto';
  const service = 's3';

  const payloadHash = hash(buffer);
  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;

  const canonicalHeaders = `content-type:${contentType}\nhost:${host}\nx-amz-content-sha256:${payloadHash}\nx-amz-date:${amzDate}\n`;
  const signedHeaders = 'content-type;host;x-amz-content-sha256;x-amz-date';

  const canonicalRequest = [
    'PUT',
    path,
    '',
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join('\n');

  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    hash(canonicalRequest),
  ].join('\n');

  const kDate = hmac(`AWS4${secretAccessKey}`, dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, service);
  const kSigning = hmac(kService, 'aws4_request');
  const signature = crypto.createHmac('sha256', kSigning).update(stringToSign, 'utf8').digest('hex');

  const authHeader = `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      'Content-Type': contentType,
      'x-amz-date': amzDate,
      'x-amz-content-sha256': payloadHash,
      Authorization: authHeader,
    },
    body: new Uint8Array(buffer),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`R2 Upload failed (HTTP ${res.status}): ${errorText}`);
  }

  return `${publicUrl}/${key}`;
}
