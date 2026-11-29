import { PutObjectCommand } from "@aws-sdk/client-s3";
import type { S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import type {
  SignUploadUrlRequest,
  UploadUrlSigner,
} from "./upload-url-signer.port.js";

export class S3UploadUrlSigner implements UploadUrlSigner {
  readonly #client: S3Client;
  readonly #bucketName: string;
  readonly #expiresInSeconds: number;

  constructor(client: S3Client, bucketName: string, expiresInSeconds: number) {
    this.#client = client;
    this.#bucketName = bucketName;
    this.#expiresInSeconds = expiresInSeconds;
  }

  signUploadUrl({ key, contentType }: SignUploadUrlRequest): Promise<string> {
    const command = new PutObjectCommand({
      Bucket: this.#bucketName,
      ContentType: contentType,
      Key: key,
    });

    return getSignedUrl(this.#client, command, {
      expiresIn: this.#expiresInSeconds,
      // Sign Content-Type so the client must upload exactly the type it declared.
      signableHeaders: new Set(["content-type"]),
    });
  }
}
