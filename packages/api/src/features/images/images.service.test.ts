import { describe, expect, it, vi } from "vitest";

import type { IdGenerator } from "../../shared/id-generator/id-generator.port.js";
import { ImagesService } from "./images.service.js";
import type { UploadUrlSigner } from "./upload-url-signer.port.js";

const createSigner = (): UploadUrlSigner => ({
  signUploadUrl: vi.fn<UploadUrlSigner["signUploadUrl"]>(({ key }) =>
    Promise.resolve(`https://uploads.test/${key}`)
  ),
});

const idGenerator: IdGenerator = { generate: () => "image-1" };

describe("ImagesService.createUploadUrl", () => {
  it("signs an upload URL for a key built from the new image id and filename", async () => {
    const signer = createSigner();
    const service = new ImagesService(signer, idGenerator);

    const result = await service.createUploadUrl({
      contentType: "image/png",
      filename: "cat.png",
    });

    expect(signer.signUploadUrl).toHaveBeenCalledWith({
      contentType: "image/png",
      key: "image-1/cat.png",
    });
    expect(result).toStrictEqual({
      imageId: "image-1",
      uploadUrl: "https://uploads.test/image-1/cat.png",
    });
  });

  it("propagates signer failures to the caller", async () => {
    const signer: UploadUrlSigner = {
      signUploadUrl: () => Promise.reject(new Error("signing failed")),
    };
    const service = new ImagesService(signer, idGenerator);

    await expect(
      service.createUploadUrl({ contentType: "image/png", filename: "cat.png" })
    ).rejects.toThrow("signing failed");
  });
});
