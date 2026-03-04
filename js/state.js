// js/state.js

export const state = {
    text: "Your Text",
    font: "Inter",
    fontSize: 60,
    letterSpacing: 0,
    lineHeight: 1.2,
    align: "center",
    color: "#0f172a",
    background: "#ffffff",
    shadow: {
        x: 0,
        y: 0,
        blur: 0,
        color: "#000000"
    },
    strokeWidth: 0,
    strokeColor: "#000000",
    gradient: {
        enabled: false,
        color1: "#7c5cff",
        color2: "#ff6bcb",
        direction: "to right"
    },
    canvasWidth: "auto",
    canvasHeight: "auto",
    transparentPNG: false
};

// We will export the static font list for usage in the UI
export const fonts = [
    { name: "Inter", category: "modern" },
    { name: "Playfair Display", category: "modern" },
    { name: "Montserrat", category: "modern" },
    { name: "Poppins", category: "modern" },

    { name: "Dancing Script", category: "signature" },
    { name: "Pacifico", category: "signature" },
    { name: "Satisfy", category: "signature" },
    { name: "Sacramento", category: "signature" },
    { name: "Parisienne", category: "signature" },
    { name: "Marck Script", category: "signature" },
    { name: "Petit Formal Script", category: "signature" },
    { name: "Mrs Saint Delafield", category: "signature" },
    { name: "Rouge Script", category: "signature" },

    { name: "Great Vibes", category: "wedding" },
    { name: "Alex Brush", category: "wedding" },
    { name: "Allura", category: "wedding" },
    { name: "Tangerine", category: "wedding" },
    { name: "Pinyon Script", category: "wedding" },
    { name: "Italianno", category: "wedding" },

    { name: "Cookie", category: "decorative" },
    { name: "Kaushan Script", category: "decorative" },
    { name: "Berkshire Swash", category: "decorative" },
    { name: "Monoton", category: "decorative" },
    { name: "Rye", category: "decorative" },
    { name: "Autour One", category: "decorative" },
    { name: "Playball", category: "decorative" },
    { name: "Yellowtail", category: "decorative" },
    { name: "Eater", category: "decorative" }
];

export function saveStateToLocal() {
    localStorage.setItem('calligraphyDesignState', JSON.stringify(state));
}

export function loadStateFromLocal() {
    const saved = localStorage.getItem('calligraphyDesignState');
    if (saved) {
        try {
            return JSON.parse(saved);
        } catch (e) {
            console.error("Failed to parse saved state", e);
        }
    }
    return null;
}
