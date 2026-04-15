// ==========================================
// EventFlow AI — Canvas Charts
// ==========================================

export function drawDonutChart(canvasId, data, options = {}) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const size = options.size || 200;

  canvas.width = size * dpr;
  canvas.height = size * dpr;
  canvas.style.width = size + 'px';
  canvas.style.height = size + 'px';
  ctx.scale(dpr, dpr);

  const cx = size / 2;
  const cy = size / 2;
  const radius = (size / 2) - 10;
  const innerRadius = radius * 0.62;
  const total = data.reduce((s, d) => s + d.value, 0);

  if (total === 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.arc(cx, cy, innerRadius, 0, Math.PI * 2, true);
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fill();
    ctx.font = `600 14px Inter, sans-serif`;
    ctx.fillStyle = '#64748b';
    ctx.textAlign = 'center';
    ctx.fillText('No data', cx, cy + 5);
    return;
  }

  let startAngle = -Math.PI / 2;

  data.forEach((item, i) => {
    const sliceAngle = (item.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, startAngle, startAngle + sliceAngle);
    ctx.arc(cx, cy, innerRadius, startAngle + sliceAngle, startAngle, true);
    ctx.closePath();
    ctx.fillStyle = item.color;
    ctx.fill();

    // Hover gap
    ctx.strokeStyle = '#0a0e1a';
    ctx.lineWidth = 2;
    ctx.stroke();

    startAngle += sliceAngle;
  });

  // Center text
  if (options.centerText) {
    ctx.font = `800 ${options.centerFontSize || 22}px Inter, sans-serif`;
    ctx.fillStyle = '#f1f5f9';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(options.centerText, cx, cy - 6);

    if (options.centerSubText) {
      ctx.font = `500 11px Inter, sans-serif`;
      ctx.fillStyle = '#64748b';
      ctx.fillText(options.centerSubText, cx, cy + 14);
    }
  }
}

export function drawBarChart(canvasId, data, options = {}) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const width = options.width || canvas.parentElement.clientWidth || 500;
  const height = options.height || 220;

  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';
  ctx.scale(dpr, dpr);

  const padding = { top: 20, right: 20, bottom: 40, left: 50 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  if (!data.length) return;

  const maxVal = Math.max(...data.map(d => Math.max(d.value1 || 0, d.value2 || 0))) * 1.15;
  const barGroupWidth = chartW / data.length;
  const barWidth = options.grouped ? barGroupWidth * 0.35 : barGroupWidth * 0.55;
  const gap = barGroupWidth - (options.grouped ? barWidth * 2 + 4 : barWidth);

  // Grid lines
  const gridLines = 5;
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= gridLines; i++) {
    const y = padding.top + (chartH / gridLines) * i;
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(width - padding.right, y);
    ctx.stroke();

    // Y-axis labels
    const val = maxVal - (maxVal / gridLines) * i;
    ctx.font = '500 10px Inter, sans-serif';
    ctx.fillStyle = '#64748b';
    ctx.textAlign = 'right';
    ctx.fillText(formatShortNumber(val), padding.left - 8, y + 4);
  }

  // Bars
  data.forEach((item, i) => {
    const x = padding.left + i * barGroupWidth + gap / 2;
    const barH1 = (item.value1 / maxVal) * chartH;
    const y1 = padding.top + chartH - barH1;

    // Bar 1 (gradient)
    const grad1 = ctx.createLinearGradient(x, y1, x, padding.top + chartH);
    grad1.addColorStop(0, item.color1 || '#6366f1');
    grad1.addColorStop(1, (item.color1 || '#6366f1') + '40');
    ctx.fillStyle = grad1;
    roundRect(ctx, x, y1, barWidth, barH1, 4);
    ctx.fill();

    if (options.grouped && item.value2 !== undefined) {
      const barH2 = (item.value2 / maxVal) * chartH;
      const y2 = padding.top + chartH - barH2;
      const x2 = x + barWidth + 4;
      const grad2 = ctx.createLinearGradient(x2, y2, x2, padding.top + chartH);
      grad2.addColorStop(0, item.color2 || '#8b5cf6');
      grad2.addColorStop(1, (item.color2 || '#8b5cf6') + '40');
      ctx.fillStyle = grad2;
      roundRect(ctx, x2, y2, barWidth, barH2, 4);
      ctx.fill();
    }

    // X-axis label
    ctx.font = '500 10px Inter, sans-serif';
    ctx.fillStyle = '#64748b';
    ctx.textAlign = 'center';
    const labelX = options.grouped ? x + barWidth + 2 : x + barWidth / 2;
    ctx.fillText(item.label, labelX, padding.top + chartH + 20);
  });
}

export function drawLineChart(canvasId, data, options = {}) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const width = options.width || canvas.parentElement.clientWidth || 500;
  const height = options.height || 200;

  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';
  ctx.scale(dpr, dpr);

  const padding = { top: 20, right: 20, bottom: 35, left: 45 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  if (!data.length) return;

  const values = data.map(d => d.value);
  const maxVal = Math.max(...values) * 1.15 || 1;

  // Grid
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = padding.top + (chartH / 4) * i;
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(width - padding.right, y);
    ctx.stroke();
  }

  // Line
  const points = data.map((d, i) => ({
    x: padding.left + (i / (data.length - 1 || 1)) * chartW,
    y: padding.top + chartH - (d.value / maxVal) * chartH,
  }));

  // Gradient fill
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    const cp1x = (points[i - 1].x + points[i].x) / 2;
    ctx.bezierCurveTo(cp1x, points[i - 1].y, cp1x, points[i].y, points[i].x, points[i].y);
  }
  ctx.lineTo(points[points.length - 1].x, padding.top + chartH);
  ctx.lineTo(points[0].x, padding.top + chartH);
  ctx.closePath();
  const grad = ctx.createLinearGradient(0, padding.top, 0, padding.top + chartH);
  const color = options.color || '#6366f1';
  grad.addColorStop(0, color + '30');
  grad.addColorStop(1, color + '05');
  ctx.fillStyle = grad;
  ctx.fill();

  // Line stroke
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    const cp1x = (points[i - 1].x + points[i].x) / 2;
    ctx.bezierCurveTo(cp1x, points[i - 1].y, cp1x, points[i].y, points[i].x, points[i].y);
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Points
  points.forEach((p, i) => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#0a0e1a';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();

    // X label
    ctx.font = '500 10px Inter, sans-serif';
    ctx.fillStyle = '#64748b';
    ctx.textAlign = 'center';
    ctx.fillText(data[i].label, p.x, padding.top + chartH + 18);
  });
}

function roundRect(ctx, x, y, w, h, r) {
  if (h <= 0) return;
  r = Math.min(r, h / 2, w / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function formatShortNumber(n) {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
  return Math.round(n).toString();
}
