import { Pixel, createBmpArray } from './BitmapBoxBlur.js';

class BitmapSharpen {
  constructor() {
    // Simple Laplacian kernel for sharpening
    this.kernel = [
      [  0, -1,  0 ],
      [ -1,  5, -1 ],
      [  0, -1,  0 ]
    ];
    this.kernelSize = 1; // Since kernel is 3x3
  }

  // Apply sharpening to one pixel (x, y) in bitmap
  applySharpen(x, y, bitmap) {
    const height = bitmap.length;
    const width = bitmap[0].length;
    let sumR = 0, sumG = 0, sumB = 0;

    for (let i = -this.kernelSize; i <= this.kernelSize; i++) {
      for (let j = -this.kernelSize; j <= this.kernelSize; j++) {
        const yy = y + i;
        const xx = x + j;
        if (yy >= 0 && yy < height && xx >= 0 && xx < width) {
          const pixel = bitmap[yy][xx];
          const k = this.kernel[i + this.kernelSize][j + this.kernelSize];
          sumR += pixel.getRedByte() * k;
          sumG += pixel.getGreenByte() * k;
          sumB += pixel.getBlueByte() * k;
        }
      }
    }

    // Clamp values to [0,255]
    return new Pixel(
      Math.max(0, Math.min(255, Math.round(sumR))),
      Math.max(0, Math.min(255, Math.round(sumG))),
      Math.max(0, Math.min(255, Math.round(sumB)))
    );
  }

  use(inputVariableInt, inputVariableReal, inBmp) {
    // inputVariableInt and inputVariableReal not used for basic sharpen
    const outBmp = [];
    for (let e = 0; e < inBmp.length; e++) {
      const chunk = inBmp[e];
      const height = chunk.length;
      const width = chunk[0].length;
      const outChunk = createBmpArray(height, width);
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          outChunk[y][x] = this.applySharpen(x, y, chunk);
        }
      }
      outBmp.push(outChunk);
    }
    return outBmp;
  }
}

export { BitmapSharpen };
