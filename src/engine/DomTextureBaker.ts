export interface ExtractedAnchorRect {
  x: number; // normalized [0, 1] left within section
  y: number; // normalized [0, 1] top within section
  w: number; // normalized width
  h: number; // normalized height
  label: string;
  imgSrc?: string;
  color?: string;
  fontSizePx?: number;
}

export interface BakedSectionData {
  canvas: HTMLCanvasElement;
  widthPx: number;
  heightPx: number;
  headings: ExtractedAnchorRect[];
  plates: ExtractedAnchorRect[];
  usedHtmlInCanvas: boolean;
}

export function supportsHtmlInCanvas(): boolean {
  if (typeof CanvasRenderingContext2D === 'undefined') return false;
  const proto = CanvasRenderingContext2D.prototype as unknown as Record<string, unknown>;
  return typeof proto.drawElementImage === 'function';
}

function parseColor(color: string): string {
  return color && color !== 'rgba(0, 0, 0, 0)' && color !== 'transparent' ? color : '';
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function applyTextTransform(str: string, transform: string): string {
  if (transform === 'uppercase') return str.toUpperCase();
  if (transform === 'lowercase') return str.toLowerCase();
  return str;
}

function paintTextNode(
  ctx: CanvasRenderingContext2D,
  textNode: Text,
  parentEl: HTMLElement,
  sectionRect: DOMRect
) {
  const raw = textNode.nodeValue;
  if (!raw || !raw.trim()) return;

  const cs = getComputedStyle(parentEl);
  if (cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return;

  const fontSize = parseFloat(cs.fontSize) || 16;
  const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const color = cs.color || '#f4efe6';
  const letterSpacingPx = parseFloat(cs.letterSpacing) || 0;
  const transformed = applyTextTransform(raw, cs.textTransform);

  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textBaseline = 'alphabetic';
  if ('letterSpacing' in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
      letterSpacingPx ? `${letterSpacingPx}px` : '0px';
  }

  const range = document.createRange();
  range.selectNodeContents(textNode);
  const clientRects = range.getClientRects();

  if (clientRects.length <= 1) {
    const r = clientRects[0] || range.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      const x = r.left - sectionRect.left;
      const y = r.top - sectionRect.top + fontSize * 0.86;
      ctx.fillText(transformed.trim(), x, y);
    }
    ctx.restore();
    return;
  }

  const tokens: Array<{ start: number; end: number; text: string }> = [];
  const regex = /\S+\s*/g;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(transformed)) !== null) {
    tokens.push({ start: m.index, end: m.index + m[0].length, text: m[0] });
  }

  let currentLineTop = -Infinity;
  let currentLineLeft = 0;
  let currentLineText = '';

  const flushLine = () => {
    if (!currentLineText) return;
    const trimmed = currentLineText.trimEnd();
    if (trimmed) {
      ctx.fillText(trimmed, currentLineLeft, currentLineTop + fontSize * 0.86);
    }
    currentLineText = '';
  };

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    range.setStart(textNode, tok.start);
    range.setEnd(textNode, tok.end);
    const rects = range.getClientRects();
    const r = rects[0];
    if (!r) continue;

    const topRel = r.top - sectionRect.top;
    const leftRel = r.left - sectionRect.left;

    if (currentLineText && Math.abs(topRel - currentLineTop) > fontSize * 0.42) {
      flushLine();
      currentLineTop = topRel;
      currentLineLeft = leftRel;
      currentLineText = tok.text;
    } else {
      if (!currentLineText) {
        currentLineTop = topRel;
        currentLineLeft = leftRel;
      }
      currentLineText += tok.text;
    }
  }
  flushLine();
  ctx.restore();
}

export function bakeSectionToCanvas(
  sectionEl: HTMLElement,
  dprScale = 2
): BakedSectionData {
  const sectionRect = sectionEl.getBoundingClientRect();
  const widthPx = Math.max(1, Math.round(sectionRect.width));
  const heightPx = Math.max(1, Math.round(sectionRect.height));

  const effectiveScale = Math.min(
    dprScale,
    3800 / Math.max(1, heightPx),
    2400 / Math.max(1, widthPx)
  );

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(2, Math.round(widthPx * effectiveScale));
  canvas.height = Math.max(2, Math.round(heightPx * effectiveScale));
  const ctx = canvas.getContext('2d')!;

  const headings: ExtractedAnchorRect[] = [];
  const plates: ExtractedAnchorRect[] = [];

  // Anchor monumental extruded headings cleanly
  sectionEl.querySelectorAll<HTMLElement>('[data-extrude-heading]').forEach((el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    headings.push({
      x: (r.left - sectionRect.left) / widthPx,
      y: (r.top - sectionRect.top) / heightPx,
      w: r.width / widthPx,
      h: r.height / heightPx,
      label: applyTextTransform(el.innerText.trim(), cs.textTransform),
      color: cs.color,
      fontSizePx: parseFloat(cs.fontSize) || 64,
    });
  });

  // Anchor ONLY the uninterrupted <img> element for elevated 3D photographic slabs (never surrounding text)
  sectionEl.querySelectorAll<HTMLImageElement>('img[data-elevate-plate]').forEach((img) => {
    const r = img.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    plates.push({
      x: (r.left - sectionRect.left) / widthPx,
      y: (r.top - sectionRect.top) / heightPx,
      w: r.width / widthPx,
      h: r.height / heightPx,
      label: '',
      imgSrc: img.getAttribute('src') || undefined,
    });
  });

  if (supportsHtmlInCanvas()) {
    try {
      const expCtx = ctx as CanvasRenderingContext2D & {
        drawElementImage?: (el: HTMLElement, x: number, y: number, w: number, h: number) => void;
      };
      expCtx.drawElementImage?.(sectionEl, 0, 0, canvas.width, canvas.height);
      return {
        canvas,
        widthPx,
        heightPx,
        headings,
        plates,
        usedHtmlInCanvas: true,
      };
    } catch {
      // Fall through cleanly
    }
  }

  ctx.save();
  ctx.scale(effectiveScale, effectiveScale);

  // Use exact computed section background color so adjacent chapters transition cleanly
  const secCs = getComputedStyle(sectionEl);
  ctx.fillStyle = parseColor(secCs.backgroundColor) || '#0d0c0a';
  ctx.fillRect(0, 0, widthPx, heightPx);

  const paintElement = (el: HTMLElement) => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) {
      return;
    }

    const r = el.getBoundingClientRect();
    const x = r.left - sectionRect.left;
    const y = r.top - sectionRect.top;
    const w = r.width;
    const h = r.height;

    if (w <= 0 || h <= 0) return;

    const radius = parseFloat(cs.borderTopLeftRadius) || 0;
    const bg = parseColor(cs.backgroundColor);

    if (bg && el !== sectionEl) {
      ctx.save();
      roundRectPath(ctx, x, y, w, h, radius);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.restore();
    }

    const drawSideBorder = (
      bw: string,
      bc: string,
      x1: number,
      y1: number,
      x2: number,
      y2: number
    ) => {
      const width = parseFloat(bw);
      const col = parseColor(bc);
      if (width > 0 && col) {
        ctx.save();
        ctx.strokeStyle = col;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.restore();
      }
    };

    drawSideBorder(cs.borderTopWidth, cs.borderTopColor, x, y, x + w, y);
    drawSideBorder(cs.borderBottomWidth, cs.borderBottomColor, x, y + h, x + w, y + h);
    drawSideBorder(cs.borderLeftWidth, cs.borderLeftColor, x, y, x, y + h);
    drawSideBorder(cs.borderRightWidth, cs.borderRightColor, x + w, y, x + w, y + h);

    if (el instanceof HTMLImageElement && el.complete && el.naturalWidth > 0) {
      if (el.hasAttribute('data-elevate-plate')) {
        // Soft ambient contact shadow beneath the elevated 3D photographic slab
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
        ctx.filter = 'blur(14px)';
        roundRectPath(ctx, x + 4, y + 10, w - 8, h - 4, radius);
        ctx.fill();
        ctx.restore();
      } else {
        const imgAspect = el.naturalWidth / el.naturalHeight;
        const boxAspect = w / h;
        let sx = 0;
        let sy = 0;
        let sw = el.naturalWidth;
        let sh = el.naturalHeight;
        if (boxAspect > imgAspect) {
          sh = el.naturalWidth / boxAspect;
          sy = (el.naturalHeight - sh) * 0.5;
        } else {
          sw = el.naturalHeight * boxAspect;
          sx = (el.naturalWidth - sw) * 0.5;
        }
        ctx.save();
        roundRectPath(ctx, x, y, w, h, radius);
        ctx.clip();
        ctx.drawImage(el, sx, sy, sw, sh, x, y, w, h);
        ctx.restore();
      }
    }

    // Skip painting [data-extrude-heading] text on base ribbon; rendered cleanly by its 3D extruded mesh
    const isExtrudedHeading = el.hasAttribute('data-extrude-heading');
    for (let i = 0; i < el.childNodes.length; i++) {
      const child = el.childNodes[i];
      if (child.nodeType === Node.TEXT_NODE) {
        if (!isExtrudedHeading) {
          paintTextNode(ctx, child as Text, el, sectionRect);
        }
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        paintElement(child as HTMLElement);
      }
    }
  };

  paintElement(sectionEl);
  ctx.restore();

  return {
    canvas,
    widthPx,
    heightPx,
    headings,
    plates,
    usedHtmlInCanvas: false,
  };
}
