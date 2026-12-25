import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import {
  CHUNK_SIZE_BYTES,
  getMediaChunk,
  getMediaMeta,
  isValidFileId,
} from "@/lib/rsvp-storage";

function safeHeaderFilename(name: string): string {
  return name.replace(/["\\\r\n]/g, "_");
}

export async function GET(
  req: Request,
  context: { params: Promise<{ fileId: string }> }
) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { fileId } = await context.params;
  if (!isValidFileId(fileId)) {
    return NextResponse.json({ error: "Invalid file ID." }, { status: 400 });
  }

  const meta = await getMediaMeta(fileId);
  if (!meta) {
    return NextResponse.json({ error: "Media file not found." }, { status: 404 });
  }

  const url = new URL(req.url);
  const isDownload = url.searchParams.get("download") === "1";
  const disposition = isDownload ? "attachment" : "inline";
  const fileName = safeHeaderFilename(meta.originalName);

  const rangeHeader = req.headers.get("range");
  let start = 0;
  let end = meta.sizeBytes - 1;
  let status = 200;

  if (rangeHeader) {
    const match = /bytes=(\d*)-(\d*)/.exec(rangeHeader);
    if (match) {
      const parsedStart = match[1] ? Number(match[1]) : 0;
      const parsedEnd = match[2] ? Number(match[2]) : meta.sizeBytes - 1;
      if (
        Number.isFinite(parsedStart) &&
        Number.isFinite(parsedEnd) &&
        parsedStart >= 0 &&
        parsedStart <= parsedEnd &&
        parsedStart < meta.sizeBytes
      ) {
        start = parsedStart;
        end = Math.min(parsedEnd, meta.sizeBytes - 1);
        status = 206;
      }
    }
  }

  const firstChunkIndex = Math.floor(start / CHUNK_SIZE_BYTES);
  const lastChunkIndex = Math.floor(end / CHUNK_SIZE_BYTES);
  const contentLength = end - start + 1;

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for (
          let chunkIdx = firstChunkIndex;
          chunkIdx <= lastChunkIndex && chunkIdx < meta.chunkCount;
          chunkIdx++
        ) {
          const chunk = await getMediaChunk(fileId, chunkIdx);
          if (!chunk) {
            controller.error(new Error(`Missing chunk ${chunkIdx}`));
            return;
          }
          const chunkGlobalStart = chunkIdx * CHUNK_SIZE_BYTES;
          const sliceStart = Math.max(0, start - chunkGlobalStart);
          const sliceEnd = Math.min(chunk.byteLength, end - chunkGlobalStart + 1);
          if (sliceEnd > sliceStart) {
            controller.enqueue(chunk.subarray(sliceStart, sliceEnd));
          }
        }
        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
  });

  const headers = new Headers({
    "Content-Type": meta.contentType || "application/octet-stream",
    "Content-Disposition": `${disposition}; filename="${fileName}"`,
    "Accept-Ranges": "bytes",
    "Content-Length": String(contentLength),
    "Cache-Control": "private, max-age=300",
  });

  if (status === 206) {
    headers.set("Content-Range", `bytes ${start}-${end}/${meta.sizeBytes}`);
  }

  return new Response(stream, { status, headers });
}
