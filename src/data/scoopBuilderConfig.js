/**
 * Centralized coordinates, geometry constants, and photorealistic 3D studio assets
 * for the video-based scoop stacker. All values are percentages relative to the 4:5 stage
 * container so desktop and mobile align identically.
 */
export const STAGE_CONFIG = {
  maxScoops: 3,
  maxToppings: 3,
  // Resting scoop sprite aspect: 380x360 -> width 48% of stage
  scoopWidthPct: 48,
  scoopScales: [1, 0.95, 0.9],
  // Calibrated vertical step between consecutive scoop landing bottoms (% of stage height)
  scoopOffsetsPct: [0, 14.8, 28.4],
  // Video natural frame is 460x560 where resting 380x360 sprite sits 28px (5%) above bottom
  videoWidthRatioToScoop: 460 / 380,
  videoBottomPadRatio: 28 / 560,
  videoAspectRatio: 460 / 560,
  stageAspectRatio: 4 / 5,
}

export const BASE_LAYOUT = {
  cup: {
    seatPct: 22.0,
    containerBottomPct: 6.0,
    containerWidthPct: 54,
    aspectClass: 'aspect-[480/380]',
    backImage: '/images/containers/cup-back.webp',
    frontImage: '/images/containers/cup-front.webp',
    shadowWidthPct: 54,
  },
  cone: {
    seatPct: 38.0,
    containerBottomPct: 3.0,
    containerWidthPct: 47,
    aspectClass: 'aspect-[420/560]',
    backImage: '/images/containers/cone-back.webp',
    frontImage: '/images/containers/cone-front.webp',
    shadowWidthPct: 30,
  },
  tub: {
    seatPct: 26.5,
    containerBottomPct: 5.5,
    containerWidthPct: 52,
    aspectClass: 'aspect-square',
    backImage: '/images/containers/tub-back.webp',
    frontImage: '/images/containers/tub-front.webp',
    shadowWidthPct: 54,
  },
}

export const TOPPING_ORDER = [
  'hot-fudge',
  'wafer-crisp',
  'pistachio-crumble',
  'choco-curls',
  'fresh-berries',
]

export const TOPPING_ASSETS = {
  'hot-fudge': '/images/toppings/hot-fudge.webp',
  'pistachio-crumble': '/images/toppings/pistachio-crumble.webp',
  'fresh-berries': '/images/toppings/fresh-berries.webp',
  'wafer-crisp': '/images/toppings/wafer-crisp.webp',
  'choco-curls': '/images/toppings/choco-curls.webp',
}

export function getScoopSlotGeometry(baseId, index) {
  const base = BASE_LAYOUT[baseId] || BASE_LAYOUT.cup
  const clampedIdx = Math.max(0, Math.min(STAGE_CONFIG.maxScoops - 1, index))
  const scale = STAGE_CONFIG.scoopScales[clampedIdx]
  const bottomPct = base.seatPct + STAGE_CONFIG.scoopOffsetsPct[clampedIdx]
  const widthPct = STAGE_CONFIG.scoopWidthPct * scale

  // Video sizing calibrated so frame 21 matches settled scoop image 1:1
  const videoWidthPct = widthPct * STAGE_CONFIG.videoWidthRatioToScoop
  const videoHeightPct =
    videoWidthPct * (1 / STAGE_CONFIG.videoAspectRatio) * STAGE_CONFIG.stageAspectRatio
  const videoBottomPct = bottomPct - STAGE_CONFIG.videoBottomPadRatio * videoHeightPct

  return {
    bottomPct,
    widthPct,
    scale,
    videoWidthPct,
    videoBottomPct,
  }
}
