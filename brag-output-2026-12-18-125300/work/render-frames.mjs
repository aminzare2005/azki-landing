import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve('brag-output-2026-12-18-125300/work/frames');
const FPS = 30;
const DURATION = 7.5;
const TOTAL_FRAMES = Math.round(FPS * DURATION); // 225

const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
const easeInOutCubic = (t) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

function sampleKeyframes(kfs, t) {
  if (t <= kfs[0].t) return kfs[0].v;
  if (t >= kfs[kfs.length - 1].t) return kfs[kfs.length - 1].v;
  for (let i = 0; i < kfs.length - 1; i++) {
    const a = kfs[i];
    const b = kfs[i + 1];
    if (t >= a.t && t <= b.t) {
      return lerp(a.v, b.v, (t - a.t) / (b.t - a.t));
    }
  }
  return kfs[kfs.length - 1].v;
}

function precomputeSimulation() {
  const mascotCx = 960;
  const mascotCy = 500;

  const cursorWaypoints = [
    { t: 0.0, x: 1540, y: 780 },
    { t: 1.35, x: 1540, y: 780 },
    { t: 2.00, x: 1560, y: 240 },
    { t: 2.70, x: 340, y: 280 },
    { t: 3.40, x: 1480, y: 820 },
    { t: 3.95, x: 440, y: 780 },
    { t: 4.50, x: mascotCx + 14, y: mascotCy + 18 },
    { t: 5.55, x: mascotCx + 14, y: mascotCy + 18 },
    { t: 6.35, x: 1500, y: 780 },
    { t: 7.5, x: 1500, y: 780 },
  ];

  const simHz = 60;
  const simSteps = Math.round(DURATION * simHz) + 1;
  const sim = [];
  let currX = 0;
  let currY = 0;

  for (let s = 0; s < simSteps; s++) {
    const t = s / simHz;
    let cx = cursorWaypoints[0].x;
    let cy = cursorWaypoints[0].y;
    for (let i = 0; i < cursorWaypoints.length - 1; i++) {
      const a = cursorWaypoints[i];
      const b = cursorWaypoints[i + 1];
      if (t >= a.t && t <= b.t) {
        const u = easeInOutCubic((t - a.t) / (b.t - a.t));
        cx = lerp(a.x, b.x, u);
        cy = lerp(a.y, b.y, u);
        break;
      }
    }

    let targetX = 0;
    let targetY = 0;
    if (t >= 1.35 && t < 4.55) {
      targetX = clamp((cx - mascotCx) / (1920 * 0.32), -1, 1);
      targetY = clamp((cy - mascotCy) / (1080 * 0.34), -1, 1);
    }

    currX += (targetX - currX) * 0.14;
    currY += (targetY - currY) * 0.14;
    if (t >= 6.5) {
      const fade = 1 - clamp((t - 6.5) / 0.5);
      currX *= fade;
      currY *= fade;
    }
    sim.push({ t, cx, cy, mx: currX, my: currY });
  }
  return sim;
}

const SIM = precomputeSimulation();
function getSimAt(t) {
  const idx = Math.min(SIM.length - 1, Math.max(0, Math.round(t * 60)));
  return SIM[idx];
}

function pillState(t, enterStart, enterEnd, exitStart, exitEnd) {
  if (t < enterStart || t > exitEnd) return { opacity: 0, dy: 18, visible: false };
  if (t < enterEnd) {
    const u = easeOutCubic((t - enterStart) / (enterEnd - enterStart));
    return { opacity: u, dy: lerp(18, 0, u), visible: true };
  }
  if (t > exitStart) {
    const u = easeInOutCubic((t - exitStart) / (exitEnd - exitStart));
    return { opacity: 1 - u, dy: lerp(0, -14, u), visible: true };
  }
  return { opacity: 1, dy: 0, visible: true };
}

function renderBibataCursor(x, y, scale, isHand) {
  if (isHand) {
    return `
    <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${(scale * 0.24).toFixed(4)}) translate(-114, -24)">
      <path d="M120.764 243.559C106.064 243.654 94.9315 234.669 87.33 226.47C79.4457 217.966 72.2147 206.838 65.6646 196.382C64.2676 194.152 62.8936 191.939 61.5335 189.749C56.2005 181.16 51.0808 172.915 45.6262 165.321C38.7567 155.756 32.4011 148.765 26.3033 144.633L15.5723 137.361L19.7447 125.088L21.19 121.644C21.9919 119.999 23.1992 117.834 24.9231 115.515C28.3468 110.91 34.2913 105.096 43.5504 102.37C55.11 98.9669 67.7847 101.278 81.7607 109.426V53.5426C81.7607 33.8583 92.6922 13.7197 113.92 13.7197C135.148 13.7197 146.079 33.8583 146.079 53.5426V68.5677C148.285 68.8131 150.453 69.277 152.536 69.9474C157.658 71.5961 162.433 74.4963 166.346 78.4184C171.172 77.2686 176.261 77.2401 181.23 78.443C187.462 79.9516 192.776 83.1349 196.914 87.5425C202.677 86.2935 208.508 86.7836 213.723 88.5338C228.189 93.3895 238.812 108.053 236.948 126.259L225.329 242.882L120.764 243.559Z" fill="#000000" />
      <path d="M120.654 226.56L209.928 225.982L220.035 124.547C222.154 103.987 196.764 95.4317 189.716 114.404C189.805 91.6041 166.436 88.7513 159.398 104.26C160.279 85.423 136.433 78.1324 129.079 94.1164V53.5431C129.079 23.1126 98.7605 23.1126 98.7605 53.5431V144.834C48.2297 94.1168 35.8398 130.561 35.8398 130.561C70.1776 153.83 91.1807 226.751 120.654 226.56Z" fill="#ffffff" />
    </g>`;
  }
  return `
  <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${(scale * 0.24).toFixed(4)}) translate(-50, -32)">
    <path d="M201.163 133.54L201.149 133.528L201.134 133.515L91.6855 36.4935C86.5144 31.7659 81.4269 27.9549 76.5421 25.525C71.7671 23.1497 66.0861 21.5569 60.4133 23.1213C54.3118 24.8039 50.4875 29.4674 48.3639 34.759C46.3122 39.8715 45.4999 46.2787 45.4999 53.5383L45.4999 200.431V200.493L45.5008 200.555C45.6218 208.862 50.4279 217.843 55.9963 223.894C58.8934 227.043 62.5163 229.986 66.6704 231.742C70.9172 233.537 76.217 234.254 81.4691 231.884C85.7536 229.951 89.6754 226.055 92.8565 222.651C94.6841 220.695 96.8336 218.252 99.0355 215.749C100.71 213.847 102.414 211.91 104.03 210.126C112.189 201.122 121.346 192.286 132.161 187.407C143.013 182.511 155.809 181.375 167.963 181.146C170.959 181.089 173.85 181.087 176.65 181.085H176.663H176.686C179.447 181.083 182.164 181.081 184.662 181.019C189.231 180.906 194.643 180.609 198.777 178.88C208.711 174.723 210.972 163.838 210.753 156.445C210.521 148.596 207.57 139.272 201.163 133.54Z" fill="#ffffff" stroke="#000000" stroke-width="17"/>
  </g>`;
}

function renderMascot(t, mx, my, cx, cy, scale) {
  // Periodic float (2.5s cycle -> 3 exact cycles in 7.5s for seamless loop)
  const floatPhase = (t % 2.5) / 2.5;
  const floatY = -6 * (0.5 - 0.5 * Math.cos(floatPhase * 2 * Math.PI));

  let eyeScaleY = 1;
  for (const bt of [0.65, 3.10, 6.70]) {
    const dt = t - bt;
    if (dt >= 0 && dt <= 0.16) {
      const p = dt / 0.16;
      eyeScaleY = p < 0.5 ? lerp(1, 0.08, p * 2) : lerp(0.08, 1, (p - 0.5) * 2);
    }
  }

  let hopSx = 1;
  let hopSy = 1;
  let hopTy = 0;
  let browPopY = my * 3;
  let confettiOpacity = 0;
  let confettiScale = 0.45;
  let confettiRot = -10;

  for (const ct of [4.50, 5.55]) {
    if (t >= ct && t <= ct + 0.72) {
      const p = (t - ct) / 0.72;
      hopSx = sampleKeyframes(
        [
          { t: 0, v: 1 },
          { t: 0.18, v: 1.08 },
          { t: 0.45, v: 0.94 },
          { t: 0.72, v: 1.03 },
          { t: 1.0, v: 1 },
        ],
        p
      );
      hopSy = sampleKeyframes(
        [
          { t: 0, v: 1 },
          { t: 0.18, v: 0.91 },
          { t: 0.45, v: 1.08 },
          { t: 0.72, v: 0.97 },
          { t: 1.0, v: 1 },
        ],
        p
      );
      hopTy = sampleKeyframes(
        [
          { t: 0, v: 0 },
          { t: 0.18, v: 6 },
          { t: 0.45, v: -18 },
          { t: 0.72, v: 2 },
          { t: 1.0, v: 0 },
        ],
        p
      );

      if (p < 0.35) browPopY = lerp(my * 3, -9, easeOutCubic(p / 0.35));
      else if (p < 0.65) browPopY = -9;
      else browPopY = lerp(-9, my * 3, easeOutCubic((p - 0.65) / 0.35));

      confettiOpacity = sampleKeyframes(
        [
          { t: 0, v: 0 },
          { t: 0.2, v: 1 },
          { t: 0.72, v: 1 },
          { t: 1.0, v: 0 },
        ],
        p
      );
      confettiScale = sampleKeyframes(
        [
          { t: 0, v: 0.5 },
          { t: 0.25, v: 1.12 },
          { t: 0.7, v: 1.22 },
          { t: 1.0, v: 1.32 },
        ],
        p
      );
      confettiRot = sampleKeyframes(
        [
          { t: 0, v: -12 },
          { t: 0.25, v: 4 },
          { t: 0.7, v: 9 },
          { t: 1.0, v: 14 },
        ],
        p
      );
    }
  }

  const headRot = mx * 9;
  const featTx = mx * 10;
  const featTy = my * 7;

  const s = scale;
  const ox = cx - 200 * s;
  const oy = cy - 200 * s;

  return `
  <g transform="translate(${ox.toFixed(2)}, ${oy.toFixed(2)}) scale(${s.toFixed(4)})">
    <g transform="translate(200, 200) scale(${hopSx.toFixed(4)}, ${hopSy.toFixed(4)}) translate(0, ${hopTy.toFixed(2)}) translate(-200, -200)">
      <defs>
        <linearGradient id="azkiV-skinGrad" x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stop-color="#ffe1d1" />
          <stop offset="65%" stop-color="#f8bca8" />
          <stop offset="100%" stop-color="#ee9e88" />
        </linearGradient>
        <radialGradient id="azkiV-cheekBlush" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stop-color="#ff8e7a" stop-opacity="0.45" />
          <stop offset="100%" stop-color="#ff8e7a" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="azkiV-hairGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1a6cff" />
          <stop offset="100%" stop-color="#0044e0" />
        </linearGradient>
        <linearGradient id="azkiV-hairDarkGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0d58f5" />
          <stop offset="100%" stop-color="#0033b8" />
        </linearGradient>
        <linearGradient id="azkiV-mustacheGrad" x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stop-color="#227bff" />
          <stop offset="55%" stop-color="#0a52f0" />
          <stop offset="100%" stop-color="#0034b8" />
        </linearGradient>
        <linearGradient id="azkiV-noseGrad" x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stop-color="#ffd0be" />
          <stop offset="100%" stop-color="#eb937c" />
        </linearGradient>
      </defs>

      <g opacity="${confettiOpacity.toFixed(3)}" transform="translate(200, 160) rotate(${confettiRot.toFixed(2)}) scale(${confettiScale.toFixed(3)}) translate(-200, -160)">
        <circle cx="62" cy="94" r="6" fill="#38bdf8" />
        <circle cx="338" cy="88" r="7" fill="#fbbf24" />
        <circle cx="52" cy="235" r="6" fill="#34d399" />
        <circle cx="348" cy="225" r="6" fill="#a78bfa" />
        <rect x="104" y="54" width="11" height="11" rx="2.5" fill="#fb7185" transform="rotate(25 109 59)" />
        <rect x="288" y="54" width="10" height="10" rx="2.5" fill="#38bdf8" transform="rotate(-20 293 59)" />
      </g>

      <g transform="translate(200, 212)">
        <g transform="translate(0, ${floatY.toFixed(2)}) rotate(${headRot.toFixed(2)})">
          <g transform="rotate(-4)">
            <g>
              <ellipse cx="-88" cy="24" rx="14" ry="18" fill="#f0a892" />
              <ellipse cx="-87" cy="25" rx="7" ry="10" fill="#dc8973" />
            </g>
            <g>
              <ellipse cx="88" cy="14" rx="13" ry="17" fill="#f0a892" />
              <ellipse cx="87" cy="15" rx="6.5" ry="9" fill="#dc8973" />
            </g>

            <path d="M -86,-42 C -94,-20 -92,14 -82,30 L 82,24 C 90,8 90,-26 84,-46 Z" fill="#0036bf" />

            <path
              d="M -76,-52 C -78,-10 -78,28 -72,56 C -66,80 -44,88 -22,86 C -10,85 -4,83 0,83 C 4,83 10,85 22,86 C 46,88 68,78 74,54 C 80,26 80,-14 76,-54 Z"
              fill="url(#azkiV-skinGrad)"
            />
            <path
              d="M -76,-52 C -30,-56 26,-56 76,-54 L 76,-42 C 26,-44 -30,-44 -76,-40 Z"
              fill="#d98b76"
              opacity="0.28"
            />
            <ellipse cx="-46" cy="16" rx="28" ry="20" fill="url(#azkiV-cheekBlush)" />
            <ellipse cx="46" cy="16" rx="28" ry="20" fill="url(#azkiV-cheekBlush)" />

            <g transform="translate(${featTx.toFixed(2)}, ${featTy.toFixed(2)})">
              <g transform="translate(-26, -6)">
                <g transform="scale(1, ${eyeScaleY.toFixed(3)})">
                  <ellipse cx="0" cy="0" rx="5.5" ry="6.2" fill="#181a20" />
                  <circle cx="-1.8" cy="-2" r="1.8" fill="#ffffff" />
                </g>
              </g>
              <g transform="translate(26, -6)">
                <g transform="scale(1, ${eyeScaleY.toFixed(3)})">
                  <ellipse cx="0" cy="0" rx="5.5" ry="6.2" fill="#181a20" />
                  <circle cx="-1.8" cy="-2" r="1.8" fill="#ffffff" />
                </g>
              </g>

              <g transform="translate(0, ${browPopY.toFixed(2)})">
                <rect x="-42" y="-29" width="28" height="10" rx="5" fill="#0d58f5" transform="rotate(-11, -28, -24)" />
                <rect x="14" y="-29" width="28" height="10" rx="5" fill="#0d58f5" transform="rotate(2, 28, -24)" />
              </g>

              <g transform="translate(0, 42)">
                <path d="M -22,-6 C -20,16 -10,22 0,22 C 10,22 20,16 22,-6 Z" fill="#e6927c" />
                <path d="M -17,-5 C -15,12 -7,17 0,17 C 7,17 15,12 17,-5 Z" fill="#6d2222" />
                <ellipse cx="0" cy="9" rx="10" ry="6" fill="#b85656" />
                <path d="M -13,-5 L 13,-5 C 12,-1 7,0 0,0 C -7,0 -12,-1 -13,-5 Z" fill="#ffffff" />
              </g>

              <g transform="translate(-1, 20)">
                <path
                  d="M 2,4 C -10,4 -24,10 -44,10 C -66,10 -78,2 -86,6 C -94,10 -94,26 -82,36 C -68,48 -38,48 -18,36 C -6,29 2,18 2,10 C 2,6 2,4 2,4 Z"
                  fill="url(#azkiV-mustacheGrad)"
                />
              </g>
              <g transform="translate(1, 20)">
                <path
                  d="M -2,4 C 10,4 24,10 44,10 C 66,10 78,2 86,6 C 94,10 94,26 82,36 C 68,48 38,48 18,36 C 6,29 -2,18 -2,10 C -2,6 -2,4 -2,4 Z"
                  fill="url(#azkiV-mustacheGrad)"
                />
              </g>

              <g transform="translate(0, 6)">
                <path
                  d="M 0,-16 C 4,-16 7,-4 9,8 C 11,10 12,13 9,15 C 7,16 5,15 3,17 C 1,19 -1,19 -3,17 C -5,15 -7,16 -9,15 C -12,13 -11,10 -9,8 C -7,-4 -4,-16 0,-16 Z"
                  fill="url(#azkiV-noseGrad)"
                />
                <ellipse cx="-1.5" cy="-2" rx="2.2" ry="7" fill="#ffe6d9" opacity="0.55" />
              </g>
            </g>

            <g transform="translate(0, -68)">
              <rect x="-92" y="16" width="54" height="19" rx="9.5" fill="url(#azkiV-hairDarkGrad)" />
              <rect x="-102" y="-6" width="166" height="26" rx="13" fill="url(#azkiV-hairGrad)" />
              <path
                d="M -90,-30 L 58,-30 C 86,-30 104,-10 104,12 C 104,32 88,46 66,46 C 46,46 32,32 32,14 C 32,-2 44,-12 58,-12 L -90,-6 C -98,-6 -104,-11 -104,-18 C -104,-25 -98,-30 -90,-30 Z"
                fill="url(#azkiV-hairGrad)"
              />
              <g transform="translate(66, 14)">
                <circle cx="0" cy="0" r="30" fill="url(#azkiV-hairDarkGrad)" />
                <path
                  d="M 2,0 C 2,-5 -5,-5 -6,0 C -7,8 2,12 9,8 C 17,3 17,-10 8,-16 C -3,-23 -18,-16 -21,-3 C -24,13 -11,26 6,26"
                  fill="none"
                  stroke="#002b99"
                  stroke-width="3.2"
                  stroke-linecap="round"
                />
              </g>
            </g>
          </g>
        </g>
      </g>
    </g>
  </g>`;
}

function renderFrame(frameIdx) {
  const t = frameIdx / FPS;
  const sim = getSimAt(t);

  let camScale = 2.38;
  if (t >= 1.35 && t < 2.25) camScale = lerp(2.38, 2.66, easeInOutCubic((t - 1.35) / 0.9));
  else if (t >= 2.25 && t < 4.20) camScale = 2.66;
  else if (t >= 4.20 && t < 4.85) camScale = lerp(2.66, 2.38, easeInOutCubic((t - 4.20) / 0.65));

  const mascotCx = 960;
  const mascotCy = 495;

  const phase = 2 * Math.PI * (t / DURATION);
  const orbShiftX = Math.sin(phase) * 42;
  const orbShiftY = Math.cos(phase) * 28;
  const spotScale = 1.0 + 0.04 * Math.sin(phase * 2);

  const p1 = pillState(t, -1.0, 0.0, 1.15, 1.35);
  const p2 = pillState(t, 1.45, 1.65, 4.20, 4.40);
  const p3 = pillState(t, 4.50, 4.70, 6.20, 6.40);
  const p4 = pillState(t, 6.48, 6.72, 10.0, 11.0);

  let cursorOpacity = 0;
  if (t >= 1.35 && t <= 6.30) {
    if (t < 1.52) cursorOpacity = (t - 1.35) / 0.17;
    else if (t > 6.05) cursorOpacity = 1 - (t - 6.05) / 0.25;
    else cursorOpacity = 1;
  }

  const distToMascot = Math.hypot(sim.cx - mascotCx, sim.cy - mascotCy);
  const isHoveringMascot = distToMascot < 230 && t >= 4.20 && t <= 6.10;
  const isClick1 = t >= 4.50 && t <= 4.62;
  const isClick2 = t >= 5.55 && t <= 5.67;
  const clickScale = isClick1 || isClick2 ? 0.85 : 1.0;

  let ripplesSvg = '';
  for (const ct of [4.50, 5.55]) {
    if (t >= ct && t <= ct + 0.50) {
      const rp = (t - ct) / 0.50;
      const rr = lerp(16, 180, easeOutCubic(rp));
      const ro = (1 - easeOutCubic(rp)) * 0.75;
      ripplesSvg += `<circle cx="${(mascotCx + 14).toFixed(1)}" cy="${(mascotCy + 18).toFixed(1)}" r="${rr.toFixed(1)}" fill="none" stroke="#38bdf8" stroke-width="4" opacity="${ro.toFixed(3)}" />`;
    }
  }

  const renderMainPill = (state) => `
  <g opacity="${state.opacity.toFixed(3)}" transform="translate(960, ${(945 + state.dy).toFixed(1)})">
    <rect x="-225" y="-32" width="450" height="64" rx="32" fill="#ffffff" fill-opacity="0.08" stroke="#ffffff" stroke-opacity="0.16" stroke-width="1.5" />
    <text x="0" y="9" text-anchor="middle" font-family="Inter, sans-serif" font-size="25" font-weight="700" fill="#f8fafc">Pure CSS + Vanilla JS <tspan fill="#38bdf8">· ~2.8 KB</tspan></text>
  </g>`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
  <defs>
    <filter id="orbBlur" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="110" />
    </filter>
    <radialGradient id="spotBlue" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0%" stop-color="#008fff" stop-opacity="0.38" />
      <stop offset="60%" stop-color="#1d4ed8" stop-opacity="0.14" />
      <stop offset="100%" stop-color="#070b14" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="spotPurple" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0%" stop-color="#8b5cf6" stop-opacity="0.24" />
      <stop offset="100%" stop-color="#070b14" stop-opacity="0" />
    </radialGradient>
    <pattern id="dotGrid" width="32" height="32" patternUnits="userSpaceOnUse">
      <circle cx="16" cy="16" r="1.2" fill="#ffffff" fill-opacity="0.08" />
    </pattern>
    <radialGradient id="dotMaskGrad" cx="0.5" cy="0.48" r="0.52">
      <stop offset="25%" stop-color="#ffffff" stop-opacity="1" />
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
    </radialGradient>
    <mask id="dotMask">
      <rect width="1920" height="1080" fill="url(#dotMaskGrad)" />
    </mask>
  </defs>

  <rect width="1920" height="1080" fill="#070b14" />

  <g filter="url(#orbBlur)">
    <circle cx="${(960 + orbShiftX * 0.4).toFixed(1)}" cy="${(480 + orbShiftY * 0.3).toFixed(1)}" r="${(430 * spotScale).toFixed(1)}" fill="url(#spotBlue)" />
    <circle cx="${(680 - orbShiftX).toFixed(1)}" cy="${(360 + orbShiftY).toFixed(1)}" r="340" fill="url(#spotPurple)" />
  </g>

  <rect width="1920" height="1080" fill="url(#dotGrid)" mask="url(#dotMask)" />

  <g transform="translate(72, 76)">
    <text x="0" y="0" font-family="Inter, sans-serif" font-size="24" font-weight="600" fill="#e2e8f0" opacity="0.88" letter-spacing="-0.3">x.com/<tspan fill="#38bdf8">aminzarex</tspan></text>
  </g>

  <g transform="translate(1600, 50)">
    <rect width="248" height="44" rx="22" fill="#ffffff" fill-opacity="0.06" stroke="#ffffff" stroke-opacity="0.14" stroke-width="1.2" />
    <circle cx="24" cy="22" r="5" fill="#34d399" />
    <text x="42" y="28" font-family="JetBrainsMono Nerd Font, monospace" font-size="16" font-weight="600" fill="#e2e8f0">Pure JS · ~2.8 KB</text>
  </g>

  ${renderMascot(t, sim.mx, sim.my, mascotCx, mascotCy, camScale)}

  ${ripplesSvg}

  ${p1.visible ? renderMainPill(p1) : ''}

  ${p2.visible ? `
  <g opacity="${p2.opacity.toFixed(3)}" transform="translate(960, ${(945 + p2.dy).toFixed(1)})">
    <rect x="-195" y="-32" width="390" height="64" rx="32" fill="#ffffff" fill-opacity="0.08" stroke="#ffffff" stroke-opacity="0.16" stroke-width="1.5" />
    <text x="0" y="9" text-anchor="middle" font-family="Inter, sans-serif" font-size="25" font-weight="700" fill="#f8fafc">60fps Cursor Tracking</text>
  </g>` : ''}

  ${p3.visible ? `
  <g opacity="${p3.opacity.toFixed(3)}" transform="translate(960, ${(945 + p3.dy).toFixed(1)})">
    <rect x="-175" y="-32" width="350" height="64" rx="32" fill="#ffffff" fill-opacity="0.08" stroke="#ffffff" stroke-opacity="0.16" stroke-width="1.5" />
    <text x="0" y="9" text-anchor="middle" font-family="Inter, sans-serif" font-size="25" font-weight="700" fill="#f8fafc">Click to Celebrate</text>
  </g>` : ''}

  ${p4.visible ? renderMainPill(p4) : ''}

  ${cursorOpacity > 0.01 ? `
  <g opacity="${cursorOpacity.toFixed(3)}">
    ${renderBibataCursor(sim.cx, sim.cy, clickScale, isHoveringMascot)}
  </g>` : ''}
</svg>`;
}

fs.mkdirSync(OUT_DIR, { recursive: true });
for (let i = 0; i < TOTAL_FRAMES; i++) {
  const filename = path.join(OUT_DIR, `frame_${String(i).padStart(3, '0')}.svg`);
  fs.writeFileSync(filename, renderFrame(i), 'utf8');
}
console.log(`Generated ${TOTAL_FRAMES} seamless-loop SVG frames in ${OUT_DIR}`);
