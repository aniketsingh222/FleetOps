export function tintMapImage(
    image: HTMLImageElement,
    color: string,
    width: number,
    height: number,
    outlineColor = "#0b111b",
    outlineWidth = 2
): ImageData {

    const canvas = document.createElement("canvas");

    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");

    if (!context) {
        throw new Error("Unable to create map image context");
    }

    const padding = outlineWidth + 1;

    const iconWidth = width - padding * 2;
    const iconHeight = height - padding * 2;

    // Draw the icon silhouette at different offsets.
    for (let angle = 0; angle < 360; angle += 45) {

        const radians = angle * Math.PI / 180;

        context.drawImage(
            image,
            padding + Math.cos(radians) * outlineWidth,
            padding + Math.sin(radians) * outlineWidth,
            iconWidth,
            iconHeight
        );
    }

    // Color the outline.
    context.globalCompositeOperation = "source-in";
    context.fillStyle = outlineColor;
    context.fillRect(0, 0, width, height);

    // Generate the colored foreground.
    const foreground = document.createElement("canvas");

    foreground.width = width;
    foreground.height = height;

    const foregroundContext = foreground.getContext("2d");

    if (!foregroundContext) {
        throw new Error("Unable to create foreground context");
    }

    foregroundContext.drawImage(
        image,
        padding,
        padding,
        iconWidth,
        iconHeight
    );

    foregroundContext.globalCompositeOperation = "source-in";
    foregroundContext.fillStyle = color;
    foregroundContext.fillRect(0, 0, width, height);

    // Combine foreground and outline.
    context.globalCompositeOperation = "source-over";
    context.drawImage(foreground, 0, 0);

    return context.getImageData(0, 0, width, height);
}