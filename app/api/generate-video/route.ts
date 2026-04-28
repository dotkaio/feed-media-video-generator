import { experimental_generateVideo as generateVideo } from "ai";
import { put } from "@vercel/blob";
import { gateway } from "@/lib/gateway";

export const runtime = "nodejs";
export const maxDuration = 300;

const MOBILE_ASPECT_RATIO = "9:16";

export async function POST(req: Request) {
  const body = await req.json();

  const { prompt, duration, saveToBlob } = body;

  if (!prompt || typeof prompt !== "string") {
    return Response.json(
      { error: "Missing or invalid prompt." },
      { status: 400 },
    );
  }

  let result: Awaited<ReturnType<typeof generateVideo>>;

  try {
    result = await generateVideo({
      model: gateway.video("google/veo-3.1-generate-001"),
      prompt,
      aspectRatio: MOBILE_ASPECT_RATIO,
      duration: duration ?? 8,
    });
  } catch (err) {
    console.error("[generate-video] generation failed:", err);
    return Response.json(
      { error: "Video generation failed.", detail: String(err) },
      { status: 500 },
    );
  }

  const video = result.videos?.[0];

  if (!video?.uint8Array) {
    return Response.json(
      { error: "No video returned from model." },
      { status: 500 },
    );
  }

  // Optionally save to Vercel Blob and return a public URL
  if (saveToBlob) {
    try {
      const filename = `generated-${Date.now()}.mp4`;
      const { url } = await put(filename, Buffer.from(video.uint8Array), {
        access: "public",
        contentType: "video/mp4",
      });
      return Response.json({ url });
    } catch (err) {
      console.error("[generate-video] blob upload failed:", err);
      return Response.json(
        { error: "Blob upload failed.", detail: String(err) },
        { status: 500 },
      );
    }
  }

  // Return raw MP4 bytes directly (prototype/dev mode)
  return new Response(Buffer.from(video.uint8Array), {
    headers: {
      "Content-Type": "video/mp4",
      "Content-Disposition": 'inline; filename="generated-video.mp4"',
    },
  });
}
