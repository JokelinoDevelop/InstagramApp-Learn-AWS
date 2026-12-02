import { beforeEach, describe, expect, it } from "vitest";
import { mock } from "vitest-mock-extended";
import type { MockProxy } from "vitest-mock-extended";

import type { Image } from "../image.model.js";
import type { ImagesRepository } from "../images-repository.port.js";
import { GetImageUseCase } from "./get-image.use-case.js";

const image: Image = {
  contentType: "image/png",
  createdAt: "2026-01-01T00:00:00.000Z",
  imageId: "01a237d3-4782-78ae-9f4d-73967cc0e6fd",
  objectKey: "01a237d3-4782-78ae-9f4d-73967cc0e6fd/cat.png",
  originalFilename: "cat.png",
  status: "pending_upload",
};

const noImage: Image | undefined = undefined;

describe(GetImageUseCase, () => {
  let imagesRepository: MockProxy<ImagesRepository>;
  let useCase: GetImageUseCase;

  beforeEach(() => {
    imagesRepository = mock<ImagesRepository>();
    useCase = new GetImageUseCase(imagesRepository);
  });

  it("returns the stored image for the given id", async () => {
    imagesRepository.findById.mockResolvedValue(image);

    await expect(useCase.execute(image.imageId)).resolves.toStrictEqual(image);
    expect(imagesRepository.findById).toHaveBeenCalledWith(image.imageId);
  });

  it("returns undefined when no image has the given id", async () => {
    imagesRepository.findById.mockResolvedValue(noImage);

    await expect(useCase.execute(image.imageId)).resolves.toBeUndefined();
  });

  it("propagates repository failures to the caller", async () => {
    imagesRepository.findById.mockRejectedValue(new Error("read failed"));

    await expect(useCase.execute(image.imageId)).rejects.toThrow("read failed");
  });
});
