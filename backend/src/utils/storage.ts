import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';

let client: S3Client | null = null;

export function s3Configured(): boolean {
  return Boolean(env.s3.region && env.s3.bucket && env.s3.accessKeyId && env.s3.secretAccessKey);
}

function getClient(): S3Client {
  if (!s3Configured()) {
    throw new AppError(
      'File storage is not configured. Add the AWS S3 settings to the backend environment.',
      503,
    );
  }
  if (!client) {
    client = new S3Client({
      region: env.s3.region,
      endpoint: env.s3.endpoint || undefined,
      forcePathStyle: env.s3.forcePathStyle,
      credentials: {
        accessKeyId: env.s3.accessKeyId,
        secretAccessKey: env.s3.secretAccessKey,
      },
    });
  }
  return client;
}

function publicUrl(key: string): string {
  if (env.s3.publicBaseUrl) {
    return `${env.s3.publicBaseUrl.replace(/\/$/, '')}/${key}`;
  }
  if (env.s3.endpoint) {
    // A custom endpoint (Cloudflare R2 and similar) is the private API address, not a public URL.
    throw new AppError('Set AWS_S3_PUBLIC_BASE_URL to the bucket public URL when AWS_S3_ENDPOINT is used.', 503);
  }
  return `https://${env.s3.bucket}.s3.${env.s3.region}.amazonaws.com/${key}`;
}

export async function uploadPublicObject(key: string, body: Buffer, contentType: string): Promise<string> {
  const s3 = getClient();
  const url = publicUrl(key);
  await s3.send(
    new PutObjectCommand({
      Bucket: env.s3.bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
      // Keys are random UUIDs, so an object never changes after upload.
      CacheControl: 'public, max-age=31536000, immutable',
    }),
  );
  return url;
}
