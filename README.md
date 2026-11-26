# Fisheye + moiré + vignette — Remotion recreation

A source-built recreation of the short SMS-screen animation on [MotionFace](https://motionface.cc/?recording=7f6a33d3-83e5-4c41-89fe-0910881e46c6).

## Run

Requires Node.js 20+ and npm. The first render downloads Remotion's Chromium runtime.

```sh
npm ci
npm start
```

Select `FisheyeMessage` in Remotion Studio. To export:

```sh
npm run typecheck
npm run still
npm run render
```

Outputs are `out/preview.png` and `out/fisheye.mp4`. The composition is 1080 × 1102 at 30 fps, 60 frames (2 seconds), H.264. The source has an effectively silent AAC track; the recreation intentionally exports without audio.

## Implementation

- `src/FisheyeMessage.tsx` loads the bundled font and paints the deterministic frame using `useCurrentFrame()`.
- `src/screen.ts` draws editable SMS text, contact silhouette, status icons, rounded message bubble, date underlines and the yellow highlight.
- `project()` combines an arctangent horizontal lens projection (central magnification and compressed edges), a strong spherical bulge, and a perspective camera turn from 0.18 to 0.80 seconds. A 20-pixel triangle mesh warps the complete screen, including its type. The `FISHEYE_STRENGTH` constant in `src/screen.ts` controls the added lens distortion; the current default is 1.15. The header transition is smoothed to keep the mapping free of folds. `CAMERA_MOTION` controls the clockwise roll (0.20 rad / 11.46 degrees), right-edge-receding yaw (0.58 rad / 33.23 degrees), pitch, and turn interval. Smoothstep easing preserves a short frontal hold, then settles without reversing. Texture overscan prevents the larger camera turn from revealing an artificial top/right edge.
- The highlight reveals over roughly 0.84–1.54 seconds. Fine scanlines, curved interference bands and radial edge shading create the screen texture and vignette.
- `src/Root.tsx` defines timing and output dimensions. `remotion.config.ts` defines export quality.

The video is reconstructed from shapes and text, not embedded reference footage. It approximates the reference's lens deformation, typography and screen interference; it is not a pixel-identical extraction. Change the strings and positions in `drawPhone()` to edit the screen; change `project()` to adjust the lens and camera.

## Reference observations

The approximately two-second reference is a single continuous close-up. The message fills the middle of the frame, the contact header sits above it, and the lower portion stays black. The initial nearly level view turns clockwise with the right side receding and shifts upward, then remains steady while a yellow highlight grows across “浙大”. There are no cuts or scene transitions. The design uses light sans-serif Chinese text, a charcoal bubble, a near-black header, a blue unread badge, and mustard-yellow highlighting.

## Assets and privacy

The self-hosted Noto Sans SC font is distributed under the SIL Open Font License; see `public/OFL.txt`. No font requests are made during preview or rendering. Reference footage, signed download URLs and binding credentials are not included in this repository. Dependency versions are pinned in `package-lock.json`.

The source clip and visual reference belong to their respective owners. This repository is a technical recreation of the user-provided reference.


## Verified output

TypeScript checking and the complete Remotion render passed. The generated H.264 file was decoded end to end: 1080 × 1102, 30 fps, 60 frames, 2 seconds. Opening, settled, highlight-onset and final frames were inspected. This is a visual approximation; lens mapping and font metrics differ from the reference.

![Rendered timeline](docs/timeline.jpg)
