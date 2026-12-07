/**
 * Create Ara — 3.5-Second Craft-Desk Animated Logo Reveal
 *
 * Continuous landscape animation on warm cream paper:
 *   0.0s – 0.6s : Desk crafts come alive (yarn rolls, crochet flower moves, hoop stitches,
 *                 paintbrushes lift, mehendi cone draws a delicate curve)
 *   0.6s – 1.5s : Yarn unravels & curls, pipe cleaner bends into a flower, embroidery loops,
 *                 paper folds into origami, clay flower shapes, brush strokes, pencil outlines,
 *                 mehendi lines flow
 *   1.5s – 2.5s : Coordinated swirl into the empty centre; dusty rose C forms first, then cream
 *                 & sage arches, then chocolate-brown CREATE അറ lettering underneath
 *   2.5s – 3.5s : Transforms into exact glossy 3D createara.png with subtle bounce & soft glow
 */

window.CREATE_ARA_WELCOME_ANIM = (() => {
  const TOTAL_MS = 3500;

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);
  const easeInOutCubic = (t) => {
    const x = clamp01(t);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };

  function settleScale(p) {
    if (p <= 0) return 0.94;
    if (p >= 1) return 1;
    const decay = Math.exp(-5.0 * p);
    return 1 - 0.055 * decay * Math.cos(p * Math.PI * 2.4);
  }

  function cubicPoint(p0, p1, p2, p3, t) {
    const u = 1 - t;
    return {
      x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
      y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y
    };
  }

  function start({ canvas, img, onComplete }) {
    if (!canvas) return () => {};
    const ctx = canvas.getContext('2d');

    const rect = canvas.getBoundingClientRect();
    const W = Math.max(320, Math.round(rect.width || window.innerWidth || 800));
    const H = Math.max(240, Math.round(rect.height || window.innerHeight || 540));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;

    // Centered logo target box matching 905x603 (3:2)
    const maxLogoW = Math.min(W * 0.66, 460);
    const maxLogoH = H * 0.56;
    let logoW = maxLogoW;
    let logoH = logoW * (603 / 905);
    if (logoH > maxLogoH) {
      logoH = maxLogoH;
      logoW = logoH * (905 / 603);
    }
    const ox = (W - logoW) / 2;
    const oy = (H - logoH) / 2;
    const pt = (nx, ny) => ({ x: ox + nx * logoW, y: oy + ny * logoH });

    const cCurve = {
      p0: pt(0.55, 0.14),
      p1: pt(0.24, 0.02),
      p2: pt(0.15, 0.62),
      p3: pt(0.45, 0.64)
    };
    const creamArch = {
      p0: pt(0.38, 0.53),
      p1: pt(0.55, 0.18),
      p2: pt(0.74, 0.44),
      p3: pt(0.71, 0.69)
    };
    const sageArch = {
      p0: pt(0.42, 0.56),
      p1: pt(0.55, 0.31),
      p2: pt(0.68, 0.48),
      p3: pt(0.67, 0.69)
    };

    // Perimeter craft-desk positions scaled smoothly to full screen
    const desk = {
      yarn: { x: W * 0.13, y: H * 0.18 },
      crochetFlower: { x: W * 0.24, y: H * 0.14 },
      pipeCleaner: { x: W * 0.11, y: H * 0.50 },
      brushes: { x: W * 0.14, y: H * 0.81 },
      pencil: { x: W * 0.28, y: H * 0.86 },
      clay: { x: W * 0.42, y: H * 0.88 },
      hoop: { x: W * 0.86, y: H * 0.20 },
      paper: { x: W * 0.88, y: H * 0.51 },
      mehendi: { x: W * 0.83, y: H * 0.83 }
    };
    const strokeScale = logoW / 300;

    let rafId = null;
    let startTime = null;
    let completed = false;

    function drawWarmPaperDesk(tSec) {
      const bg = ctx.createRadialGradient(W * 0.78, H * 0.18, 20, W * 0.5, H * 0.5, W * 0.8);
      bg.addColorStop(0, '#FAF0E2');
      bg.addColorStop(0.55, '#F3E3CE');
      bg.addColorStop(1, '#E7D1B7');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Soft sunlit leaf-shadow accents in upper-right corner
      ctx.save();
      ctx.fillStyle = 'rgba(130, 92, 66, 0.045)';
      ctx.beginPath();
      ctx.ellipse(W - 45, 28, 70, 22, -0.45, 0, Math.PI * 2);
      ctx.ellipse(W - 18, 66, 54, 16, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Subtle paper speckles
      ctx.save();
      ctx.fillStyle = 'rgba(92, 46, 29, 0.04)';
      for (let i = 0; i < 24; i++) {
        const px = ((i * 97 + 23) % W);
        const py = ((i * 53 + 41) % H);
        ctx.fillRect(px, py, 1.5, 1.5);
      }
      ctx.restore();

      // Finishing soft glow behind center (2.5s - 3.5s)
      if (tSec >= 2.45) {
        const gP = easeOutCubic((tSec - 2.45) / 0.75);
        const glow = ctx.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, 210);
        glow.addColorStop(0, `rgba(255, 246, 234, ${0.78 * gP})`);
        glow.addColorStop(0.55, `rgba(235, 198, 174, ${0.32 * gP})`);
        glow.addColorStop(1, 'rgba(235, 198, 174, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, W, H);
      }
    }

    function drawPartialCubic(curve, progress, strokeStyle, width, dash = []) {
      if (progress <= 0) return;
      const steps = 46;
      const maxStep = Math.max(1, Math.floor(steps * clamp01(progress)));
      ctx.save();
      ctx.beginPath();
      const first = cubicPoint(curve.p0, curve.p1, curve.p2, curve.p3, 0);
      ctx.moveTo(first.x, first.y);
      for (let i = 1; i <= maxStep; i++) {
        const p = cubicPoint(curve.p0, curve.p1, curve.p2, curve.p3, i / steps);
        ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.setLineDash(dash);
      ctx.stroke();
      ctx.restore();
    }

    function drawDeskCrafts(tSec, swirlP, craftFade) {
      if (craftFade <= 0.01) return;

      const center = { x: W / 2, y: H / 2 };
      const posAt = (base, idx) => {
        if (swirlP <= 0) return { x: base.x, y: base.y, s: 1 };
        const angle = swirlP * Math.PI * 1.45 + idx * 0.7;
        const rScale = 1 - easeInOutCubic(swirlP);
        const dx = (base.x - center.x) * rScale;
        const dy = (base.y - center.y) * rScale;
        const cos = Math.cos(angle * 0.55);
        const sin = Math.sin(angle * 0.55);
        return {
          x: center.x + dx * cos - dy * sin,
          y: center.y + dx * sin + dy * cos,
          s: lerp(1, 0.35, swirlP)
        };
      };

      // 1. Crochet yarn ball (0-0.6s rolls; 0.6-1.5s unravels & curls)
      {
        const roll = clamp01(tSec / 0.6) * 14;
        const unravel = clamp01((tSec - 0.55) / 0.9);
        const p = posAt({ x: desk.yarn.x + roll, y: desk.yarn.y }, 0);
        ctx.save();
        ctx.globalAlpha = craftFade;
        ctx.translate(p.x, p.y);
        ctx.scale(p.s, p.s);
        ctx.rotate(roll * 0.08);
        ctx.shadowColor = 'rgba(68, 29, 17, 0.16)';
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 4;
        ctx.fillStyle = '#DF7370';
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#B44E4D';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(-4, -2, 16, 0.2, 2.8);
        ctx.arc(4, 3, 15, -2.6, 0.4);
        ctx.arc(0, 0, 10, 0.5, 3.8);
        ctx.stroke();
        // Unraveling curling yarn strand (0.6 - 1.5s)
        if (unravel > 0) {
          ctx.strokeStyle = '#DF7370';
          ctx.lineWidth = 3;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(14, 14);
          ctx.bezierCurveTo(
            26 + unravel * 18, 26,
            10 + unravel * 36, 48,
            34 + unravel * 26, 40 + Math.sin(tSec * 7) * 6
          );
          ctx.stroke();
        }
        ctx.restore();
      }

      // 2. Crochet flower (0-0.6s gently moves)
      {
        const sway = Math.sin(tSec * 6) * (tSec < 1.5 ? 0.16 : 0.08);
        const p = posAt(desk.crochetFlower, 1);
        ctx.save();
        ctx.globalAlpha = craftFade;
        ctx.translate(p.x, p.y);
        ctx.scale(p.s, p.s);
        ctx.rotate(sway);
        ctx.fillStyle = '#F6DEC3';
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * 8, Math.sin(a) * 8, 6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#C95655';
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 3. Pipe cleaner (0.6-1.5s bends into a flower shape)
      {
        const bend = easeInOutCubic((tSec - 0.55) / 0.88);
        const p = posAt(desk.pipeCleaner, 2);
        ctx.save();
        ctx.globalAlpha = craftFade;
        ctx.translate(p.x, p.y);
        ctx.scale(p.s, p.s);
        ctx.strokeStyle = '#9DB07C';
        ctx.lineWidth = 4.8;
        ctx.lineCap = 'round';
        if (bend < 0.25) {
          ctx.beginPath();
          ctx.moveTo(-22, 10);
          ctx.quadraticCurveTo(0, -10 * Math.sin(tSec * 5), 22, -6);
          ctx.stroke();
        } else {
          // Bending into 5-petal pipe-cleaner flower
          const r = 10 * bend;
          ctx.beginPath();
          for (let a = 0; a <= Math.PI * 2 * bend; a += 0.18) {
            const pr = 5 + r * Math.abs(Math.sin(2.5 * a));
            const fx = Math.cos(a) * pr;
            const fy = Math.sin(a) * pr;
            if (a === 0) ctx.moveTo(fx, fy);
            else ctx.lineTo(fx, fy);
          }
          ctx.stroke();
          ctx.fillStyle = '#DF7370';
          ctx.beginPath();
          ctx.arc(0, 0, 4 * bend, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 4. Embroidery hoop + stitching thread loops (0-1.5s)
      {
        const stitchP = clamp01(tSec / 1.45);
        const p = posAt(desk.hoop, 3);
        ctx.save();
        ctx.globalAlpha = craftFade;
        ctx.translate(p.x, p.y);
        ctx.scale(p.s, p.s);
        ctx.shadowColor = 'rgba(68, 29, 17, 0.14)';
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 4;
        // Beechwood hoop
        ctx.fillStyle = '#F7EFE3';
        ctx.strokeStyle = '#B8875A';
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.arc(0, 0, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Screw clasp
        ctx.fillStyle = '#9C6B3F';
        ctx.fillRect(-5, -36, 10, 6);
        // Stitched floral embroidery loops growing inside hoop
        ctx.strokeStyle = '#7A915D';
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(-4, 4, 14, -Math.PI * 0.85, -Math.PI * 0.85 + Math.PI * 1.4 * stitchP);
        ctx.stroke();
        if (stitchP > 0.35) {
          const lp = clamp01((stitchP - 0.35) / 0.65);
          ctx.strokeStyle = '#DF7370';
          ctx.beginPath();
          ctx.arc(6, -5, 7 * lp, 0, Math.PI * 1.8 * lp);
          ctx.stroke();
        }
        // Moving steel needle
        const na = stitchP * Math.PI * 2.2;
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(na) * 10, Math.sin(na) * 10);
        ctx.lineTo(Math.cos(na) * 24, Math.sin(na) * 24);
        ctx.stroke();
        ctx.restore();
      }

      // 5. Paper folding into small origami shape (0.6-1.5s)
      {
        const fold = easeInOutCubic((tSec - 0.55) / 0.85);
        const p = posAt(desk.paper, 4);
        ctx.save();
        ctx.globalAlpha = craftFade;
        ctx.translate(p.x, p.y);
        ctx.scale(p.s, p.s);
        ctx.shadowColor = 'rgba(68, 29, 17, 0.14)';
        ctx.shadowBlur = 7;
        ctx.shadowOffsetY = 3;
        const inset = 12 * fold;
        ctx.fillStyle = '#FBF2E4';
        ctx.strokeStyle = '#B4937A';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, -22 + inset * 0.2);
        ctx.lineTo(22 - inset * 0.4, 0);
        ctx.lineTo(0, 22 - inset * 0.2);
        ctx.lineTo(-22 + inset * 0.4, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Origami crease lines
        ctx.beginPath();
        ctx.moveTo(0, -22 + inset * 0.2);
        ctx.lineTo(0, 22 - inset * 0.2);
        if (fold > 0.2) {
          ctx.moveTo(-22 + inset * 0.4, 0);
          ctx.lineTo(22 - inset * 0.4, 0);
        }
        ctx.stroke();
        ctx.restore();
      }

      // 6. Clay flower shaping (0.6-1.5s)
      {
        const bloom = easeOutCubic((tSec - 0.6) / 0.85);
        const p = posAt(desk.clay, 5);
        ctx.save();
        ctx.globalAlpha = craftFade;
        ctx.translate(p.x, p.y);
        ctx.scale(p.s, p.s);
        const petalDist = 9 * bloom;
        ctx.fillStyle = '#DF7370';
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2 + bloom * 0.4;
          ctx.beginPath();
          ctx.ellipse(
            Math.cos(a) * petalDist,
            Math.sin(a) * petalDist,
            6.5,
            4.5,
            a,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
        ctx.fillStyle = '#9DB07C';
        ctx.beginPath();
        ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 7. Paintbrushes lifting (0-0.6s) & making a soft colour stroke (0.6-1.5s)
      {
        const lift = easeOutCubic(tSec / 0.55);
        const strokeP = easeInOutCubic((tSec - 0.58) / 0.85);
        const p = posAt({ x: desk.brushes.x, y: desk.brushes.y - lift * 8 }, 6);
        ctx.save();
        ctx.globalAlpha = craftFade;
        ctx.translate(p.x, p.y);
        ctx.scale(p.s, p.s);
        if (strokeP > 0) {
          ctx.strokeStyle = 'rgba(223, 115, 112, 0.55)';
          ctx.lineWidth = 8;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(8, -14);
          ctx.quadraticCurveTo(22, -24, 22 + 26 * strokeP, -18 - 10 * strokeP);
          ctx.stroke();
        }
        // Brush handle & bristles
        ctx.rotate(-0.6 + Math.sin(tSec * 6) * 0.12);
        ctx.strokeStyle = '#9C6644';
        ctx.lineWidth = 4.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-20, 14);
        ctx.lineTo(6, -6);
        ctx.stroke();
        ctx.fillStyle = '#CBD5E1';
        ctx.fillRect(5, -9, 6, 4);
        ctx.fillStyle = '#DF7370';
        ctx.beginPath();
        ctx.moveTo(10, -8);
        ctx.quadraticCurveTo(22, -16, 17, -4);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // 8. Pencil drawing a curved outline (0.6-1.5s)
      {
        const drawP = easeInOutCubic((tSec - 0.6) / 0.85);
        const p = posAt(desk.pencil, 7);
        ctx.save();
        ctx.globalAlpha = craftFade;
        ctx.translate(p.x, p.y);
        ctx.scale(p.s, p.s);
        if (drawP > 0) {
          ctx.strokeStyle = 'rgba(92, 46, 29, 0.55)';
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.arc(10, -14, 18, Math.PI, Math.PI + Math.PI * 1.1 * drawP);
          ctx.stroke();
        }
        ctx.setLineDash([]);
        ctx.rotate(-0.55);
        ctx.strokeStyle = '#E09F5A';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(-16, 6);
        ctx.lineTo(10, -6);
        ctx.stroke();
        ctx.fillStyle = '#4A200E';
        ctx.beginPath();
        ctx.moveTo(10, -8);
        ctx.lineTo(17, -7);
        ctx.lineTo(10, -4);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // 9. Mehendi cone & flowing delicate curved patterns (0-1.5s)
      {
        const flowP = clamp01(tSec / 1.45);
        const p = posAt(desk.mehendi, 8);
        ctx.save();
        ctx.globalAlpha = craftFade;
        ctx.translate(p.x, p.y);
        ctx.scale(p.s, p.s);
        // Delicate curved henna swirl
        ctx.strokeStyle = '#683016';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-8, -4);
        ctx.bezierCurveTo(
          -22 * flowP, -22 * flowP,
          -44 * flowP, -6 * flowP,
          -34 * flowP, -30 * flowP
        );
        ctx.stroke();
        // Henna dots
        ctx.fillStyle = '#683016';
        if (flowP > 0.4) {
          ctx.beginPath();
          ctx.arc(-38 * flowP, -34 * flowP, 2, 0, Math.PI * 2);
          ctx.arc(-44 * flowP, -28 * flowP, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
        // Mehendi cone
        ctx.fillStyle = '#7C3E21';
        ctx.beginPath();
        ctx.moveTo(22, 14);
        ctx.lineTo(-7, -3);
        ctx.lineTo(-1, -10);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    function renderFrame(now) {
      if (!startTime) startTime = now;
      const elapsed = now - startTime;
      const tSec = Math.min(elapsed, TOTAL_MS) / 1000;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, W, H);

      drawWarmPaperDesk(tSec);

      // Phase controls
      const swirlP = clamp01((tSec - 1.48) / 0.72); // 1.48 -> 2.20s coordinated swirl
      const craftFade = tSec < 1.95 ? 1 : 1 - clamp01((tSec - 1.95) / 0.45);
      const pFinal = clamp01((tSec - 2.5) / 1.0);   // 2.50 -> 3.50s glossy 3D transform + bounce

      // Draw perimeter craft desk items + swirling entry
      drawDeskCrafts(tSec, swirlP, craftFade);

      // Subtle bounce transform around center during 2.5 - 3.5s
      const scale = pFinal > 0 ? settleScale(pFinal) : 1;
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.scale(scale, scale);
      ctx.translate(-W / 2, -H / 2);

      // 1.5s - 2.5s: Hand-drawn logo construction in the centre
      if (tSec >= 1.5 && pFinal < 0.75) {
        const drawnAlpha = pFinal > 0 ? 1 - pFinal / 0.75 : 1;
        ctx.save();
        ctx.globalAlpha = drawnAlpha;

        // 1.50 - 1.95s: Dusty rose C-shaped symbol forms first
        const roseP = easeOutCubic((tSec - 1.5) / 0.45);
        drawPartialCubic(cCurve, roseP, '#DF7370', 29 * strokeScale);
        drawPartialCubic(cCurve, roseP, '#EAA3A0', 9 * strokeScale);

        // 1.78 - 2.18s: Cream & sage arches follow
        const creamP = easeOutCubic((tSec - 1.78) / 0.38);
        const sageP = easeOutCubic((tSec - 1.9) / 0.36);
        drawPartialCubic(creamArch, creamP, '#F6DEC3', 17 * strokeScale);
        drawPartialCubic(sageArch, sageP, '#9DB07C', 14 * strokeScale);

        // 2.08 - 2.50s: Chocolate-brown CREATE അറ lettering drawn underneath
        const textP = easeInOutCubic((tSec - 2.08) / 0.42);
        if (textP > 0 && img && img.complete && img.naturalWidth > 0) {
          const splitY = 0.755;
          const sy = img.naturalHeight * splitY;
          const sh = img.naturalHeight - sy;
          const dy = oy + logoH * splitY;
          const dh = logoH * (1 - splitY);

          ctx.save();
          ctx.beginPath();
          ctx.rect(ox - 6, dy - 6, (logoW + 12) * textP, dh + 12);
          ctx.clip();
          ctx.drawImage(img, 0, sy, img.naturalWidth, sh, ox, dy, logoW, dh);
          ctx.restore();
        }
        ctx.restore();
      }

      // 2.5s - 3.5s: Transform smoothly into the exact glossy 3D CREATE അറ logo
      if (tSec >= 2.48 && img && img.complete && img.naturalWidth > 0) {
        const glossyFade = easeOutCubic((tSec - 2.48) / 0.32);
        ctx.save();
        ctx.globalAlpha = glossyFade;
        ctx.shadowColor = 'rgba(68, 29, 17, 0.22)';
        ctx.shadowBlur = 16;
        ctx.shadowOffsetY = 6;
        ctx.drawImage(img, ox, oy, logoW, logoH);
        ctx.restore();
      }

      ctx.restore();
      ctx.restore();

      if (elapsed < TOTAL_MS) {
        rafId = requestAnimationFrame(renderFrame);
      } else if (!completed) {
        completed = true;
        if (typeof onComplete === 'function') onComplete();
      }
    }

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }

  return { start, TOTAL_MS };
})();
