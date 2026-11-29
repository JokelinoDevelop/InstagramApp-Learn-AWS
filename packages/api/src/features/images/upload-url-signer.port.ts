import type { ImageContentType } from "./image.model.js";

export interface SignUploadUrlRequest {
  key: string;
  contentType: ImageContentType;
}

/** Issues a short-lived URL the client uses to upload image bytes directly to storage. */
export interface UploadUrlSigner {
  signUploadUrl: (request: SignUploadUrlRequest) => Promise<string>;
}
