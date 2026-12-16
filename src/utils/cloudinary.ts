export const CLOUDINARY_CLOUD_NAME = 'dzsvdqldg';
export const CLOUDINARY_UPLOAD_PRESET = 'Photos upload';
export const CLOUDINARY_UPLOAD_URL = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/auto/upload`;

export interface CloudinaryUploadResult {
  secure_url: string;
  resource_type: 'image' | 'video' | 'raw' | string;
  public_id: string;
  format?: string;
  bytes?: number;
}

export function dataUrlToFile(dataUrl: string, filename: string): File {
  const [header, base64] = dataUrl.split(',');
  const mimeMatch = header?.match(/:(.*?);/);
  const mime = mimeMatch?.[1] || 'image/jpeg';
  const binary = atob(base64 || '');
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new File([bytes], filename, { type: mime });
}

export function uploadToCloudinary(
  fileOrBlob: File | Blob,
  onProgress?: (percent: number) => void,
  fileNameOverride?: string
): Promise<CloudinaryUploadResult> {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    if (fileOrBlob instanceof File) {
      formData.append('file', fileOrBlob);
    } else {
      formData.append('file', fileOrBlob, fileNameOverride || `upload-${Date.now()}`);
    }
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', CLOUDINARY_UPLOAD_URL, true);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        const pct = Math.min(99, Math.round((event.loaded / event.total) * 100));
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const parsed = JSON.parse(xhr.responseText);
          if (onProgress) onProgress(100);
          resolve({
            secure_url: parsed.secure_url,
            resource_type: parsed.resource_type || 'image',
            public_id: parsed.public_id || '',
            format: parsed.format,
            bytes: parsed.bytes,
          });
        } catch {
          reject(new Error('Invalid response received from Cloudinary.'));
        }
      } else {
        let message = 'Cloudinary upload failed.';
        try {
          const errParsed = JSON.parse(xhr.responseText);
          if (errParsed?.error?.message) {
            message = errParsed.error.message;
          }
        } catch {
          // ignore parse error
        }
        reject(new Error(message));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error while uploading media to Cloudinary.'));
    };

    xhr.send(formData);
  });
}
