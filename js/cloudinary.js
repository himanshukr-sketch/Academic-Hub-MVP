/**
 * Academic Hub - Cloudinary Public Resource Upload Helper
 *
 * Uses ONLY the public Cloud Name and a restricted unsigned Upload Preset
 * for public academic resources (PDF, JPG, JPEG, PNG up to 10 MB).
 *
 * NEVER store a Cloudinary API Secret in frontend files.
 * NEVER use this preset for private ID proof documents.
 */

export const MAX_RESOURCE_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const cloudinaryConfig = {
  cloudName: "oppeqitb",
  uploadPreset: "academic_hub_unsigned"
};

const ALLOWED_MIME_BY_EXTENSION = {
  pdf: "application/pdf",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png"
};

/**
 * Checks whether real Cloudinary public config values have replaced placeholders.
 */
export function isCloudinaryConfigured() {
  return (
    Boolean(cloudinaryConfig.cloudName) &&
    !cloudinaryConfig.cloudName.startsWith("YOUR_") &&
    Boolean(cloudinaryConfig.uploadPreset) &&
    !cloudinaryConfig.uploadPreset.startsWith("YOUR_")
  );
}

/**
 * Formats byte counts into a human-readable string (e.g., "1.4 MB").
 */
export function formatFileSize(bytes) {
  const num = Number(bytes || 0);
  if (num < 1024) return `${num} B`;
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
  return `${(num / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Validates file existence, extension, MIME type, and 10 MB max size.
 * Returns { valid: true, extension, mimeType } or { valid: false, error }.
 */
export function validateAcademicFile(file) {
  if (!file) {
    return { valid: false, error: "Please select a PDF, JPG, JPEG, or PNG file to upload." };
  }

  const fileName = String(file.name || "").trim();
  const dotIndex = fileName.lastIndexOf(".");
  const extension = dotIndex > 0 ? fileName.slice(dotIndex + 1).toLowerCase() : "";

  if (!extension || !Object.prototype.hasOwnProperty.call(ALLOWED_MIME_BY_EXTENSION, extension)) {
    return {
      valid: false,
      error: "Unsupported file format. Only PDF, JPG, JPEG, and PNG files are allowed."
    };
  }

  const expectedMime = ALLOWED_MIME_BY_EXTENSION[extension];
  const actualMime = String(file.type || "").toLowerCase();

  if (actualMime !== expectedMime) {
    return {
      valid: false,
      error: "File type mismatch or suspicious file detected. Please upload a genuine PDF, JPG, or PNG file."
    };
  }

  if (typeof file.size !== "number" || file.size <= 0) {
    return { valid: false, error: "The selected file is empty. Please choose a valid file." };
  }

  if (file.size > MAX_RESOURCE_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: "File is too large. Maximum allowed file size is 10 MB."
    };
  }

  return {
    valid: true,
    extension,
    mimeType: actualMime
  };
}

/**
 * Uploads an academic resource file to Cloudinary using an unsigned upload preset
 * and reports upload progress (0-100) via the optional onProgress callback.
 */
export function uploadAcademicFile(file, onProgress) {
  if (!isCloudinaryConfigured()) {
    return Promise.reject(
      new Error(
        "Cloudinary is not configured yet. Add your Cloud Name and unsigned upload preset in js/cloudinary.js."
      )
    );
  }

  const validation = validateAcademicFile(file);
  if (!validation.valid) {
    return Promise.reject(new Error(validation.error));
  }

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(
    cloudinaryConfig.cloudName
  )}/auto/upload`;

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", cloudinaryConfig.uploadPreset);
  formData.append("folder", "academic-hub-resources");

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", endpoint);

    xhr.upload.addEventListener("progress", (event) => {
      if (typeof onProgress === "function" && event.lengthComputable && event.total > 0) {
        const percent = Math.min(100, Math.round((event.loaded / event.total) * 100));
        onProgress(percent);
      }
    });

    xhr.addEventListener("load", () => {
      let data = null;
      try {
        data = JSON.parse(xhr.responseText || "{}");
      } catch {
        reject(new Error("Received an invalid response from Cloudinary."));
        return;
      }

      if (xhr.status < 200 || xhr.status >= 300) {
        const cloudMsg = data?.error?.message || `Upload failed with status ${xhr.status}.`;
        reject(new Error(`Cloudinary upload failed: ${cloudMsg}`));
        return;
      }

      const secureUrl = String(data?.secure_url || "").trim();
      let isValidHttps = false;
      try {
        const parsed = new URL(secureUrl);
        isValidHttps = parsed.protocol === "https:";
      } catch {
        isValidHttps = false;
      }

      if (!isValidHttps) {
        reject(new Error("Cloudinary did not return a valid HTTPS secure_url."));
        return;
      }

      if (typeof onProgress === "function") {
        onProgress(100);
      }

      resolve({
        fileUrl: secureUrl,
        fileName: file.name,
        fileType: validation.mimeType,
        fileSize: typeof data.bytes === "number" ? data.bytes : file.size,
        cloudinaryPublicId: String(data.public_id || ""),
        cloudinaryResourceType: String(data.resource_type || "")
      });
    });

    xhr.addEventListener("error", () => {
      reject(new Error("Network error while uploading file to Cloudinary. Please try again."));
    });

    xhr.addEventListener("abort", () => {
      reject(new Error("File upload was cancelled."));
    });

    xhr.send(formData);
  });
}
