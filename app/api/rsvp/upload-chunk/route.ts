import { NextResponse } from "next/server";
import {
  CHUNK_SIZE_BYTES,
  MAX_FILE_BYTES,
  isAllowedMedia,
  isValidFileId,
  saveMediaChunk,
} from "@/lib/rsvp-storage";

const MAX_CHUNKS = Math.ceil(MAX_FILE_BYTES / CHUNK_SIZE_BYTES) + 2;

export async function POST(req: Request) {
  try {
    const fileId = req.headers.get("x-file-id")?.trim() ?? "";
    const chunkIndexRaw = req.headers.get("x-chunk-index");
    const chunkCountRaw = req.headers.get("x-chunk-count");
    const fileNameRaw = req.headers.get("x-file-name") ?? "tribute-file";
    const contentType = req.headers.get("x-file-type") ?? "";
    const fileSizeRaw = req.headers.get("x-file-size");

    let originalName = "tribute-file";
    try {
      originalName = decodeURIComponent(fileNameRaw);
    } catch {
      originalName = fileNameRaw;
    }

    const chunkIndex = Number(chunkIndexRaw);
    const chunkCount = Number(chunkCountRaw);
    const sizeBytes = Number(fileSizeRaw);

    if (!isValidFileId(fileId)) {
      return NextResponse.json(
        { error: "Invalid upload file ID." },
        { status: 400 }
      );
    }

    if (
      !Number.isInteger(chunkCount) ||
      chunkCount < 1 ||
      chunkCount > MAX_CHUNKS ||
      !Number.isInteger(chunkIndex) ||
      chunkIndex < 0 ||
      chunkIndex >= chunkCount
    ) {
      return NextResponse.json(
        { error: "Invalid chunk sequence parameters." },
        { status: 400 }
      );
    }

    if (
      !Number.isFinite(sizeBytes) ||
      sizeBytes <= 0 ||
      sizeBytes > MAX_FILE_BYTES
    ) {
      return NextResponse.json(
        { error: "File exceeds the 50 MB maximum size limit." },
        { status: 400 }
      );
    }

    if (!isAllowedMedia(contentType, originalName)) {
      return NextResponse.json(
        {
          error:
            "Unsupported file type. Please upload JPG, PNG, WebP, HEIC, MP4, MOV, or WebM.",
        },
        { status: 400 }
      );
    }

    const data = await req.arrayBuffer();
    if (data.byteLength === 0 || data.byteLength > CHUNK_SIZE_BYTES + 65_536) {
      return NextResponse.json(
        { error: "Chunk payload size is invalid." },
        { status: 400 }
      );
    }

    const meta = await saveMediaChunk({
      fileId,
      chunkIndex,
      chunkCount,
      data,
      originalName,
      contentType,
      sizeBytes,
    });

    return NextResponse.json({
      success: true,
      fileId,
      chunkIndex,
      completed: chunkIndex === chunkCount - 1,
      meta,
    });
  } catch (error) {
    console.error("[/api/rsvp/upload-chunk] Error:", error);
    return NextResponse.json(
      { error: "Unable to upload file chunk." },
      { status: 500 }
    );
  }
}
