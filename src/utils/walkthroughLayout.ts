export interface LayoutRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export type PlacementSide = 'below' | 'above' | 'right' | 'left';

export interface ArrowPath {
  d: string;
  startX: number;
  startY: number;
  tipX: number;
  tipY: number;
  isStraight: boolean;
}

export interface WalkthroughLayoutResult {
  cardLeft: number;
  cardTop: number;
  side: PlacementSide;
  arrow: ArrowPath;
}

export interface ComputeLayoutOptions {
  stageWidth: number;
  stageHeight: number;
  target: LayoutRect;
  cardWidth: number;
  cardHeight: number;
  /** Optional rects (menus, labels, popups, nearby inputs) the card must avoid covering. */
  obstacles?: LayoutRect[];
  /** Optional container rect (e.g., open dialog or menu) to anchor the card right beside. */
  anchorRightOf?: LayoutRect | null;
  /** Preferred side order; the first clear candidate inside the stage wins. */
  preferredSides?: PlacementSide[];
  /** True when the target outline is drawn inset inside the element bounds (e.g., A: Accept). */
  isInsetTarget?: boolean;
  /** Distance from the visible target border to the arrowhead tip (4–6 px). */
  tipGap?: number;
  /** Distance between the card edge and the target (or anchor edge). */
  cardOffset?: number;
  /** Screen margin to keep the card completely visible. */
  margin?: number;
  /** Force a single gentle bend when routing around a nearby label/popup. */
  preferGentleBend?: boolean;
  /** Optional custom anchor X/Y shift candidate (e.g., below Company Name right of State). */
  secondaryBelowRect?: LayoutRect | null;
}

function right(r: LayoutRect) {
  return r.left + r.width;
}
function bottom(r: LayoutRect) {
  return r.top + r.height;
}
function cx(r: LayoutRect) {
  return r.left + r.width / 2;
}
function cy(r: LayoutRect) {
  return r.top + r.height / 2;
}

function rectsOverlap(a: LayoutRect, b: LayoutRect, pad = 4): boolean {
  return !(
    right(a) + pad <= b.left ||
    right(b) + pad <= a.left ||
    bottom(a) + pad <= b.top ||
    bottom(b) + pad <= a.top
  );
}

function overlapArea(a: LayoutRect, b: LayoutRect, pad = 2): number {
  const ox = Math.max(0, Math.min(right(a) + pad, right(b) + pad) - Math.max(a.left - pad, b.left - pad));
  const oy = Math.max(0, Math.min(bottom(a) + pad, bottom(b) + pad) - Math.max(a.top - pad, b.top - pad));
  return ox * oy;
}

function clamp(value: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.max(min, Math.min(max, value));
}

function segmentIntersectsRect(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  r: LayoutRect,
  pad = 2,
): boolean {
  const minX = Math.min(x1, x2);
  const maxX = Math.max(x1, x2);
  const minY = Math.min(y1, y2);
  const maxY = Math.max(y1, y2);

  if (maxX < r.left - pad || minX > right(r) + pad || maxY < r.top - pad || minY > bottom(r) + pad) {
    return false;
  }

  // Axis-aligned segments within bounding box intersect
  if (Math.abs(x1 - x2) < 1 || Math.abs(y1 - y2) < 1) {
    return true;
  }

  // Sample along diagonal segment for simplicity and deterministic accuracy
  const steps = 12;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t;
    if (x >= r.left - pad && x <= right(r) + pad && y >= r.top - pad && y <= bottom(r) + pad) {
      return true;
    }
  }
  return false;
}

function buildArrow(
  card: LayoutRect,
  target: LayoutRect,
  side: PlacementSide,
  obstacles: LayoutRect[],
  tipGap: number,
  preferGentleBend: boolean,
): ArrowPath {
  const targetCx = cx(target);
  const targetCy = cy(target);
  const padFromCorner = 14;

  if (side === 'below') {
    const tipX = targetCx;
    const tipY = bottom(target) + tipGap;
    const aligned = tipX >= card.left + padFromCorner && tipX <= right(card) - padFromCorner;

    if (aligned && !preferGentleBend) {
      return {
        d: `M ${tipX.toFixed(1)} ${card.top.toFixed(1)} L ${tipX.toFixed(1)} ${tipY.toFixed(1)}`,
        startX: tipX,
        startY: card.top,
        tipX,
        tipY,
        isStraight: true,
      };
    }

    // Start from the card edge facing the target with one gentle bend
    const startX = aligned ? tipX : card.left;
    const startY = aligned ? card.top : cy(card);
    const ctrlX = tipX;
    const ctrlY = aligned ? (startY + tipY) / 2 : startY;
    return {
      d: `M ${startX.toFixed(1)} ${startY.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)}`,
      startX,
      startY,
      tipX,
      tipY,
      isStraight: false,
    };
  }

  if (side === 'above') {
    const tipX = targetCx;
    const tipY = target.top - tipGap;
    const startX = clamp(tipX, card.left + padFromCorner, right(card) - padFromCorner);
    const startY = bottom(card);
    const straight = Math.abs(startX - tipX) < 1.5;

    if (straight) {
      return {
        d: `M ${startX.toFixed(1)} ${startY.toFixed(1)} L ${tipX.toFixed(1)} ${tipY.toFixed(1)}`,
        startX,
        startY,
        tipX,
        tipY,
        isStraight: true,
      };
    }

    const ctrlX = tipX;
    const ctrlY = (startY + tipY) / 2;
    return {
      d: `M ${startX.toFixed(1)} ${startY.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)}`,
      startX,
      startY,
      tipX,
      tipY,
      isStraight: false,
    };
  }

  if (side === 'right') {
    const tipX = right(target) + tipGap;
    const tipY = targetCy;
    const startX = card.left;
    const startY = clamp(tipY, card.top + padFromCorner, bottom(card) - padFromCorner);
    const hitsObstacle = obstacles.some((obs) =>
      segmentIntersectsRect(startX, startY, tipX, tipY, obs),
    );
    const straight = Math.abs(startY - tipY) < 1.5 && !hitsObstacle && !preferGentleBend;

    if (straight) {
      return {
        d: `M ${startX.toFixed(1)} ${startY.toFixed(1)} L ${tipX.toFixed(1)} ${tipY.toFixed(1)}`,
        startX,
        startY,
        tipX,
        tipY,
        isStraight: true,
      };
    }

    const ctrlX = (startX + tipX) / 2;
    const ctrlY = hitsObstacle ? Math.min(startY, tipY) - 18 : startY;
    return {
      d: `M ${startX.toFixed(1)} ${startY.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)}`,
      startX,
      startY,
      tipX,
      tipY,
      isStraight: false,
    };
  }

  // side === 'left'
  const tipX = target.left - tipGap;
  const tipY = targetCy;
  const startX = right(card);
  const startY = clamp(tipY, card.top + padFromCorner, bottom(card) - padFromCorner);
  const straight = Math.abs(startY - tipY) < 1.5 && !preferGentleBend;

  if (straight) {
    return {
      d: `M ${startX.toFixed(1)} ${startY.toFixed(1)} L ${tipX.toFixed(1)} ${tipY.toFixed(1)}`,
      startX,
      startY,
      tipX,
      tipY,
      isStraight: true,
    };
  }

  const ctrlX = (startX + tipX) / 2;
  const ctrlY = startY;
  return {
    d: `M ${startX.toFixed(1)} ${startY.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)}`,
    startX,
    startY,
    tipX,
    tipY,
    isStraight: false,
  };
}

/**
 * Computes the nearest clear card position inside the stage and a crisp 2px blue arrow
 * stopping 4–6 px before the active target border.
 */
export function computeCardAndArrowLayout(opts: ComputeLayoutOptions): WalkthroughLayoutResult {
  const {
    stageWidth,
    stageHeight,
    target,
    cardWidth,
    cardHeight,
    obstacles = [],
    anchorRightOf = null,
    preferredSides = ['below', 'right', 'above', 'left'],
    isInsetTarget = false,
    tipGap = isInsetTarget ? 5 : 6, // 6px from element edge = 4px from outer edge of 2px outline
    cardOffset = 26,
    margin = 12,
    preferGentleBend = false,
    secondaryBelowRect = null,
  } = opts;

  const maxLeft = Math.max(margin, stageWidth - cardWidth - margin);
  const maxTop = Math.max(margin, stageHeight - cardHeight - margin);

  const allObstacles = [target, ...obstacles];

  const makeCandidate = (side: PlacementSide, rawLeft: number, rawTop: number) => {
    const left = clamp(rawLeft, margin, maxLeft);
    const top = clamp(rawTop, margin, maxTop);
    const card: LayoutRect = { left, top, width: cardWidth, height: cardHeight };
    const totalOverlap = allObstacles.reduce((sum, obs) => sum + overlapArea(card, obs, 4), 0);
    const overlapsAny = allObstacles.some((obs) => rectsOverlap(card, obs, 4));
    const dx = cx(card) - cx(target);
    const dy = cy(card) - cy(target);
    const distance = Math.hypot(dx, dy);
    return { side, card, totalOverlap, overlapsAny, distance };
  };

  const candidates: Array<ReturnType<typeof makeCandidate>> = [];

  for (const side of preferredSides) {
    if (side === 'below') {
      // Primary: directly below target
      candidates.push(makeCandidate('below', cx(target) - cardWidth / 2, bottom(target) + cardOffset));
      // Secondary: below target, shifted right into clear space when an obstacle sits directly below (e.g., State dropdown)
      if (secondaryBelowRect) {
        candidates.push(
          makeCandidate(
            'below',
            secondaryBelowRect.left,
            secondaryBelowRect.top,
          ),
        );
      }
      // Fallback: below the lowest overlapping obstacle near the target
      const blocking = allObstacles.filter((obs) =>
        rectsOverlap(
          { left: clamp(cx(target) - cardWidth / 2, margin, maxLeft), top: bottom(target) + cardOffset, width: cardWidth, height: cardHeight },
          obs,
          4,
        ),
      );
      if (blocking.length > 0) {
        const lowest = Math.max(...blocking.map(bottom));
        candidates.push(makeCandidate('below', cx(target) - cardWidth / 2, lowest + 16));
      }
    } else if (side === 'right') {
      const rightEdge = anchorRightOf ? Math.max(right(target), right(anchorRightOf)) : right(target);
      const anchorOffset = anchorRightOf ? 24 : cardOffset;
      candidates.push(makeCandidate('right', rightEdge + anchorOffset, cy(target) - cardHeight / 2));
    } else if (side === 'above') {
      candidates.push(makeCandidate('above', cx(target) - cardWidth / 2, target.top - cardHeight - cardOffset));
    } else if (side === 'left') {
      candidates.push(makeCandidate('left', target.left - cardWidth - cardOffset, cy(target) - cardHeight / 2));
    }
  }

  // Pick the first completely clear candidate matching the preferred side order;
  // otherwise pick the candidate with the lowest overlap area (tie-breaking by nearest distance).
  const firstClear = candidates.find((c) => !c.overlapsAny);
  const chosen =
    firstClear ??
    [...candidates].sort((a, b) => a.totalOverlap - b.totalOverlap || a.distance - b.distance)[0];

  const arrow = buildArrow(chosen.card, target, chosen.side, obstacles, tipGap, preferGentleBend);

  return {
    cardLeft: chosen.card.left,
    cardTop: chosen.card.top,
    side: chosen.side,
    arrow,
  };
}
