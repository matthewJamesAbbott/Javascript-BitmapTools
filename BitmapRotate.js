import { Pixel, createBmpArray } from './BitmapBoxBlur.js'; // Reuse Pixel class and bmpArray utility

class BitmapRotate {
  // Rotates the bitmap by a given angle (in radians)
  use(inputVariableInt, inputVariableReal, inBmp) {
    // inputVariableReal: angle in radians
    // inBmp: array of bmpArray (chunks), but we process as a single image for clarity

    const chunks = inBmp;
    // Flatten the chunks into one large bitmap
    const height = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
    const width = chunks[0][0].length;
    const allPixels = [];
    for (const chunk of chunks) {
      for (const row of chunk) {
        allPixels.push(row);
      }
    }

    // Center of the image
    const inH = height;
    const inW = width;
    const cx = inW / 2;
    const cy = inH / 2;

    // Calculate output dimensions (bounding box of rotated image)
    const angle = inputVariableReal;
    const sina = Math.sin(angle);
    const cosa = Math.cos(angle);
    const outW = Math.round(inW * Math.abs(cosa) + inH * Math.abs(sina));
    const outH = Math.round(inW * Math.abs(sina) + inH * Math.abs(cosa));

    // Create output bitmap
    const outBmp = createBmpArray(outH, outW);

    // Map pixels from input to output using rotation matrix
    for (let i = 0; i < outH; i++) {
      for (let j = 0; j < outW; j++) {
        // Map output pixel (i, j) to input coordinates
        const x = j - Math.floor(outW / 2);
        const y = Math.floor(outH / 2) - i;
        const xx = Math.round(cosa * x + sina * y + cx);
        const yy = Math.round(-sina * x + cosa * y + cy);

        // Check bounds
        if (xx >= 0 && xx < inW && yy >= 0 && yy < inH) {
          outBmp[i][j] = allPixels[yy][xx];
        } else {
          outBmp[i][j] = new Pixel(0, 0, 0); // default black pixel
        }
      }
    }
    // Return as array of bmpArray for compatibility
    return [outBmp];
  }
}

export { BitmapRotate };
