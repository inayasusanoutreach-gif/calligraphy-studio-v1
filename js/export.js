// js/export.js

function drawToCanvas(state, scale) {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const previewContainer = document.getElementById("preview-container");

    let width = 1200;
    let height = 400;

    if (state.canvasWidth !== "auto" && state.canvasHeight !== "auto") {
        width = parseInt(state.canvasWidth) * scale;
        height = parseInt(state.canvasHeight) * scale;

        if (previewContainer && previewContainer.clientWidth) {
            scale = scale * (width / scale) / previewContainer.clientWidth;
        }
    } else {
        width = width * scale;
        height = height * scale;
    }

    canvas.width = width;
    canvas.height = height;

    const scaledFontSize = state.fontSize * scale;
    const scaledLetterSpacing = state.letterSpacing * scale;
    const scaledShadowX = state.shadow.x * scale;
    const scaledShadowY = state.shadow.y * scale;
    const scaledShadowBlur = state.shadow.blur * scale;
    const scaledStrokeWidth = state.strokeWidth * scale;

    ctx.fillStyle = state.transparentPNG ? "transparent" : state.background;
    if (!state.transparentPNG) {
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    const preview = document.getElementById("preview");
    const computedStyle = window.getComputedStyle(preview);
    const actualFontSize = parseFloat(computedStyle.fontSize);
    let scaleMultiplier = scale;

    if (state.canvasWidth === "auto" && state.canvasHeight === "auto") {
        scaleMultiplier = scale * (actualFontSize / state.fontSize);
    }
    const finalFontSize = state.fontSize * scaleMultiplier;

    const xBase = state.align === 'left' ? width * 0.05 : state.align === 'right' ? width * 0.95 : width / 2;

    ctx.font = `${finalFontSize}px "${state.font}"`;
    ctx.textAlign = state.align;
    ctx.textBaseline = "middle";
    ctx.fillStyle = state.color;

    ctx.shadowOffsetX = state.shadow.x * scaleMultiplier;
    ctx.shadowOffsetY = state.shadow.y * scaleMultiplier;
    ctx.shadowBlur = state.shadow.blur * scaleMultiplier;
    ctx.shadowColor = state.shadow.color;
    ctx.letterSpacing = `${state.letterSpacing * scaleMultiplier}px`;

    const lines = state.text.split('\n');
    const lineHeightPx = finalFontSize * state.lineHeight;
    const totalTextHeight = lineHeightPx * lines.length;
    let startY = (height - totalTextHeight) / 2 + (lineHeightPx / 2);

    for (let i = 0; i < lines.length; i++) {
        if (state.gradient.enabled) {
            const gradient = ctx.createLinearGradient(0, startY - (lineHeightPx / 2), width, startY + (lineHeightPx / 2));
            gradient.addColorStop(0, state.gradient.color1);
            gradient.addColorStop(1, state.gradient.color2);
            ctx.fillStyle = gradient;
        }

        if (state.strokeWidth > 0) {
            ctx.lineWidth = state.strokeWidth * scaleMultiplier;
            ctx.strokeStyle = state.strokeColor;
            ctx.strokeText(lines[i], xBase, startY);
        }

        ctx.fillText(lines[i], xBase, startY);
        startY += lineHeightPx;
    }

    return canvas;
}

export async function downloadPNG(state, scale) {
    await document.fonts.ready;
    const canvas = drawToCanvas(state, scale);
    const link = document.createElement("a");
    const safeText = (state.text || "export").substring(0, 15).replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const safeFont = state.font.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    link.download = `${safeText}_${safeFont}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
}

export async function downloadJPG(state, scale) {
    const originalTransparent = state.transparentPNG;
    state.transparentPNG = false;

    if (state.background === "transparent" || state.background === "none") {
        state.background = "#ffffff";
    }

    await document.fonts.ready;
    const canvas = drawToCanvas(state, scale);
    const link = document.createElement("a");
    const safeText = (state.text || "export").substring(0, 15).replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const safeFont = state.font.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    link.download = `${safeText}_${safeFont}.jpg`;
    link.href = canvas.toDataURL("image/jpeg", 0.95);
    link.click();

    state.transparentPNG = originalTransparent;
}

export function downloadSVG(state, scale) {
    const safeFontUrl = state.font.replace(/'/g, '').replace(/, cursive/g, '').replace(/ /g, '+');
    const previewContainer = document.getElementById("preview-container");

    let width = 1200;
    let height = 400;

    if (state.canvasWidth !== "auto" && state.canvasHeight !== "auto") {
        width = parseInt(state.canvasWidth) * scale;
        height = parseInt(state.canvasHeight) * scale;

        if (previewContainer && previewContainer.clientWidth) {
            scale = scale * (width / scale) / previewContainer.clientWidth;
        }
    } else {
        width = width * scale;
        height = height * scale;
    }

    const scaledFontSize = state.fontSize * scale;
    const scaledLetterSpacing = state.letterSpacing * scale;
    const scaledShadowX = state.shadow.x * scale;
    const scaledShadowY = state.shadow.y * scale;
    const scaledShadowBlur = state.shadow.blur * scale;
    const scaledStrokeWidth = state.strokeWidth * scale;

    const fillStyle = state.gradient.enabled ? "url(#grad1)" : state.color;

    const defs = `
        <style>
            @import url('https://fonts.googleapis.com/css2?family=${safeFontUrl}&amp;display=swap');
            text {
                font-family: "${state.font}";
                font-size: ${scaledFontSize}px;
                letter-spacing: ${scaledLetterSpacing}px;
                fill: ${fillStyle};
                text-shadow: ${scaledShadowX}px ${scaledShadowY}px ${scaledShadowBlur}px ${state.shadow.color};
                -webkit-text-stroke: ${scaledStrokeWidth}px ${state.strokeColor};
            }
            rect {
                fill: ${state.transparentPNG ? 'transparent' : state.background};
            }
        </style>
        <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" style="stop-color:${state.gradient.color1};stop-opacity:1" />
            <stop offset="100%" style="stop-color:${state.gradient.color2};stop-opacity:1" />
        </linearGradient>
    `;

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
        <defs>${defs}</defs>
        <rect width="100%" height="100%" />
        <text x="${state.align === 'left' ? '5%' : state.align === 'right' ? '95%' : '50%'}" y="50%" dominant-baseline="middle" text-anchor="${state.align === 'left' ? 'start' : state.align === 'right' ? 'end' : 'middle'}">
            ${state.text.split('\n').map((line, i) => `<tspan x="${state.align === 'left' ? '5%' : state.align === 'right' ? '95%' : '50%'}" dy="${i === 0 ? 0 : (state.lineHeight || 1.2) + 'em'}">${line}</tspan>`).join('')}
        </text>
    </svg>`;

    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const link = document.createElement("a");
    const safeText = (state.text || "export").substring(0, 15).replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const safeFont = state.font.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    link.href = URL.createObjectURL(blob);
    link.download = `${safeText}_${safeFont}.svg`;
    link.click();
}

export function updateExportResolutionLabel(state, scaleSelectValue) {
    const label = document.getElementById("exportResolutionLabel");
    if (!label) return;

    let width = 1200;
    let height = 400;
    const scale = parseInt(scaleSelectValue) || 1;

    if (state.canvasWidth !== "auto" && state.canvasHeight !== "auto") {
        width = parseInt(state.canvasWidth) * scale;
        height = parseInt(state.canvasHeight) * scale;
        label.innerText = `Export Resolution: ${width}x${height}px`;
    } else {
        width = width * scale;
        height = height * scale;
        label.innerText = `Export Resolution: Auto (${width}x${height}px approx)`;
    }
}
