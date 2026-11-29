"use client";

// ============================================================
// Browser media capability probes — used by the drama players to
// pick a playback path that actually works on THIS device.
//
// Some upstream mirrors deliver HEVC (H.265). hls.js can only play
// those when the browser itself can decode HEVC via MSE; otherwise
// the picture never renders (silent black screen). Safari plays
// HEVC natively through its own HLS stack, so native playback is
// the graceful path there.
// ============================================================

let cachedHevc: boolean | null = null;
let cachedNative: boolean | null = null;

/** True when MSE can take HEVC (hvc1/hev1) — hls.js path is viable. */
export function hevcMseSupported(): boolean {
  if (typeof window === "undefined") return false;
  if (cachedHevc !== null) return cachedHevc;
  try {
    const v = document.createElement("video");
    cachedHevc =
      v.canPlayType('video/mp4; codecs="hvc1.1.6.L93.B0"') !== "" ||
      v.canPlayType('video/mp4; codecs="hev1.1.6.L93.B0"') !== "" ||
      (typeof MediaSource !== "undefined" &&
        (MediaSource.isTypeSupported('video/mp4; codecs="hvc1.1.6.L93.B0"') ||
          MediaSource.isTypeSupported('video/mp4; codecs="hev1.1.6.L93.B0"')));
  } catch {
    cachedHevc = false;
  }
  return cachedHevc;
}

/** True when the browser can hand an HLS URL straight to the video element.
 *  Safari reports "probably"; Chrome only says "maybe" but cannot actually
 *  play HLS natively — so we require "probably" to stay out of trouble. */
export function nativeHlsSupported(): boolean {
  if (typeof window === "undefined") return false;
  if (cachedNative !== null) return cachedNative;
  try {
    const v = document.createElement("video");
    cachedNative = v.canPlayType("application/vnd.apple.mpegurl") === "probably";
  } catch {
    cachedNative = false;
  }
  return cachedNative;
}
