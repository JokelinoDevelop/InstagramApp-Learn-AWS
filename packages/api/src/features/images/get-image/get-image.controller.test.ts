import type { APIGatewayProxyEventV2 } from "aws-lambda";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Image } from "../image.model.js";
import { GetImageController } from "./get-image.controller.js";
import type { GetImageUseCase } from "./get-image.use-case.js";

const imageId = "01a237d3-4782-78ae-9f4d-73967cc0e6fd";

const noImage: Image | undefined = undefined;

const createEvent = (pathParameters: Record<string, string> | undefined) =>
  // SAFETY: the controller reads only `event.pathParameters`, so the other fields can be omitted.
  ({ pathParameters }) as APIGatewayProxyEventV2;

const image: Image = {
  contentType: "image/png",
  createdAt: "2026-01-01T00:00:00.000Z",
  imageId,
  objectKey: `${imageId}/cat.png`,
  originalFilename: "cat.png",
  status: "pending_upload",
};

describe(GetImageController, () => {
  const execute = vi.fn<GetImageUseCase["execute"]>();
  const controller = new GetImageController({ execute });

  beforeEach(() => {
    execute.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("returns 200 with the public image model", async () => {
    execute.mockResolvedValue(image);

    const response = await controller.handle(createEvent({ imageId }));

    expect(execute).toHaveBeenCalledWith(imageId);
    expect(response).toStrictEqual({
      body: JSON.stringify({
        contentType: "image/png",
        createdAt: "2026-01-01T00:00:00.000Z",
        filename: "cat.png",
        imageId,
        status: "pending_upload",
      }),
      statusCode: 200,
    });
  });

  it.each([
    ["missing path parameters", undefined],
    ["a malformed image id", { imageId: "not-a-uuid" }],
  ])("returns 400 and skips the use case for %s", async (_case, params) => {
    const response = await controller.handle(createEvent(params));

    expect(response.statusCode).toBe(400);
    expect(execute).not.toHaveBeenCalled();
  });

  it("returns 404 when the image does not exist", async () => {
    execute.mockResolvedValue(noImage);

    const response = await controller.handle(createEvent({ imageId }));

    expect(response).toStrictEqual({
      body: JSON.stringify({ message: "Image not found" }),
      statusCode: 404,
    });
  });

  it("returns a generic 500 and logs the image id when the use case fails", async () => {
    execute.mockRejectedValue(new Error("read failed"));

    const response = await controller.handle(createEvent({ imageId }));

    expect(response).toStrictEqual({
      body: JSON.stringify({ message: "Internal Server Error" }),
      statusCode: 500,
    });
    expect(console.error).toHaveBeenCalledWith(
      expect.objectContaining({ eventName: "image_fetch_failed", imageId })
    );
  });
});
