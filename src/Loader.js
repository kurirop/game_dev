export async function loadImage(src) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.src = src;
        img.onload = () => resolve(img);
        img.onerror = (e) => {
            console.warn(`Failed to load image: ${src}`, e);
            // Resolve with null so game can continue without asset
            resolve(null);
        };
    });
}
