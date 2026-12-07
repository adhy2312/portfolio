/**
 * ════════════════════════════════════════════════════════════════════
 *  SERVERLESS ENDPOINT: /api/imagekit
 * ════════════════════════════════════════════════════════════════════
 * Read-only real-time ImageKit file listing for /photo and /design folders.
 * • Keeps IMAGEKIT_PRIVATE_KEY strictly server-side
 * • Disables CDN/browser caching so newly uploaded assets appear immediately
 * • Gracefully returns { configured: false } when IMAGEKIT_PRIVATE_KEY is unset
 */

const LIST_URL = 'https://api.imagekit.io/v1/files';

async function fetchImageKitFolder(folderPath, authHeader, signal) {
  const params = new URLSearchParams({
    path: folderPath,
    fileType: 'image',
    limit: '100',
    sort: 'ASC_CREATED'
  });

  const res = await fetch(`${LIST_URL}?${params.toString()}`, {
    method: 'GET',
    headers: {
      Authorization: authHeader,
      Accept: 'application/json'
    },
    signal
  });

  if (!res.ok) {
    throw new Error(`ImageKit API HTTP ${res.status}`);
  }

  const files = await res.json();
  if (!Array.isArray(files)) return [];

  return files
    .filter((f) => f && f.type === 'file' && f.filePath)
    .map((f) => ({
      fileId: f.fileId,
      name: f.name,
      filePath: String(f.filePath).replace(/^\/+/, ''),
      url: f.url,
      width: f.width || null,
      height: f.height || null,
      createdAt: f.createdAt || null,
      customMetadata: f.customMetadata || null,
      tags: Array.isArray(f.tags) ? f.tags : []
    }));
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');

  const privateKey = (process.env.IMAGEKIT_PRIVATE_KEY || '').trim();
  if (!privateKey) {
    return res.status(200).json({
      configured: false,
      photos: [],
      designs: [],
      timestamp: Date.now()
    });
  }

  const authHeader = `Basic ${Buffer.from(`${privateKey}:`).toString('base64')}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);

  try {
    const [photos, designs] = await Promise.all([
      fetchImageKitFolder('/photo', authHeader, controller.signal),
      fetchImageKitFolder('/design', authHeader, controller.signal)
    ]);

    return res.status(200).json({
      configured: true,
      photos,
      designs,
      counts: {
        photos: photos.length,
        designs: designs.length
      },
      timestamp: Date.now()
    });
  } catch {
    return res.status(200).json({
      configured: true,
      degraded: true,
      photos: [],
      designs: [],
      timestamp: Date.now()
    });
  } finally {
    clearTimeout(timer);
  }
}
