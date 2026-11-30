import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mock } from "vitest-mock-extended";
import type { MockProxy } from "vitest-mock-extended";

import type { IdGenerator } from "../../shared/id-generator/id-generator.port.js";
import type { ImagesRepository } from "./images-repository.port.js";
import { ImagesService } from "./images.service.js";
import type { UploadUrlSigner } from "./upload-url-signer.port.js";

const idGenerator: IdGenerator = { generate: () => "image-1" };

const input = { contentType: "image/png", filename: "cat.png" } as const;

describe("ImagesService.createUploadUrl", () => {
  let signer: MockProxy<UploadUrlSigner>;
  let imagesRepository: MockProxy<ImagesRepository>;
  let service: ImagesService;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));

    signer = mock<UploadUrlSigner>();
    signer.signUploadUrl.mockImplementation(({ key }) =>
      Promise.resolve(`https://uploads.test/${key}`)
    );

    imagesRepository = mock<ImagesRepository>();
    imagesRepository.create.mockResolvedValue();

    service = new ImagesService(signer, imagesRepository, idGenerator);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("signs an upload URL for a key built from the new image id and filename", async () => {
    const result = await service.createUploadUrl(input);

    expect(signer.signUploadUrl).toHaveBeenCalledWith({
      contentType: "image/png",
      key: "image-1/cat.png",
    });
    expect(result).toStrictEqual({
      imageId: "image-1",
      uploadUrl: "https://uploads.test/image-1/cat.png",
    });
  });

  it("saves a pending image record for the signed object key", async () => {
    await service.createUploadUrl(input);

    expect(imagesRepository.create).toHaveBeenCalledWith({
      contentType: input.contentType,
      createdAt: "2026-01-01T00:00:00.000Z",
      imageId: "image-1",
      objectKey: "image-1/cat.png",
      originalFilename: input.filename,
      status: "pending_upload",
    });
  });

  it("propagates signer failures without saving a record", async () => {
    signer.signUploadUrl.mockRejectedValueOnce(new Error("signing failed"));

    await expect(service.createUploadUrl(input)).rejects.toThrow(
      "signing failed"
    );
    expect(imagesRepository.create).not.toHaveBeenCalled();
  });

  it("propagates repository failures to the caller", async () => {
    imagesRepository.create.mockRejectedValueOnce(new Error("save failed"));

    await expect(service.createUploadUrl(input)).rejects.toThrow("save failed");
  });
});
