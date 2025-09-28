import { Pixel, createBmpArray } from './BitmapBoxBlur.js';

class BitmapDither {
  // Simple grayscale color table for demo; replace for color images as needed
  makeColorTable(numColors) {
    const table = [];
    for (let i = 0; i < numColors; i++) {
      const val = Math.floor((255 * i) / (numColors - 1));
      table.push(new Pixel(val, val, val));
    }
    return table;
  }

  findNearestColor(pixel, colorTable) {
    let minDist = Infinity;
    let closest = colorTable[0];
    for (const color of colorTable) {
      const dist =
        Math.pow(pixel.getRedByte() - color.getRedByte(), 2) +
        Math.pow(pixel.getGreenByte() - color.getGreenByte(), 2) +
        Math.pow(pixel.getBlueByte() - color.getBlueByte(), 2);
      if (dist < minDist) {
        minDist = dist;
        closest = color;
      }
    }
    return closest;
  }

  use(inputVariableInt, inputVariableReal, inBmp) {
    // inputVariableInt: number of colors for quantization
    const numColors = inputVariableInt;
    const colorTable = this.makeColorTable(numColors);

    const outBmp = [];
    for (let e = 0; e < inBmp.length; e++) {
      const chunk = inBmp[e];
      const height = chunk.length;
      const width = chunk[0].length;
      const outChunk = createBmpArray(height, width);

      // Create error arrays for each channel
      const error = [];
      for (let y = 0; y < height; y++) {
        error[y] = [];
        for (let x = 0; x < width; x++) {
          error[y][x] = { r: 0, g: 0, b: 0 };
        }
      }

      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          // Add error from previous pixels
          const pixel = chunk[y][x];
          let r = pixel.getRedByte() + error[y][x].r;
          let g = pixel.getGreenByte() + error[y][x].g;
          let b = pixel.getBlueByte() + error[y][x].b;

          // Clamp
          r = Math.max(0, Math.min(255, Math.round(r)));
          g = Math.max(0, Math.min(255, Math.round(g)));
          b = Math.max(0, Math.min(255, Math.round(b)));

          const newPixel = new Pixel(r, g, b);
          const quantPixel = this.findNearestColor(newPixel, colorTable);
          outChunk[y][x] = quantPixel;

          // Calculate error
          const errR = r - quantPixel.getRedByte();
          const errG = g - quantPixel.getGreenByte();
          const errB = b - quantPixel.getBlueByte();

          // Propagate error (Floyd-Steinberg)
          if (x + 1 < width) {
            error[y][x + 1].r += errR * 7 / 16;
            error[y][x + 1].g += errG * 7 / 16;
            error[y][x + 1].b += errB * 7 / 16;
          }
          if (y + 1 < height) {
            if (x > 0) {
              error[y + 1][x - 1].r += errR * 3 / 16;
              error[y + 1][x - 1].g += errG * 3 / 16;
              error[y + 1][x - 1].b += errB * 3 / 16;
            }
            error[y + 1][x].r += errR * 5 / 16;
            error[y + 1][x].g += errG * 5 / 16;
            error[y + 1][x].b += errB * 5 / 16;
            if (x + 1 < width) {
              error[y + 1][x + 1].r += errR * 1 / 16;
              error[y + 1][x + 1].g += errG * 1 / 16;
              error[y + 1][x + 1].b += errB * 1 / 16;
            }
          }
        }
      }
      outBmp.push(outChunk);
    }
    return outBmp;
  }
}

export { BitmapDither };
