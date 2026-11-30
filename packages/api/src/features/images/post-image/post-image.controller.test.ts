import type { APIGatewayProxyEventV2 } from "aws-lambda";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { ImagesService } from "../images.service.js";
import { PostImageController } from "./post-image.controller.js";

const createEvent = (body: string | undefined) =>
  // SAFETY: the controller reads only `event.body`, so the other fields can be omitted.
  ({ body }) as APIGatewayProxyEventV2;

const validBody = JSON.stringify({
  contentType: "image/png",
  filename: "cat.png",
});

describe(PostImageController, () => {
  const createUploadUrl = vi.fn<ImagesService["createUploadUrl"]>();
  const controller = new PostImageController({ createUploadUrl });

  beforeEach(() => {
    createUploadUrl.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("returns 200 with the image id and upload URL", async () => {
    createUploadUrl.mockResolvedValue({
      imageId: "image-1",
      uploadUrl: "https://uploads.test/image-1/cat.png",
    });

    const createdEvent = createEvent(validBody);

    const response = await controller.handle(createdEvent);

    expect(createUploadUrl).toHaveBeenCalledWith({
      contentType: "image/png",
      filename: "cat.png",
    });
    expect(response).toStrictEqual({
      body: JSON.stringify({
        imageId: "image-1",
        uploadUrl: "https://uploads.test/image-1/cat.png",
      }),
      statusCode: 200,
    });
  });

  it("returns 400 for a body that is not valid JSON", async () => {
    const createdEvent = createEvent("{not json");

    const response = await controller.handle(createdEvent);

    expect(response.statusCode).toBe(400);
    expect(createUploadUrl).not.toHaveBeenCalled();
  });

  it.each([
    ["missing body", undefined],
    [
      "unsupported content type",
      JSON.stringify({ contentType: "image/gif", filename: "a.gif" }),
    ],
    [
      "path traversal filename",
      JSON.stringify({ contentType: "image/png", filename: ".." }),
    ],
    [
      "filename with a slash",
      JSON.stringify({ contentType: "image/png", filename: "a/b.png" }),
    ],
  ])("returns 400 and skips the service for %s", async (_case, body) => {
    const response = await controller.handle(createEvent(body));

    expect(response.statusCode).toBe(400);
    expect(createUploadUrl).not.toHaveBeenCalled();
  });

  it("returns a generic 500 when the service fails", async () => {
    createUploadUrl.mockRejectedValue(new Error("signing failed"));

    const response = await controller.handle(createEvent(validBody));

    expect(response).toStrictEqual({
      body: JSON.stringify({ message: "Internal Server Error" }),
      statusCode: 500,
    });
  });
});
