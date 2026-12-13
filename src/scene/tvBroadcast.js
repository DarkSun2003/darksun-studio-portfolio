import * as THREE from 'three';
import { NEWS_SEGMENTS, NEWS_TICKER_ITEMS } from '../data/portfolioData.js?v=13';

/**
 * Animated TV Broadcast CanvasTexture ("DARKSUN NEWS")
 * Pre-renders the static studio frame onto an offscreen canvas so each tick only
 * blits the cached base + animated audio bars and ticker at 15 FPS (low GPU bandwidth).
 */
export class TvBroadcastScreen {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 512;
    this.canvas.height = 288;
    this.ctx = this.canvas.getContext('2d');

    this.baseCanvas = document.createElement('canvas');
    this.baseCanvas.width = 512;
    this.baseCanvas.height = 288;
    this.baseCtx = this.baseCanvas.getContext('2d');
    this.baseKey = '';

    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.generateMipmaps = false;
    this.texture.minFilter = THREE.LinearFilter;

    this.segmentIndex = 0;
    this.tickerX = 512;
    this.tickerText = NEWS_TICKER_ITEMS.join('   |   ');
    this.lastDraw = -1;

    this.portraitImg = null;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      this.portraitImg = img;
      this.baseKey = '';
    };
    img.src = './assets/oludare-portrait.jpg';
  }

  setSegment(index) {
    this.segmentIndex = ((index % NEWS_SEGMENTS.length) + NEWS_SEGMENTS.length) % NEWS_SEGMENTS.length;
    this.baseKey = '';
  }

  _rebuildBase(seg) {
    const ctx = this.baseCtx;
    const w = this.baseCanvas.width;
    const h = this.baseCanvas.height;

    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#091124');
    bg.addColorStop(0.55, '#121d38');
    bg.addColorStop(1, '#080c18');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(125, 211, 252, 0.12)';
    ctx.lineWidth = 1.2;
    for (let r = 52; r <= 160; r += 28) {
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.44, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Left panel
    ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
    ctx.fillRect(18, 48, 128, 118);
    ctx.strokeStyle = 'rgba(232, 185, 116, 0.48)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(18, 48, 128, 118);

    ctx.fillStyle = '#e8b974';
    ctx.font = '700 9px monospace';
    ctx.fillText('PROFILE', 28, 66);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 10px sans-serif';
    ctx.fillText('Django 5 / DRF', 28, 86);
    ctx.fillText('React / TypeScript', 28, 102);
    ctx.fillText('UNILAG, Lagos', 28, 118);
    ctx.fillText('3 Verified Certs', 28, 134);
    ctx.fillStyle = '#7dd3fc';
    ctx.font = '600 8.5px monospace';
    ctx.fillText('CLICK TV FOR BIO', 28, 154);

    // Right panel frame
    ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
    ctx.fillRect(w - 146, 48, 128, 118);
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.35)';
    ctx.strokeRect(w - 146, 48, 128, 118);
    ctx.fillStyle = '#7dd3fc';
    ctx.font = '700 8.5px monospace';
    ctx.fillText('STUDIO AUDIO', w - 136, 66);

    // Center portrait
    const cx = w * 0.5;
    const cy = 114;
    const rad = 54;
    ctx.strokeStyle = '#e8b974';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx, cy, rad + 4, 0, Math.PI * 2);
    ctx.stroke();

    if (this.portraitImg) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(this.portraitImg, cx - rad, cy - rad, rad * 2, rad * 2);
      ctx.restore();
    } else {
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Studio desk bar
    const deskGrad = ctx.createLinearGradient(0, 178, 0, 204);
    deskGrad.addColorStop(0, '#1e293b');
    deskGrad.addColorStop(1, '#090d18');
    ctx.fillStyle = deskGrad;
    ctx.fillRect(100, 180, w - 200, 24);
    ctx.fillStyle = '#e8b974';
    ctx.fillRect(100, 180, w - 200, 2);

    // Top bug
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(16, 13, 48, 19);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 10px monospace';
    ctx.fillText('LIVE', 28, 26);

    ctx.fillStyle = 'rgba(10, 14, 26, 0.88)';
    ctx.fillRect(68, 13, 144, 19);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 10px sans-serif';
    ctx.fillText('DARKSUN NEWS', 76, 26);
    ctx.fillStyle = '#e8b974';
    ctx.font = '600 8.5px monospace';
    ctx.fillText(seg.channel.slice(0, 10), 158, 26);

    // Lower-third chyron
    ctx.fillStyle = 'rgba(10, 14, 26, 0.94)';
    ctx.fillRect(14, 205, w - 28, 51);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(14, 205, 84, 16);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 8.5px monospace';
    ctx.fillText(seg.badge, 22, 216);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 13.5px sans-serif';
    ctx.fillText(seg.headline.slice(0, 48), 22, 236);
    ctx.fillStyle = '#e8b974';
    ctx.font = '500 9px sans-serif';
    ctx.fillText(seg.subhead.slice(0, 72), 22, 250);
  }

  update(elapsed) {
    if (this.lastDraw >= 0 && elapsed - this.lastDraw < 1 / 15) return;
    const dt = this.lastDraw < 0 ? 0.066 : Math.min(elapsed - this.lastDraw, 0.15);
    this.lastDraw = elapsed;

    const seg = NEWS_SEGMENTS[this.segmentIndex];
    const key = `${this.segmentIndex}|${this.portraitImg ? '1' : '0'}`;
    if (this.baseKey !== key) {
      this._rebuildBase(seg);
      this.baseKey = key;
    }

    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    ctx.drawImage(this.baseCanvas, 0, 0);

    // Animated studio audio bars
    for (let i = 0; i < 10; i++) {
      const barH = 12 + Math.abs(Math.sin(elapsed * 4.2 + i * 0.7)) * 62;
      ctx.fillStyle = i % 3 === 0 ? '#e8b974' : '#38bdf8';
      ctx.fillRect(w - 135 + i * 11, 154 - barH, 6, barH);
    }

    // Live clock
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    ctx.fillStyle = 'rgba(10, 14, 26, 0.85)';
    ctx.fillRect(w - 86, 13, 70, 19);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 9px monospace';
    ctx.fillText(`${hh}:${mm} WAT`, w - 78, 26);

    // Scrolling ticker
    ctx.fillStyle = '#e8b974';
    ctx.fillRect(0, h - 24, w, 24);
    ctx.fillStyle = '#090b10';
    ctx.font = '700 10px monospace';
    this.tickerX -= dt * 62;
    const textW = ctx.measureText(this.tickerText).width;
    if (this.tickerX < -textW) this.tickerX = w;
    ctx.fillText(this.tickerText, this.tickerX, h - 8);

    this.texture.needsUpdate = true;
  }
}
