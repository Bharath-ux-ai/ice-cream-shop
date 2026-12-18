#!/usr/bin/env bash
# ==============================================================================
# MELT & MELLOW — Optimized Video to WebP Frame Extractor
# ==============================================================================
# Inspects each source MP4 via ffprobe (duration, native FPS, resolution) and
# outputs lightweight desktop + mobile WebP frame sequences without modifying
# the original source videos.
#
# Usage:
#   bash scripts/extract-frames.sh
#
# Defaults:
#   DESKTOP_WIDTH=1280      Max desktop frame width in px, preserves aspect ratio
#   DESKTOP_FPS=24          Desktop frame rate cap (24 FPS)
#   DESKTOP_QUALITY=68      Desktop WebP quality (0-100)
#   MOBILE_WIDTH=640        Max mobile frame width in px, preserves aspect ratio
#   MOBILE_FPS=12           Mobile frame rate cap (12 FPS)
#   MOBILE_QUALITY=65       Mobile WebP quality (0-100)
# ==============================================================================

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
VIDEOS_DIR="$ROOT_DIR/public/videos"
FRAMES_DIR="$ROOT_DIR/public/frames"
HERO_IMAGES_DIR="$ROOT_DIR/public/images/hero"

DESKTOP_WIDTH="${DESKTOP_WIDTH:-1280}"
DESKTOP_FPS="${DESKTOP_FPS:-24}"
DESKTOP_QUALITY="${DESKTOP_QUALITY:-68}"
MOBILE_WIDTH="${MOBILE_WIDTH:-640}"
MOBILE_FPS="${MOBILE_FPS:-12}"
MOBILE_QUALITY="${MOBILE_QUALITY:-65}"

if ! command -v ffmpeg >/dev/null 2>&1 || ! command -v ffprobe >/dev/null 2>&1; then
  echo "Error: ffmpeg and ffprobe are required but were not found on PATH." >&2
  echo "" >&2
  echo "Install FFmpeg:" >&2
  echo "  Windows (winget): winget install Gyan.FFmpeg" >&2
  echo "  Windows (choco):  choco install ffmpeg" >&2
  echo "  macOS (Homebrew): brew install ffmpeg" >&2
  echo "  Ubuntu / Debian:  sudo apt-get update && sudo apt-get install -y ffmpeg" >&2
  exit 1
fi

extract_sequence() {
  local input_file="$1"
  local desktop_out="$2"
  local mobile_out="$3"
  local poster_name="$4"
  local end_poster_name="${5:-}"

  if [[ ! -f "$input_file" ]]; then
    echo "Warning: Source video not found: $input_file (skipping)" >&2
    return 0
  fi

  local duration width height fps_raw src_fps d_fps m_fps
  duration="$(ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "$input_file")"
  width="$(ffprobe -v error -select_streams v:0 -show_entries stream=width -of default=noprint_wrappers=1:nokey=1 "$input_file")"
  height="$(ffprobe -v error -select_streams v:0 -show_entries stream=height -of default=noprint_wrappers=1:nokey=1 "$input_file")"
  fps_raw="$(ffprobe -v error -select_streams v:0 -show_entries stream=r_frame_rate -of default=noprint_wrappers=1:nokey=1 "$input_file")"

  src_fps="$(awk -v r="$fps_raw" 'BEGIN {
    split(r, a, "/");
    if (length(a) == 2 && a[2] + 0 > 0) printf "%.3f", a[1] / a[2];
    else printf "%.3f", r + 0;
  }')"

  d_fps="$(awk -v s="$src_fps" -v cap="$DESKTOP_FPS" 'BEGIN { v = (s < cap ? s : cap); if (v < 1) v = 24; printf "%.3f", v; }')"
  m_fps="$(awk -v s="$src_fps" -v cap="$MOBILE_FPS" 'BEGIN { v = (s < cap ? s : cap); if (v < 1) v = 12; printf "%.3f", v; }')"

  echo "----------------------------------------------------------------"
  echo "Source:   $(basename "$input_file") (${width}x${height} | ${duration}s | ${src_fps} FPS)"
  echo "Desktop:  max ${DESKTOP_WIDTH}px @ ${d_fps} FPS (q=${DESKTOP_QUALITY}) -> $desktop_out"
  echo "Mobile:   max ${MOBILE_WIDTH}px @ ${m_fps} FPS (q=${MOBILE_QUALITY}) -> $mobile_out"

  rm -rf "$desktop_out" "$mobile_out"
  mkdir -p "$desktop_out" "$mobile_out" "$HERO_IMAGES_DIR"

  ffmpeg -y -i "$input_file" \
    -an \
    -vf "fps=${d_fps},scale=min(${DESKTOP_WIDTH}\,iw):-2:flags=lanczos" \
    -c:v libwebp -lossless 0 -q:v "$DESKTOP_QUALITY" -compression_level 6 \
    -start_number 0 \
    "$desktop_out/frame-%03d.webp" \
    -loglevel warning

  ffmpeg -y -i "$input_file" \
    -an \
    -vf "fps=${m_fps},scale=min(${MOBILE_WIDTH}\,iw):-2:flags=lanczos" \
    -c:v libwebp -lossless 0 -q:v "$MOBILE_QUALITY" -compression_level 6 \
    -start_number 0 \
    "$mobile_out/frame-%03d.webp" \
    -loglevel warning

  cp "$desktop_out/frame-000.webp" "$HERO_IMAGES_DIR/$poster_name"

  if [[ -n "$end_poster_name" ]]; then
    local last_frame
    last_frame="$(ls -1 "$desktop_out"/frame-*.webp | sort | tail -n 1)"
    if [[ -n "$last_frame" ]]; then
      cp "$last_frame" "$HERO_IMAGES_DIR/$end_poster_name"
    fi
  fi

  local desktop_count mobile_count
  desktop_count="$(ls -1 "$desktop_out"/frame-*.webp | wc -l | tr -d ' ')"
  mobile_count="$(ls -1 "$mobile_out"/frame-*.webp | wc -l | tr -d ' ')"
  echo "Generated: desktop=${desktop_count} frames | mobile=${mobile_count} frames"
}

extract_sequence \
  "$VIDEOS_DIR/hero-video-01.mp4" \
  "$FRAMES_DIR/hero" \
  "$FRAMES_DIR/hero-mobile" \
  "hero-poster.webp"

extract_sequence \
  "$VIDEOS_DIR/hero-video-02.mp4" \
  "$FRAMES_DIR/story" \
  "$FRAMES_DIR/story-mobile" \
  "story-poster.webp" \
  "experience-poster.webp"

echo "----------------------------------------------------------------"
echo "Done. Optimized WebP frames are ready under public/frames/."
