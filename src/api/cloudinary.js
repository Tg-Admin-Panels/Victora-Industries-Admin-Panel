import axios from 'axios';
import api from './client.js';

// Free Cloudinary plans allow 100 MB per video and 10 MB per image in one request
export const MAX_VIDEO_MB = 100;
export const MAX_IMAGE_MB = 10;

/**
 * Uploads a file straight from the browser to Cloudinary.
 *  1. asks our backend for a signed upload signature (API secret stays on the server)
 *  2. posts the file to Cloudinary with upload progress
 *
 * @param {File} file
 * @param {{ target: 'hero'|'infrastructure', resourceType?: 'image'|'video', onProgress?: (pct:number)=>void }} opts
 * @returns {Promise<{ url: string, publicId: string, resourceType: string }>}
 */
export async function uploadToCloudinary(file, { target, resourceType = 'image', onProgress } = {}) {
  const limit = resourceType === 'video' ? MAX_VIDEO_MB : MAX_IMAGE_MB;
  if (file.size > limit * 1024 * 1024) {
    throw new Error(`${resourceType === 'video' ? 'Video' : 'Image'} must be smaller than ${limit} MB`);
  }

  const { data: sig } = await api.post('/upload/signature', { target, resourceType });

  const fd = new FormData();
  fd.append('file', file);
  fd.append('api_key', sig.apiKey);
  fd.append('timestamp', sig.timestamp);
  fd.append('folder', sig.folder);
  fd.append('signature', sig.signature);

  try {
    // plain axios (not our api instance) – Cloudinary must not get our JWT header
    const { data } = await axios.post(`https://api.cloudinary.com/v1_1/${sig.cloudName}/${resourceType}/upload`, fd, {
      onUploadProgress: (p) => p.total && onProgress?.(Math.round((p.loaded / p.total) * 100)),
    });
    return { url: data.secure_url, publicId: data.public_id, resourceType };
  } catch (err) {
    const msg = err.response?.data?.error?.message;
    throw new Error(msg ? `Cloudinary: ${msg}` : 'Upload to Cloudinary failed');
  }
}

// Removes a file we just uploaded (used when saving the slide/card fails afterwards)
export function discardUpload(uploaded) {
  if (!uploaded?.publicId) return;
  api.post('/upload/destroy', { publicId: uploaded.publicId, resourceType: uploaded.resourceType }).catch(() => {});
}

/* ---------- Cloudinary URL helpers (smaller files for previews) ---------- */

const isCloudinary = (url) => typeof url === 'string' && url.includes('res.cloudinary.com') && url.includes('/upload/');

// Resized, auto-format image for thumbnails
export const cldImage = (url, width = 800) =>
  isCloudinary(url) ? url.replace('/upload/', `/upload/c_limit,w_${width},f_auto,q_auto/`) : url;

// A still frame (jpg) from a Cloudinary video – used as a poster in lists
export const cldVideoThumb = (url, width = 800) =>
  isCloudinary(url) ? url.replace('/upload/', `/upload/so_1,c_limit,w_${width},q_auto/`).replace(/\.\w+$/, '.jpg') : '';
