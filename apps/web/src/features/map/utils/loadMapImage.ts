export function loadMapImage(
    src: string,
    width: number,
    height: number
): Promise<HTMLImageElement> {

    return new Promise((resolve, reject) => {
        const image = new Image(width, height);

        image.onload = () => resolve(image);

        image.onerror = () => {
            reject(new Error(`Failed to load image: ${src}`));
        };

        image.src = src;
    });
}