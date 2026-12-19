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
    return `${env.s3.endpoint.replace(/\/$/, '')}/${env.s3.bucket}/${key}`;
  }
  return `https://${env.s3.bucket}.s3.${env.s3.region}.amazonaws.com/${key}`;
}

export async function uploadPublicObject(key: string, body: Buffer, contentType: string): Promise<string> {
  await getClient().send(
    new PutObjectCommand({
      Bucket: env.s3.bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
    }),
  );
  return publicUrl(key);
}
