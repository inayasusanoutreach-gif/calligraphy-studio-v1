// js/autofit.js

export function applyAutoFit(state, elements) {
    const { preview, previewContainer } = elements;

    // Reset layout for calculation
    preview.style.width = 'auto';
    preview.style.whiteSpace = 'pre-wrap';
    preview.style.wordBreak = 'break-word';
    preview.style.overflowWrap = 'anywhere'; // Ensures long unbroken strings wrap instead of cutting horizontally

    // Calculate maximum available dimensions
    const computedStyle = window.getComputedStyle(previewContainer);
    const pLeft = parseFloat(computedStyle.paddingLeft);
    const pRight = parseFloat(computedStyle.paddingRight);
    const pTop = parseFloat(computedStyle.paddingTop);
    const pBottom = parseFloat(computedStyle.paddingBottom);

    const maxWidth = previewContainer.clientWidth - (pLeft + pRight);
    const maxHeight = previewContainer.clientHeight - (pTop + pBottom);

    // Enforce base width correctly
    preview.style.width = '100%';

    // Add safety check: if container dimensions are 0 or less, abort autofit
    if (maxWidth <= 0 || maxHeight <= 0) {
        preview.style.fontSize = `${state.fontSize}px`; // Fallback to manual size
        return;
    }

    // Use Binary Search for font size calculation to improve performance
    let minSize = 8; // keep safety floor
    let maxSize = parseInt(state.fontSize, 10);

    // Safety check if manual size is somehow lower than 8
    if (maxSize < minSize) {
        maxSize = minSize;
    }

    let currentSize = maxSize;
    let bestFitSize = minSize;
    let iterations = 0;
    const maxIterations = 20; // 20 iterations is more than enough for binary search

    // Binary search loop
    while (minSize <= maxSize && iterations < maxIterations) {
        iterations++;
        currentSize = Math.floor((minSize + maxSize) / 2);
        preview.style.fontSize = `${currentSize}px`;

        if (preview.scrollWidth <= maxWidth && preview.scrollHeight <= maxHeight) {
            // It fits! Try a larger size, save this as best fit
            bestFitSize = currentSize;
            minSize = currentSize + 1;
        } else {
            // It doesn't fit, try a smaller size
            maxSize = currentSize - 1;
        }
    }

    preview.style.fontSize = `${bestFitSize}px`;
}
