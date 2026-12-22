import { siteConfig } from '../data/siteConfig.js';
import { resolveAsset } from './path.js';

function wrapText(ctx, text, maxWidth) {
  const words = (text || '').split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * Generates a high-resolution editorial Instagram Story (1080x1920) or Feed Post (1080x1080)
 * PNG directly in the browser via HTML5 Canvas, ready to download and upload with a link sticker.
 */
export async function generateSocialCardDataUrl(product, format = 'story') {
  const isStory = format === 'story';
  const width = 1080;
  const height = isStory ? 1920 : 1080;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Warm alabaster paper background
  ctx.fillStyle = '#F6F3EE';
  ctx.fillRect(0, 0, width, height);

  // Subtle frame line
  const pad = isStory ? 72 : 56;
  ctx.strokeStyle = '#DDD5C9';
  ctx.lineWidth = 2;
  ctx.strokeRect(pad - 24, pad - 24, width - (pad - 24) * 2, height - (pad - 24) * 2);

  // Masthead
  ctx.fillStyle = '#1A1816';
  ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
  ctx.textBaseline = 'top';
  ctx.fillText(siteConfig.brandName.toUpperCase(), pad, pad);

  ctx.fillStyle = '#C84B31';
  ctx.font = '500 22px "JetBrains Mono", monospace';
  const issueText = product.issueTag || siteConfig.issueNumber;
  const issueW = ctx.measureText(issueText).width;
  ctx.fillText(issueText, width - pad - issueW, pad + 4);

  // Divider
  ctx.fillStyle = '#1A1816';
  ctx.fillRect(pad, pad + 54, width - pad * 2, 2);

  // Product photo frame
  const imgTop = pad + 88;
  const imgW = width - pad * 2;
  const imgH = isStory ? 820 : 460;
  const resolvedImg = product.image?.startsWith('http') || product.image?.startsWith('data:')
    ? product.image
    : resolveAsset(product.image || 'images/hero-pantry.jpg');

  const img = await loadImage(resolvedImg);
  ctx.save();
  ctx.beginPath();
  ctx.rect(pad, imgTop, imgW, imgH);
  ctx.clip();
  if (img) {
    const imgRatio = img.width / img.height;
    const boxRatio = imgW / imgH;
    let dw = imgW, dh = imgH, dx = pad, dy = imgTop;
    if (imgRatio > boxRatio) {
      dh = imgH;
      dw = imgH * imgRatio;
      dx = pad - (dw - imgW) / 2;
    } else {
      dw = imgW;
      dh = imgW / imgRatio;
      dy = imgTop - (dh - imgH) / 2;
    }
    ctx.drawImage(img, dx, dy, dw, dh);
  } else {
    ctx.fillStyle = '#E6DFD5';
    ctx.fillRect(pad, imgTop, imgW, imgH);
  }
  ctx.restore();

  // Value tier stamp below image
  let cursorY = imgTop + imgH + (isStory ? 60 : 34);
  ctx.fillStyle = '#2D5A47';
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillText((product.valueTier || 'EDITORIAL PICK').toUpperCase(), pad, cursorY);
  cursorY += isStory ? 52 : 38;

  // Headline
  ctx.fillStyle = '#1A1816';
  ctx.font = `400 ${isStory ? 74 : 52}px "Instrument Serif", Georgia, serif`;
  const titleLines = wrapText(ctx, product.title || 'Curated Find', imgW).slice(0, isStory ? 3 : 2);
  for (const line of titleLines) {
    ctx.fillText(line, pad, cursorY);
    cursorY += isStory ? 82 : 56;
  }

  // Subtitle deck
  cursorY += isStory ? 18 : 12;
  ctx.fillStyle = '#5D564E';
  ctx.font = `400 ${isStory ? 32 : 24}px "Plus Jakarta Sans", sans-serif`;
  const subLines = wrapText(ctx, product.subtitle || '', imgW).slice(0, isStory ? 3 : 2);
  for (const line of subLines) {
    ctx.fillText(line, pad, cursorY);
    cursorY += isStory ? 44 : 32;
  }

  // Link Sticker Prompt area (Story only)
  if (isStory) {
    const boxY = height - pad - 280;
    ctx.fillStyle = '#1A1816';
    ctx.fillRect(pad, boxY, imgW, 130);
    ctx.fillStyle = '#F6F3EE';
    ctx.font = '500 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Tap Link Sticker → Read the full Vega Finds review', pad + 44, boxY + 34);
    ctx.fillStyle = '#C84B31';
    ctx.font = '500 22px "JetBrains Mono", monospace';
    ctx.fillText(siteConfig.instagramHandle.toUpperCase(), pad + 44, boxY + 76);
  }

  // Mandatory Amazon disclosure footer
  const footY = height - pad - (isStory ? 80 : 44);
  ctx.fillStyle = '#645E56';
  ctx.font = `400 ${isStory ? 22 : 18}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText(`#ad · ${siteConfig.disclosureShort}`, pad, footY);

  return canvas.toDataURL('image/png');
}
