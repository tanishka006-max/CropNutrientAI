import { v4 as uuidv4 } from "uuid";
import * as fs from "fs";
import * as path from "path";

// Local storage directory
const LOCAL_UPLOAD_DIR = path.join(process.cwd(), "uploads");

// Create uploads directory if it doesn't exist
if (!fs.existsSync(LOCAL_UPLOAD_DIR)) {
  fs.mkdirSync(LOCAL_UPLOAD_DIR, { recursive: true });
}

export class S3Service {
  private readonly bucket: string;
  private readonly presignExpires: number;

  constructor() {
    this.bucket = process.env.AWS_S3_BUCKET || "local";
    this.presignExpires = 3600;
  }

  buildKey(folder: string, extension: string): string {
    return `${folder}/${uuidv4()}.${extension}`;
  }

  async uploadBuffer(
    key: string,
    buffer: Buffer,
    mimeType: string,
  ): Promise<string> {
    // Save locally instead of S3
    const filePath = path.join(LOCAL_UPLOAD_DIR, key.replace(/\//g, "_"));
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(filePath, buffer);
    // Return local URL
    return `http://localhost:4000/uploads/${key.replace(/\//g, "_")}`;
  }

  async getPresignedPutUrl(key: string, mimeType: string): Promise<string> {
    // Return a fake presigned URL for local development
    return `http://localhost:4000/uploads/presigned/${key.replace(/\//g, "_")}`;
  }

  async getPresignedGetUrl(key: string): Promise<string> {
    // Return local file URL
    return `http://localhost:4000/uploads/${key.replace(/\//g, "_")}`;
  }
}

export const s3Service = new S3Service();