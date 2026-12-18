# Subtitle Studio

**Version:** 0.1.0  
**Language:** Persian-first, RTL  
**Target:** Android Chrome and modern desktop browsers  
**License:** MIT

A lightweight, privacy-first subtitle editor. The first release focuses on reliable SubRip (SRT) editing and local video preview. No video or subtitle file is uploaded to a server.

## Current features

- Import UTF-8 SRT/TXT files (15 MB safety limit).
- Parse and export SRT with Persian/Arabic Unicode support and BOM on export.
- Edit subtitle text, multiline captions, start/end timestamps.
- Add/remove captions, sort by start time, find/replace text.
- Shift all caption times by milliseconds.
- Validate invalid durations, empty captions, overlaps and ordering.
- Open a local video file for preview and display the active caption.
- Responsive RTL interface and an optional offline app-shell cache.

## Not included yet

This version does **not** claim to extract embedded subtitle streams, OCR burned-in captions, translate automatically, erase text from video frames, or render MP4 files. Those require dedicated media/OCR engines (for example FFmpeg and an OCR runtime), careful memory management, and separate device testing. The original video is never modified by this editor.

## Run locally

Serve this directory over HTTP (ES modules and service workers do not work reliably from `file://`):

```bash
npx serve .
```

Open the shown local URL. No npm runtime dependencies are required; Node.js is used only for tests.

## Tests

```bash
npm test
npm run check
```

## Privacy and limits

- All current subtitle parsing, editing, export, and video preview happen in the browser.
- Imported SRT files above 15 MB are rejected to reduce mobile memory pressure.
- Large video files are previewed locally; this release does not transcode them.
- Service-worker offline caching is available after the app is first loaded over HTTPS or localhost.

## Roadmap

1. More robust SRT diagnostics and subtitle editing tools.
2. Optional embedded-track inspection/extraction with FFmpeg (lazy-loaded, worker-based).
3. OCR workflow for burned-in captions with user review and confidence checks.
4. Translation providers as optional adapters; never send media without explicit consent.
5. Segmented MP4 rendering and progress/cancel controls, tested on real Android hardware.
