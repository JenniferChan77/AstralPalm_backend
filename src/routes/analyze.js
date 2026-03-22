import express from 'express';
import busboy from 'busboy';
import { checkQuality } from '../services/imageCheck.js';
// import { analyzePalm } from '../services/ai.js';

const router = express.Router();

const MAX_SIZE = 2 * 1024 * 1024; // 2MB per image
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const EXPECTED_FIELDS = ['leftPalm', 'rightPalm'];

router.post('/', (req, res) => {
  const bb = busboy({ headers: req.headers, limits: { fileSize: MAX_SIZE, files: 2 } });

  const palms = {}; // { leftPalm: { buffer, mimeType }, rightPalm: { buffer, mimeType } }
  let limitHit = null; // field name that hit the size limit
  let typeError = null;

  bb.on('file', (fieldname, fileStream, info) => {
    if (!EXPECTED_FIELDS.includes(fieldname)) {
      fileStream.resume();
      return;
    }

    const mimeType = info.mimeType;

    if (!ALLOWED_TYPES.includes(mimeType)) {
      typeError = `${fieldname}: invalid file type. Only JPEG, PNG, and WebP are accepted.`;
      fileStream.resume();
      return;
    }

    const chunks = [];

    fileStream.on('data', (chunk) => chunks.push(chunk));

    fileStream.on('limit', () => {
      limitHit = fieldname;
      fileStream.resume();
    });

    fileStream.on('end', () => {
      if (limitHit !== fieldname) {
        palms[fieldname] = { buffer: Buffer.concat(chunks), mimeType };
      }
    });
  });

  bb.on('finish', async () => {
    if (res.headersSent) return;

    if (typeError) {
      return res.status(400).json({ error: typeError });
    }
    if (limitHit) {
      return res.status(400).json({ error: `${limitHit} image too large. Maximum size is 2MB per image.` });
    }
    if (!palms.leftPalm || !palms.rightPalm) {
      return res.status(400).json({ error: 'Both leftPalm and rightPalm images are required.' });
    }

    try {
      // Quality check both palms in parallel
      const checks = await Promise.all(
        Object.entries(palms).map(async ([hand, { buffer }]) => {
          const result = await checkQuality(buffer);
          return { hand, result };
        })
      );

      for (const { hand, result } of checks) {
        if (!result.ok) {
          return res.status(400).json({ error: `${hand}: ${result.reason}` });
        }
      }
      const reading = await analyzePalm(palms);
      return res.status(200).json(reading);
    } catch (err) {
      console.error('Analysis error:', err);
      return res.status(500).json({ error: 'Failed to analyze the palm image. Please try again.' });
    }
  });

  bb.on('error', (err) => {
    console.error('Upload error:', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Upload failed. Please try again.' });
    }
  });

  req.pipe(bb);
});

export default router;
