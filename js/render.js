// js/render.js

export function renderPreview(state, elements) {
    const { preview, previewContainer } = elements;

    // Apply basic typography
    preview.style.fontFamily = `"${state.font}"`;
    preview.style.fontSize = `${state.fontSize}px`;
    preview.style.letterSpacing = `${state.letterSpacing}px`;
    preview.style.lineHeight = state.lineHeight;
    preview.style.textAlign = state.align;
    preview.style.webkitTextStroke = `${state.strokeWidth}px ${state.strokeColor}`;

    // Apply color/gradient logic
    if (state.gradient.enabled) {
        preview.style.background = `linear-gradient(${state.gradient.direction}, ${state.gradient.color1}, ${state.gradient.color2})`;
        preview.style.webkitBackgroundClip = 'text';
        preview.style.webkitTextFillColor = 'transparent';
        preview.style.color = 'transparent';
    } else {
        // Contrast safeguard: Prevent invisible text
        let renderColor = state.color;

        // Better color matching using canvas context
        const ctx = document.createElement('canvas').getContext('2d');
        ctx.fillStyle = state.color;
        const normalizedColor = ctx.fillStyle;
        ctx.fillStyle = state.background;
        const normalizedBg = ctx.fillStyle;

        if (normalizedColor === normalizedBg && state.background !== 'transparent') {
            renderColor = '#718096'; // Safe slate fallback
        }

        preview.style.background = 'none';
        preview.style.webkitBackgroundClip = 'initial';
        preview.style.webkitTextFillColor = 'initial';
        preview.style.color = renderColor;
    }

    // Apply shadows
    preview.style.textShadow = `${state.shadow.x}px ${state.shadow.y}px ${state.shadow.blur}px ${state.shadow.color}`;

    // Apply background
    previewContainer.style.background = state.background;

    // Update canvas sizing visuals based on state
    if (state.canvasWidth === "auto" || state.canvasHeight === "auto") {
        previewContainer.style.width = '100%';
        previewContainer.style.height = 'auto';
        previewContainer.style.aspectRatio = 'auto';
    } else {
        previewContainer.style.width = '100%';
        previewContainer.style.height = 'auto';
        previewContainer.style.aspectRatio = `${state.canvasWidth} / ${state.canvasHeight}`;
    }

    // Text content update handling
    if (!state.text.trim()) {
        preview.innerText = "Your Text";
        preview.classList.add('empty-state');
    } else {
        preview.innerText = state.text;
        preview.classList.remove('empty-state');
    }
}
