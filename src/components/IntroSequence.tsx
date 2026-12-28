import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

const GlassShatterCanvas = lazy(() =>
  import('./GlassShatterCanvas').then((m) => ({ default: m.GlassShatterCanvas }))
);

export type IntroStage = 'ecg' | 'curtain_split' | 'skull_scroll' | 'shattering' | 'done';

interface IntroSequenceProps {
  onStartShatter?: () => void;
  onEnterDashboard: () => void;
}

const TOTAL_ZIP_FRAMES = 64;

function frameUrl(index: number): string {
  const padded = String(index + 1).padStart(3, '0');
  return `/frames/frame_${padded}.webp`;
}

function sampleEcgWaveform(t: number): number {
  const cycle = (t * 2.15) % 1;
  const p = 0.08 * Math.exp(-Math.pow((cycle - 0.18) / 0.032, 2));
  const q = -0.11 * Math.exp(-Math.pow((cycle - 0.31) / 0.011, 2));
  const r = 0.85 * Math.exp(-Math.pow((cycle - 0.34) / 0.013, 2));
  const s = -0.26 * Math.exp(-Math.pow((cycle - 0.375) / 0.013, 2));
  const tw = 0.16 * Math.exp(-Math.pow((cycle - 0.56) / 0.052, 2));

  const edgeFade = Math.min(1, t * 9) * Math.min(1, (1 - t) * 9);
  return (p + q + r + s + tw) * edgeFade;
}

export function IntroSequence({ onStartShatter, onEnterDashboard }: IntroSequenceProps) {
  const [stage, setStage] = useState<IntroStage>('ecg');
  const [shatterPainted, setShatterPainted] = useState(false);
  const [readyToShatter, setReadyToShatter] = useState(false);
  const [impactPt, setImpactPt] = useState<{ x: number; y: number }>({ x: 0.5, y: 0.5 });

  const ecgCanvasRef = useRef<HTMLCanvasElement>(null);
  const topCurtainRef = useRef<HTMLDivElement>(null);
  const bottomCurtainRef = useRef<HTMLDivElement>(null);

  const trackRef = useRef<HTMLDivElement>(null);
  const skullCanvasRef = useRef<HTMLCanvasElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);

  const framesRef = useRef<Array<HTMLImageElement | null>>(new Array(TOTAL_ZIP_FRAMES).fill(null));
  const finalImgRef = useRef<HTMLImageElement | null>(null);
  const targetProgressRef = useRef(0);
  const lastDrawnRef = useRef<{ progress: number; w: number; h: number }>({ progress: -1, w: 0, h: 0 });
  const readyRef = useRef(false);

  useEffect(() => {
    if (stage === 'skull_scroll') {
      void import('./GlassShatterCanvas');
    }
  }, [stage]);

  useEffect(() => {
    if (stage === 'ecg' || stage === 'curtain_split') {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      window.scrollTo(0, 0);
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
    return undefined;
  }, [stage]);

  // Preload HD skull frames & final lockup progressively
  useEffect(() => {
    if (stage === 'skull_scroll') {
      void import('./GlassShatterCanvas');
    }
  }, [stage]);

  useEffect(() => {
    let cancelled = false;

    const loadImg = (src: string, onLoad: (img: HTMLImageElement) => void) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
      img.onload = () => {
        if (!cancelled) onLoad(img);
      };
    };

    loadImg('/frames/trinity_final.jpg', (img) => {
      finalImgRef.current = img;
    });

    const priorityIndices = [0, 1, 2, 15, 31, 47, 63];
    priorityIndices.forEach((idx) => {
      loadImg(frameUrl(idx), (img) => {
        framesRef.current[idx] = img;
      });
    });

    const remaining: number[] = [];
    for (let i = 0; i < TOTAL_ZIP_FRAMES; i++) {
      if (!priorityIndices.includes(i)) remaining.push(i);
    }

    let cursor = 0;
    const loadNextBatch = () => {
      if (cancelled || cursor >= remaining.length) return;
      const batch = remaining.slice(cursor, cursor + 8);
      cursor += 8;
      batch.forEach((idx) => {
        loadImg(frameUrl(idx), (img) => {
          framesRef.current[idx] = img;
        });
      });
      setTimeout(loadNextBatch, 60);
    };
    const batchTimer = setTimeout(loadNextBatch, 100);

    return () => {
      cancelled = true;
      clearTimeout(batchTimer);
    };
  }, []);

  // Crisp discrete HD frame rendering (no ghosted frame double-blending)
  const drawFrameToCanvas = useCallback((progress: number) => {
    const canvas = skullCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.floor(canvas.clientWidth * dpr);
    const ch = Math.floor(canvas.clientHeight * dpr);
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#070605';
    ctx.fillRect(0, 0, cw, ch);

    const drawScaled = (img: HTMLImageElement, alpha: number) => {
      if (alpha <= 0.001 || !img.complete || img.naturalWidth === 0) return;
      const viewAspect = cw / Math.max(1, ch);
      const imgAspect = img.naturalWidth / img.naturalHeight;
      const isPortrait = viewAspect < 1.05;

      let dw = cw;
      let dh = ch;
      if (!isPortrait) {
        if (viewAspect > imgAspect) {
          dh = cw / imgAspect;
        } else {
          dw = ch * imgAspect;
        }
      } else {
        dh = cw / imgAspect;
      }

      const dx = (cw - dw) / 2;
      const dy = (ch - dh) / 2;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.restore();
    };

    const seqEnd = 0.93;
    const seqProgress = Math.min(1, Math.max(0, progress / seqEnd));
    const exactIdx = Math.round(seqProgress * (TOTAL_ZIP_FRAMES - 1));

    const findNearest = (idx: number): HTMLImageElement | null => {
      if (framesRef.current[idx]) return framesRef.current[idx];
      for (let offset = 1; offset < TOTAL_ZIP_FRAMES; offset++) {
        if (idx - offset >= 0 && framesRef.current[idx - offset]) return framesRef.current[idx - offset];
        if (idx + offset < TOTAL_ZIP_FRAMES && framesRef.current[idx + offset]) return framesRef.current[idx + offset];
      }
      return null;
    };

    const currentImg = findNearest(exactIdx);
    const finalFade = progress > seqEnd ? Math.min(1, (progress - seqEnd) / (1 - seqEnd)) : 0;

    if (currentImg && finalFade < 1) {
      drawScaled(currentImg, 1 - finalFade);
    }
    if (finalFade > 0 && finalImgRef.current) {
      drawScaled(finalImgRef.current, finalFade);
    }
  }, []);

  // Stage 1: Black screen + Golden ECG line -> Curtain split
  useEffect(() => {
    if (stage === 'skull_scroll') {
      void import('./GlassShatterCanvas');
    }
  }, [stage]);

  useEffect(() => {
    if (stage !== 'ecg') return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStage('skull_scroll');
      return;
    }

    const canvas = ecgCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    const drawDurationMs = 1950;
    const startTime = performance.now();
    let splitTriggered = false;

    const renderEcg = (now: number) => {
      const elapsed = now - startTime;
      const w = canvas.width;
      const h = canvas.height;
      const midY = h * 0.5;
      const amp = Math.min(h * 0.24, 190 * dpr);

      ctx.clearRect(0, 0, w, h);

      if (elapsed > 0) {
        const progress = Math.min(1, elapsed / drawDurationMs);
        const headX = progress * w;
        const step = Math.max(2, Math.floor(w / 540));

        ctx.save();
        ctx.beginPath();
        for (let x = 0; x <= headX; x += step) {
          const t = x / w;
          const y = midY - sampleEcgWaveform(t) * amp;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        const tipY = midY - sampleEcgWaveform(progress) * amp;
        ctx.lineTo(headX, tipY);

        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = 2.4 * dpr;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.shadowColor = '#f3d57a';
        ctx.shadowBlur = 16 * dpr;
        ctx.stroke();

        ctx.strokeStyle = '#fff1be';
        ctx.lineWidth = 1.1 * dpr;
        ctx.shadowBlur = 0;
        ctx.stroke();

        const grad = ctx.createRadialGradient(headX, tipY, 0, headX, tipY, 18 * dpr);
        grad.addColorStop(0, 'rgba(255, 248, 220, 1)');
        grad.addColorStop(0.35, 'rgba(243, 213, 122, 0.85)');
        grad.addColorStop(1, 'rgba(212, 175, 55, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(headX, tipY, 18 * dpr, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (progress >= 1 && !splitTriggered) {
          splitTriggered = true;
          setStage('curtain_split');
          ctx.clearRect(0, 0, w, h);

          const tl = gsap.timeline({
            onComplete: () => setStage('skull_scroll'),
          });

          if (topCurtainRef.current && bottomCurtainRef.current) {
            tl.set([topCurtainRef.current, bottomCurtainRef.current], {
              borderColor: 'rgba(243, 213, 122, 0.95)',
              boxShadow: '0 0 28px rgba(212, 175, 55, 0.75)',
            })
              .to(topCurtainRef.current, { yPercent: -102, duration: 0.95, ease: 'power4.inOut' }, 0.08)
              .to(bottomCurtainRef.current, { yPercent: 102, duration: 0.95, ease: 'power4.inOut' }, 0.08);
          }
          return;
        }
      }

      rafId = requestAnimationFrame(renderEcg);
    };

    rafId = requestAnimationFrame(renderEcg);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [stage]);

  // Stage 2: Native scroll tracking + HD skull frame scrubbing
  useEffect(() => {
    if (stage === 'skull_scroll') {
      void import('./GlassShatterCanvas');
    }
  }, [stage]);

  useEffect(() => {
    let rafId = 0;

    const updateTargetFromScroll = () => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const vh = window.visualViewport?.height ?? window.innerHeight;
      const scrollable = Math.max(1, track.offsetHeight - vh);
      const raw = Math.min(1, Math.max(0, -rect.top / scrollable));
      targetProgressRef.current = raw;
    };

    const tick = () => {
      if (stage === 'shattering' || stage === 'done') return;

      const p = targetProgressRef.current;
      const canvas = skullCanvasRef.current;
      const cw = canvas ? canvas.clientWidth : 0;
      const ch = canvas ? canvas.clientHeight : 0;

      if (
        Math.abs(p - lastDrawnRef.current.progress) > 0.0008 ||
        cw !== lastDrawnRef.current.w ||
        ch !== lastDrawnRef.current.h
      ) {
        drawFrameToCanvas(p);
        lastDrawnRef.current = { progress: p, w: cw, h: ch };

        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${p})`;
        }
        if (scrollCueRef.current) {
          scrollCueRef.current.style.opacity = String(Math.max(0, 1 - p * 1.4));
        }
      }

      if (p >= 0.96 && !readyRef.current) {
        readyRef.current = true;
        setReadyToShatter(true);
      } else if (p < 0.92 && readyRef.current) {
        readyRef.current = false;
        setReadyToShatter(false);
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', updateTargetFromScroll, { passive: true });
    window.addEventListener('resize', updateTargetFromScroll, { passive: true });
    updateTargetFromScroll();
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', updateTargetFromScroll);
      window.removeEventListener('resize', updateTargetFromScroll);
    };
  }, [drawFrameToCanvas, stage]);

  const handleTriggerShatter = useCallback(
    (clientX?: number, clientY?: number) => {
      if (!readyToShatter || stage === 'shattering' || stage === 'done') return;
      const nx = clientX !== undefined ? clientX / Math.max(1, window.innerWidth) : 0.5;
      const ny = clientY !== undefined ? clientY / Math.max(1, window.innerHeight) : 0.5;
      setImpactPt({ x: nx, y: ny });
      setStage('shattering');
    },
    [readyToShatter, stage]
  );

  useEffect(() => {
    if (stage === 'skull_scroll') {
      void import('./GlassShatterCanvas');
    }
  }, [stage]);

  useEffect(() => {
    if (!readyToShatter || stage !== 'skull_scroll') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleTriggerShatter(window.innerWidth * 0.5, window.innerHeight * 0.5);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [readyToShatter, stage, handleTriggerShatter]);

  const handleFirstShatterFrame = useCallback(() => {
    // Only AFTER WebGL renders intact Frame 0 shards do we reveal Dashboard underneath & drop the frozen backdrop
    onStartShatter?.();
    window.scrollTo(0, 0);
    setShatterPainted(true);
  }, [onStartShatter]);

  return (
    <div className="intro-root">
      {stage !== 'shattering' && stage !== 'done' && (
        <button
          type="button"
          className="intro-skip-btn"
          aria-label="Skip intro sequence and enter dashboard"
          onClick={() => {
            setStage('done');
            onEnterDashboard();
          }}
        >
          Skip Sequence
        </button>
      )}

      {(stage === 'ecg' || stage === 'curtain_split') && (
        <div className="intro-ecg-stage" aria-label="Cardiac ECG introduction">
          <div ref={topCurtainRef} className="intro-ecg-curtain intro-ecg-curtain--top" />
          <div ref={bottomCurtainRef} className="intro-ecg-curtain intro-ecg-curtain--bottom" />
          <canvas ref={ecgCanvasRef} className="intro-ecg-canvas" />
          <div className="intro-telemetry">LTMMC SION · SINUS RHYTHM</div>
        </div>
      )}

      {/* Keep frozen TRINITY stage mounted until WebGL GlassShatterCanvas has painted Frame 0! */}
      {!shatterPainted && stage !== 'done' && (
        <div ref={trackRef} className="skull-scroll-track">
          <div
            className="skull-stage"
            onClick={(e) => {
              if (readyToShatter) {
                handleTriggerShatter(e.clientX, e.clientY);
              }
            }}
            role={readyToShatter ? 'button' : undefined}
            tabIndex={readyToShatter ? 0 : undefined}
            aria-label={readyToShatter ? 'Tap screen to shatter glass and enter TRINITY' : undefined}
          >
            <div
              ref={progressBarRef}
              className="skull-progress-bar"
              style={{ width: '100%', transform: 'scaleX(0)' }}
            />
            <canvas ref={skullCanvasRef} className="skull-canvas" />
            <div className="skull-vignette skull-vignette--light" />

            {!readyToShatter && (
              <div
                ref={scrollCueRef}
                className="skull-scroll-cue"
              >
                <span className="skull-scroll-cue__text">Scroll</span>
                <span className="skull-scroll-cue__line" />
              </div>
            )}

            {readyToShatter && stage !== 'shattering' && (
              <div className="shatter-prompt">
                <div className="shatter-prompt__ring">
                  <div className="shatter-prompt__dot" />
                </div>
                <span className="shatter-prompt__label">Tap Screen to Enter</span>
              </div>
            )}
          </div>
        </div>
      )}

      {stage === 'shattering' && (
        <Suspense fallback={null}>
          <GlassShatterCanvas
            impact={impactPt}
            preloadedImage={finalImgRef.current}
            imageUrl="/frames/trinity_final.jpg"
            onFirstFrameRendered={handleFirstShatterFrame}
            onComplete={() => {
              setStage('done');
              onEnterDashboard();
            }}
          />
        </Suspense>
      )}
    </div>
  );
}
