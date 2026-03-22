# AstralPalm Backend

Node.js backend service for palm image processing and AI-based palm reading.

---

## Overview

This service handles:

1. Receiving palm images from the mobile app  
2. Performing basic photo quality checks  
3. Sending images to AI for analysis  
4. Returning structured palm reading results  

⚠️ Images are **NOT stored**. All processing is done in-memory.

---

## Tech Stack

- Node.js
- Express
- Multer (image upload)
- Sharp (optional, for image processing)
- Gemini API 

---

## Core API

### POST /analyze-palm

Handles palm image upload and analysis.

---

## Request

- Content-Type: multipart/form-data
- Field: `image`

---

## Flow

1. Receive image (stream or buffer)
2. Validate file size (max 2MB)
   - Check `Content-Length`
   - Also track stream size
3. Perform quality checks:
   - Brightness
   - Blur detection
   - Basic hand detection (optional for MVP)
4. If invalid → return error
5. If valid → send to AI service
6. Return structured result
7. Discard image from memory

---

## Key Principles

- ❌ No image storage (no DB, no S3)
- ✅ In-memory processing only
- ✅ Stream-based handling (avoid full buffering when possible)
- ✅ Frontend handles compression
- ✅ Backend enforces limits

---

## Project Structure

```
src/
  index.js            # Entry point
  routes/
    analyze.js        # Main API route
  services/
    ai.js             # AI integration
    imageCheck.js     # Photo quality checks
```

---

## Error Handling

Examples:

- File too large  
- Invalid image format  
- Image quality too low  

Return clear messages so frontend can guide user to retry.

---

## Notes

- Always validate `Content-Length` when available  
- Always enforce size limit during streaming (for safety)  
- Do NOT rely on frontend validation only  
- Keep API response fast (<5s target for MVP)

---

## Image Storage — Production Upgrade Path

Currently processed in-memory (2MB limit). When moving to production, upgrade to streaming directly to S3.

---

## Future Improvements (Not for MVP)

- Queue system (BullMQ)
- Worker separation
- User history (if storing enabled)
- Advanced hand landmark detection
