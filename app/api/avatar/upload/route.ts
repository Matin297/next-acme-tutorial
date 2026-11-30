import { type HandleUploadBody, handleUpload } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { ALLOWED_IMAGE_TYPES, MAX_AVATAR_SIZE } from "@/lib/utils";

export async function POST(request: Request) {
  const body = (await request.json()) as HandleUploadBody;

  try {
    const uploadResponse = await handleUpload({
      body,
      request,
      async onBeforeGenerateToken() {
        const session = await auth();

        if (!session?.user.id) {
          throw new Error("not authenticated");
        }

        return {
          allowedContentTypes: ALLOWED_IMAGE_TYPES,
          maximumSizeInBytes: MAX_AVATAR_SIZE,
          addRandomSuffix: true,
        };
      },
    });

    return NextResponse.json(uploadResponse);
  } catch {
    return NextResponse.json(
      { error: "Failed to upload the file" },
      { status: 400 },
    );
  }
}
