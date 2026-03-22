import sharp from 'sharp';

const MIN_BRIGHTNESS = 30;
const MAX_BRIGHTNESS = 230;
const MIN_STD_DEV = 15; // below this = blurry/flat image

export async function checkQuality(buffer) {
  let stats;
  try {
    stats = await sharp(buffer).stats();
  } catch {
    return { ok: false, reason: 'Could not read image. Please send a valid image file.' };
  }

  const channels = stats.channels;

  const brightness = (channels[0].mean + channels[1].mean + channels[2].mean) / 3;
  if (brightness < MIN_BRIGHTNESS) {
    return { ok: false, reason: 'Image is too dark. Please take the photo in better lighting.' };
  }
  if (brightness > MAX_BRIGHTNESS) {
    return { ok: false, reason: 'Image is too bright or overexposed. Please reduce the lighting.' };
  }

  const stdDev = (channels[0].stdev + channels[1].stdev + channels[2].stdev) / 3;
  if (stdDev < MIN_STD_DEV) {
    return { ok: false, reason: 'Image appears blurry. Please hold the camera steady and retake.' };
  }

  return { ok: true };
}
