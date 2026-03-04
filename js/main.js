// js/main.js

import { state, fonts, saveStateToLocal, loadStateFromLocal } from './state.js';
import { renderPreview } from './render.js';
import { applyAutoFit } from './autofit.js';
import { downloadPNG, downloadJPG, downloadSVG, updateExportResolutionLabel } from './export.js';

// DOM Elements cache
const elements = {
    previewContainer: document.getElementById('preview-container'),
    preview: document.getElementById('preview'),
    textInput: document.getElementById('textInput'),
    charCountDisplay: document.getElementById('charCountDisplay'),
    fontSizeInput: document.getElementById('fontSize'),
    letterSpacingInput: document.getElementById('letterSpacing'),
    lineHeightInput: document.getElementById('lineHeight'),
    strokeWidthInput: document.getElementById('strokeWidth'),
    strokeColorInput: document.getElementById('strokeColor'),
    alignBtns: document.querySelectorAll('.align-btn'),
    textColorInput: document.getElementById('textColor'),
    bgColorInput: document.getElementById('bgColor'),
    shadowX: document.getElementById('shadowX'),
    shadowY: document.getElementById('shadowY'),
    shadowBlur: document.getElementById('shadowBlur'),
    shadowColor: document.getElementById('shadowColor'),
    gradientToggle: document.getElementById('gradientToggle'),
    gradientColor1: document.getElementById('gradientColor1'),
    gradientColor2: document.getElementById('gradientColor2'),
    gradientDirection: document.getElementById('gradientDirection'),
    gradientControls: document.getElementById('gradientControls'),
    fontGrid: document.getElementById('fontGrid'),
    fontSearch: document.getElementById('fontSearch'),
    categoryBtns: document.querySelectorAll('.category-btn'),
    presetBtns: document.querySelectorAll('.preset-btn[data-bg]'),
    templateBtns: document.querySelectorAll('.template-btn'),
    canvasBtns: document.querySelectorAll('.canvas-btn'),
    customCanvasInputs: document.getElementById('customCanvasInputs'),
    customCanvasW: document.getElementById('customCanvasW'),
    customCanvasH: document.getElementById('customCanvasH'),
    transparentPNGToggle: document.getElementById('transparentPNG'),
    exportScaleSelect: document.getElementById('exportScale'),
    btnCopy: document.getElementById('btnCopy'),
    btnPNG: document.getElementById('btnPNG'),
    btnJPG: document.getElementById('btnJPG'),
    btnSVG: document.getElementById('btnSVG'),
    saveDesignBtn: document.getElementById('saveDesign')
};

// Main loop for applying visual updates efficiently
function updateUI() {
    renderPreview(state, elements);

    // Apply autofit only if no custom canvas is set
    if (state.canvasWidth === "auto" && state.canvasHeight === "auto") {
        applyAutoFit(state, elements);
    } else {
        // Enforce font properties explicitly if autofit rests
        elements.preview.style.fontSize = `${state.fontSize}px`;
    }

    updateExportResolutionLabel(state, elements.exportScaleSelect.value);
}

function updateAlignUI() {
    elements.alignBtns.forEach(btn => {
        if (btn.innerText.toLowerCase() === state.align) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

// Generate Font Cards
function renderFontGrid(filterCategory = 'all', searchQuery = '') {
    elements.fontGrid.innerHTML = '';
    const query = searchQuery.toLowerCase();

    const filteredFonts = fonts.filter(font => {
        const matchesCategory = filterCategory === 'all' || font.category === filterCategory;
        const matchesSearch = font.name.toLowerCase().includes(query);
        return matchesCategory && matchesSearch;
    });

    if (filteredFonts.length === 0) {
        elements.fontGrid.innerHTML = '<p style="color:var(--text-muted); padding: 20px;">No fonts found matching your criteria.</p>';
        return;
    }

    // Determine preview snippet - up to 20 characters of the current text or 'Ag' default
    const previewString = (state.text && state.text !== "Your Text" && state.text.trim() !== "")
        ? state.text.substring(0, 20)
        : "Ag";

    filteredFonts.forEach(font => {
        const card = document.createElement('div');
        card.className = `font-card ${state.font === font.name ? 'active' : ''}`;
        card.innerHTML = `
            <button class="favorite-btn" title="Add to favorites">🤍</button>
            <div class="font-preview-text" style="font-family: '${font.name}'">${previewString}</div>
            <div class="font-name-label">${font.name}</div>
        `;

        card.addEventListener('click', (e) => {
            if (e.target.classList.contains('favorite-btn')) {
                e.stopPropagation();
                e.target.innerText = e.target.innerText === '🤍' ? '💜' : '🤍';
                e.target.classList.toggle('selected');
                return;
            }

            state.font = font.name;
            updateUI();

            document.querySelectorAll('.font-card').forEach(c => c.classList.remove('active'));
            card.classList.add('active');
        });

        elements.fontGrid.appendChild(card);
    });
}

function initEventListeners() {
    elements.textInput.addEventListener('input', (e) => {
        state.text = e.target.value;
        elements.charCountDisplay.innerText = `${e.target.value.length} / 50`;
        updateUI();

        // Also fire renderFontGrid dynamically so cards update to show the typed letters 
        const activeCategory = document.querySelector('.category-btn.active').dataset.category;
        renderFontGrid(activeCategory, elements.fontSearch.value);
    });

    // Formatting events
    elements.fontSizeInput.addEventListener('input', (e) => { state.fontSize = e.target.value; updateUI(); });
    elements.letterSpacingInput.addEventListener('input', (e) => { state.letterSpacing = e.target.value; updateUI(); });
    elements.lineHeightInput.addEventListener('input', (e) => { state.lineHeight = e.target.value; updateUI(); });
    elements.strokeWidthInput.addEventListener('input', (e) => { state.strokeWidth = e.target.value; updateUI(); });
    elements.strokeColorInput.addEventListener('input', (e) => { state.strokeColor = e.target.value; updateUI(); });

    elements.alignBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            state.align = e.target.innerText.toLowerCase();
            updateAlignUI();
            updateUI();
        });
    });

    elements.textColorInput.addEventListener('input', (e) => { state.color = e.target.value; updateUI(); });
    elements.bgColorInput.addEventListener('input', (e) => { state.background = e.target.value; updateUI(); });

    elements.shadowX.addEventListener('input', (e) => { state.shadow.x = e.target.value; updateUI(); });
    elements.shadowY.addEventListener('input', (e) => { state.shadow.y = e.target.value; updateUI(); });
    elements.shadowBlur.addEventListener('input', (e) => { state.shadow.blur = e.target.value; updateUI(); });
    elements.shadowColor.addEventListener('input', (e) => { state.shadow.color = e.target.value; updateUI(); });

    // Gradient Toggle
    elements.gradientToggle.addEventListener('change', (e) => {
        state.gradient.enabled = e.target.checked;
        elements.gradientControls.style.display = state.gradient.enabled ? 'flex' : 'none';
        updateUI();
    });

    elements.gradientColor1.addEventListener('input', (e) => { state.gradient.color1 = e.target.value; updateUI(); });
    elements.gradientColor2.addEventListener('input', (e) => { state.gradient.color2 = e.target.value; updateUI(); });
    elements.gradientDirection.addEventListener('change', (e) => { state.gradient.direction = e.target.value; updateUI(); });

    // Canvas Size Listeners
    elements.canvasBtns.forEach((btn) => {
        btn.addEventListener('click', (e) => {
            // Unset active class from all canvas buttons
            elements.canvasBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const w = btn.dataset.w;
            const h = btn.dataset.h;

            const aspectLabel = document.getElementById("aspectRatioResolution");

            if (w === "custom") {
                elements.customCanvasInputs.style.display = 'flex';
                state.canvasWidth = elements.customCanvasW.value || 1080;
                state.canvasHeight = elements.customCanvasH.value || 1080;
                if (aspectLabel) aspectLabel.innerText = `Current: ${state.canvasWidth} × ${state.canvasHeight}`;
            } else {
                elements.customCanvasInputs.style.display = 'none';
                state.canvasWidth = w;
                state.canvasHeight = h;

                if (aspectLabel) {
                    if (w === "auto") {
                        aspectLabel.innerText = "Current: Auto";
                    } else {
                        aspectLabel.innerText = `Current: ${w} × ${h}`;
                    }
                }
            }
            updateUI();
        });
    });

    // Custom Canvas Inputs
    elements.customCanvasW.addEventListener('input', (e) => {
        if (e.target.value) {
            state.canvasWidth = e.target.value;
            const aspectLabel = document.getElementById("aspectRatioResolution");
            if (aspectLabel) aspectLabel.innerText = `Current: ${state.canvasWidth} × ${state.canvasHeight}`;
            updateUI();
        }
    });

    elements.customCanvasH.addEventListener('input', (e) => {
        if (e.target.value) {
            state.canvasHeight = e.target.value;
            const aspectLabel = document.getElementById("aspectRatioResolution");
            if (aspectLabel) aspectLabel.innerText = `Current: ${state.canvasWidth} × ${state.canvasHeight}`;
            updateUI();
        }
    });

    // Preset Backgrounds
    elements.presetBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            state.background = btn.dataset.bg;
            elements.bgColorInput.value = (state.background === 'transparent' || state.background.includes('gradient')) ? '#ffffff' : state.background;

            if (btn.dataset.text) {
                state.color = btn.dataset.text;
                elements.textColorInput.value = state.color;
            }

            updateUI();
        });
    });

    // Export Options
    elements.exportScaleSelect.addEventListener('change', () => {
        updateExportResolutionLabel(state, elements.exportScaleSelect.value);
    });

    elements.transparentPNGToggle.addEventListener('change', (e) => {
        state.transparentPNG = e.target.checked;
    });

    // Actions
    elements.btnCopy.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(state.text);
            const originalText = elements.btnCopy.innerText;
            elements.btnCopy.innerText = 'Copied! ✓';
            elements.btnCopy.classList.add('copied');
            setTimeout(() => {
                elements.btnCopy.innerText = originalText;
                elements.btnCopy.classList.remove('copied');
            }, 2000);
        } catch (err) {
            console.error('Failed to copy text: ', err);
        }
    });

    elements.btnPNG.addEventListener('click', () => downloadPNG(state, elements.exportScaleSelect.value));
    elements.btnJPG.addEventListener('click', () => downloadJPG(state, elements.exportScaleSelect.value));
    elements.btnSVG.addEventListener('click', () => downloadSVG(state, elements.exportScaleSelect.value));

    // Save
    elements.saveDesignBtn.addEventListener('click', () => {
        saveStateToLocal();
        showToast("Design saved successfully! 💾", "success");
    });

    // Font Search & Categories
    elements.fontSearch.addEventListener('input', (e) => {
        const activeCategory = document.querySelector('.category-btn.active').dataset.category;
        renderFontGrid(activeCategory, e.target.value);
    });

    elements.categoryBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            elements.categoryBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            renderFontGrid(e.target.dataset.category, elements.fontSearch.value);
        });
    });

    // Template Apply
    const templates = {
        logo: { font: "Inter", fontSize: 120, letterSpacing: 8, color: "#1e293b", background: "transparent", shadow: { x: 0, y: 0, blur: 0 }, align: 'center', strokeWidth: 0 },
        signature: { font: "Dancing Script", fontSize: 90, letterSpacing: 0, color: "#000000", background: "transparent", shadow: { x: 0, y: 0, blur: 0 }, align: 'center', strokeWidth: 0 },
        ig: {
            font: "Montserrat", fontSize: 70, letterSpacing: -1, color: "#ffffff",
            background: "linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)",
            shadow: { x: 0, y: 4, blur: 15, color: "rgba(0,0,0,0.3)" }, align: 'center', strokeWidth: 0
        },
        wedding: { font: "Great Vibes", fontSize: 110, letterSpacing: 2, color: "#c5a059", background: "#fdf8f5", shadow: { x: 0, y: 0, blur: 0 }, align: 'center', strokeWidth: 0 }
    };

    elements.templateBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const template = templates[btn.dataset.template];
            if (template) {
                Object.assign(state, JSON.parse(JSON.stringify(template))); // deep copy basic props
                syncUIWithState();
                updateUI();
                renderFontGrid(document.querySelector('.category-btn.active').dataset.category, elements.fontSearch.value);
            }
        });
    });
}

function syncUIWithState() {
    elements.textInput.value = state.text === "Your Text" ? "" : state.text;
    elements.charCountDisplay.innerText = `${elements.textInput.value.length} / 50`;
    elements.fontSizeInput.value = state.fontSize;
    elements.letterSpacingInput.value = state.letterSpacing;
    elements.lineHeightInput.value = state.lineHeight || 1.2;
    elements.strokeWidthInput.value = state.strokeWidth || 0;
    elements.strokeColorInput.value = state.strokeColor || "#000000";
    elements.textColorInput.value = state.color;
    // Don't sync background color picker if transparent/gradient
    if (state.background !== 'transparent' && !state.background.includes('gradient')) {
        elements.bgColorInput.value = state.background;
    }
    elements.shadowX.value = state.shadow.x;
    elements.shadowY.value = state.shadow.y;
    elements.shadowBlur.value = state.shadow.blur;

    // Convert generic rgba back to hex for picker if possible, otherwise rely on default
    if (state.shadow.color.startsWith('#')) {
        elements.shadowColor.value = state.shadow.color;
    }

    elements.gradientToggle.checked = state.gradient.enabled;
    elements.gradientControls.style.display = state.gradient.enabled ? 'flex' : 'none';
    elements.gradientColor1.value = state.gradient.color1;
    elements.gradientColor2.value = state.gradient.color2;
    elements.gradientDirection.value = state.gradient.direction;
    elements.transparentPNGToggle.checked = state.transparentPNG;

    // Sync Aspect Ratio Resolution Label
    const aspectLabel = document.getElementById("aspectRatioResolution");
    if (aspectLabel) {
        if (state.canvasWidth === "auto") {
            aspectLabel.innerText = "Current: Auto";
        } else {
            aspectLabel.innerText = `Current: ${state.canvasWidth} × ${state.canvasHeight}`;
        }
    }

    updateAlignUI();
}

function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerText = message;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Initialization Flow
function initApp() {
    const loadedState = loadStateFromLocal();
    if (loadedState) {
        Object.assign(state, loadedState);
    }

    syncUIWithState();
    initEventListeners();
    renderFontGrid();
    updateUI();

    // Add resize listener for responsive autofit with debouncing
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            if (state.canvasWidth === "auto" && state.canvasHeight === "auto") {
                requestAnimationFrame(() => updateUI());
            }
        }, 100); // 100ms debounce buffer against layout overlap
    });
}

document.addEventListener('DOMContentLoaded', initApp);
