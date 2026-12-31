// @ts-nocheck
'use client';
import { useEffect, useRef } from 'react';

function initShipGlobe(canvas, opts = {}) {
  const cfg = Object.assign({ x: .55, y: .52, size: .35, speed: 1 }, opts);
  const ctx = canvas.getContext('2d');
  const RAD = Math.PI / 180;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const vec = (lat, lon) => [Math.cos(lat*RAD)*Math.sin(lon*RAD), Math.sin(lat*RAD), Math.cos(lat*RAD)*Math.cos(lon*RAD)];

  // Simplified continents as [lon,lat] outlines, filled with dots
  const LAND = [
    [[-168,66],[-140,70],[-95,72],[-80,73],[-62,60],[-55,50],[-70,43],[-81,31],[-80,25],[-97,26],[-97,18],[-83,9],[-105,20],[-124,40],[-125,49],[-150,61],[-165,55]],
    [[-55,60],[-45,60],[-20,70],[-20,82],[-60,82],[-72,78]],
    [[-80,9],[-60,11],[-35,-6],[-40,-22],[-58,-38],[-68,-55],[-75,-45],[-70,-18],[-81,-5]],
    [[-17,15],[-10,35],[10,37],[32,31],[43,12],[51,11],[40,-3],[35,-25],[19,-35],[12,-18],[9,4],[-8,5]],
    [[-10,36],[-9,44],[-2,48],[-6,58],[6,62],[25,71],[60,70],[105,77],[180,68],[160,60],[140,54],[122,39],[121,30],[108,20],[105,10],[98,8],[90,22],[80,8],[73,20],[62,25],[50,30],[56,25],[52,17],[43,13],[34,28],[36,36],[27,37],[15,40],[3,43]],
    [[114,-22],[130,-12],[142,-11],[153,-27],[146,-39],[131,-32],[115,-34]],
    [[130,31],[141,36],[142,45],[137,37]], [[-6,50],[2,52],[-4,58]], [[96,5],[120,8],[150,-8],[105,-7]]
  ];
  const inside = (x, y, p) => p.reduce((c, a, i) => {
    const b = p[(i + 1) % p.length];
    return ((a[1] > y) !== (b[1] > y) && x < (b[0]-a[0])*(y-a[1])/(b[1]-a[1]) + a[0]) ? !c : c;
  }, false);
  const dots = [];
  for (let lat = -56; lat <= 82; lat += 2.4) {
    const step = 2.4 / Math.max(.2, Math.cos(lat*RAD));
    for (let lon = -180; lon < 180; lon += step)
      if (LAND.some(p => inside(lon, lat, p))) dots.push(vec(lat, lon));
  }

  const pings = [];
  let lap = 0, drops = 0;

  // One smooth, closed flight loop that stays in front of the globe and inside the panel
  function at(a) {
    const rx = Math.max(R*.8, Math.min(R*1.5, Math.min(cx, W-cx) - R*.15));
    const ry = Math.max(R*.8, Math.min(R*1.4, Math.min(cy, H-cy) - R*.15));
    return { x: cx + rx*Math.cos(a), y: cy + ry*(.72*Math.sin(a) + .28*Math.sin(3*a)), z: 0, vis: true };
  }

  let W, H, R, cx, cy, yaw = 0, tilt = 22*RAD, raf, last, time = 0;
  function resize() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W*d; canvas.height = H*d; ctx.setTransform(d,0,0,d,0,0);
    const narrow = W < 600;
    R = Math.min(W, H) * cfg.size; cx = W*(narrow ? .5 : cfg.x); cy = H*(narrow ? .65 : cfg.y);
  }
  function project(p) {
    const x = p[0]*Math.cos(yaw) - p[2]*Math.sin(yaw);
    const z0 = p[0]*Math.sin(yaw) + p[2]*Math.cos(yaw);
    const y = p[1]*Math.cos(tilt) - z0*Math.sin(tilt);
    const z = p[1]*Math.sin(tilt) + z0*Math.cos(tilt);
    return { x: cx + x*R, y: cy - y*R, z, vis: z > 0 || x*x + y*y > 1 };
  }
  function disc(x, y, r, stops, ix = x, iy = y) {
    const g = ctx.createRadialGradient(ix, iy, 0, x, y, r);
    stops.forEach(s => g.addColorStop(s[0], s[1]));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  function line(points, style, width) {
    ctx.strokeStyle = style; ctx.lineWidth = width; ctx.beginPath();
    let pen = false;
    points.forEach(q => { if (!q.vis) { pen = false; return; } pen ? ctx.lineTo(q.x,q.y) : ctx.moveTo(q.x,q.y); pen = true; });
    ctx.stroke();
  }
  // Small towed banner, text stays upright in both directions
  function drawBanner(q, angle) {
    const s = R/300 * .65;
    const flip = Math.cos(angle) < 0, dir = flip ? 1 : -1;
    const len = 122, h = 12, near = 44, from = dir > 0 ? near : -near-len;
    const wave = x => Math.sin(x*.07 + time*7*dir) * 3 * Math.min(1, (Math.abs(x)-near)/40);
    ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(flip ? angle + Math.PI : angle); ctx.scale(s, s);
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(dir*near, -h); ctx.lineTo(dir*24, 0); ctx.lineTo(dir*near, h); ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) { const x = from + len*i/20; ctx.lineTo(x, wave(x)-h); }
    for (let i = 20; i >= 0; i--) { const x = from + len*i/20; ctx.lineTo(x, wave(x)+h); }
    ctx.closePath(); ctx.fillStyle = '#ffd21f'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#12123a'; ctx.font = '800 14px Inter, system-ui, sans-serif'; ctx.textBaseline = 'middle';
    const label = 'PACK & SHIP';
    let x = from + (len - ctx.measureText(label).width)/2;
    for (const ch of label) {
      const w = ctx.measureText(ch).width;
      ctx.fillText(ch, x, wave(x + w/2) + 1); x += w;
    }
    ctx.restore();
  }
  function drawPlane(q, angle) {
    const s = R/300 * (1 + .25*Math.max(0, q.z));
    ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(angle); ctx.scale(s, s);
    ctx.shadowColor = '#ffd21f'; ctx.shadowBlur = 18; ctx.fillStyle = '#ffd21f';
    ctx.beginPath();
    [[20,0],[14,-3],[4,-3],[-7,-19],[-12,-19],[-6,-3],[-13,-3],[-18,-9],[-21,-9],[-18,0],
     [-21,9],[-18,9],[-13,3],[-6,3],[-12,19],[-7,19],[4,3],[14,3]].forEach((p,i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p));
    ctx.closePath(); ctx.fill(); ctx.restore();
  }

  function frame(now) {
    const dt = last ? Math.min((now-last)/1000, .05) : 0; last = now; time += dt * cfg.speed;
    // Gentle sway keeps Canada and the Atlantic mostly in view
    yaw = (-55 + 65*Math.sin(time*.11)) * RAD;
    ctx.clearRect(0,0,W,H);

    disc(cx, cy, R*1.3, [[.7,'rgba(50,130,255,.35)'],[1,'rgba(50,130,255,0)']]);
    disc(cx, cy, R, [[0,'#3f8cff'],[.55,'#1a4bb5'],[1,'#0b1c55']], cx-R*.4, cy-R*.45);

    ctx.lineWidth = 1;
    for (let lon = 0; lon < 360; lon += 30)
      line(Array.from({length:61}, (_,i) => { const q = project(vec(-90+i*3, lon)); q.vis = q.z > 0; return q; }), 'rgba(160,205,255,.16)', 1);
    for (let lat = -60; lat <= 60; lat += 30)
      line(Array.from({length:91}, (_,i) => { const q = project(vec(lat, i*4)); q.vis = q.z > 0; return q; }), 'rgba(160,205,255,.16)', 1);

    for (const d of dots) {
      const q = project(d);
      if (q.z <= 0) continue;
      ctx.fillStyle = `rgba(160,215,255,${.25 + .7*q.z})`;
      ctx.beginPath(); ctx.arc(q.x, q.y, R*.0065*(.5+.5*q.z), 0, 7); ctx.fill();
    }

    lap += dt * cfg.speed * Math.PI*2 / 18; // one loop every 18 seconds
    // Fading, glowing trail
    const trail = Array.from({length:61}, (_,i) => at(lap - 1.6 + 1.6*i/60));
    ctx.lineCap = 'round';
    for (let i = 1; i <= 60; i++) {
      const k = i/60, seg = [trail[i-1], trail[i]];
      line(seg, `rgba(255,190,20,${k*.2})`, 10*k);
      line(seg, `rgba(255,220,70,${k})`, .5 + 2.8*k);
    }
    const here = at(lap), ahead = at(lap + .01);
    const angle = Math.atan2(ahead.y-here.y, ahead.x-here.x);
    drawBanner(here, angle); drawPlane(here, angle);
    // Drop a delivery pulse on the globe every few seconds
    if (time > drops*3) {
      drops++;
      const dx = here.x-cx, dy = here.y-cy, d = Math.hypot(dx, dy) || 1;
      pings.push({ at: { x: cx + dx/d*R*.7, y: cy + dy/d*R*.7 }, born: time });
    }

    // Delivery pulse when a plane lands
    for (let i = pings.length-1; i >= 0; i--) {
      const age = (time - pings[i].born) / 1.6;
      if (age >= 1) { pings.splice(i,1); continue; }
      const q = pings[i].at;
      ctx.strokeStyle = `rgba(255,210,31,${1-age})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(q.x, q.y, 4 + age*R*.12, 0, 7); ctx.stroke();
    }
    if (!still) raf = requestAnimationFrame(frame);
  }

  const ro = new ResizeObserver(() => { resize(); if (still) frame(0); });
  ro.observe(canvas); resize();
  raf = requestAnimationFrame(frame);
  return () => { cancelAnimationFrame(raf); ro.disconnect(); };
}

export default function ShipGlobe() {
  const ref = useRef(null);
  useEffect(() => initShipGlobe(ref.current), []);
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
    />
  );
}
