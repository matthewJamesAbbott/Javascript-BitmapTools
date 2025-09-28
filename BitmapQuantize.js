import { Pixel, createBmpArray } from './BitmapBoxBlur.js';

class BitmapQuantize {
  // Distance between two Pixels (Euclidean in RGB)
  distance(color1, color2) {
    return Math.sqrt(
      Math.pow(color1.getRedByte() - color2.getRedByte(), 2) +
      Math.pow(color1.getGreenByte() - color2.getGreenByte(), 2) +
      Math.pow(color1.getBlueByte() - color2.getBlueByte(), 2)
    );
  }

  // Find the nearest color in the color table
  findNearestColor(targetColor, colorTable, numColors) {
    let minDist = Infinity;
    let nearest = colorTable[0];
    for (let i = 0; i < numColors; i++) {
      const dist = this.distance(targetColor, colorTable[i]);
      if (dist < minDist) {
        minDist = dist;
        nearest = colorTable[i];
      }
    }
    return nearest;
  }

  // Main quantize logic for each chunk
  use(inputVariableInt, inputVariableReal, inBmp) {
    // inputVariableInt: number of colors (for quantization)
    // colorTable: here we just generate a grayscale table for demo; replace with your own
    const numColors = inputVariableInt;
    const colorTable = [];
    for (let i = 0; i < numColors; i++) {
      const val = Math.floor((255 * i) / (numColors - 1));
      colorTable.push(new Pixel(val, val, val)); // grayscale
    }

    const outBmp = [];
    for (let e = 0; e < inBmp.length; e++) {
      const chunk = inBmp[e];
      const height = chunk.length;
      const width = chunk[0].length;
      const outChunk = createBmpArray(height, width);

      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          outChunk[y][x] = this.findNearestColor(chunk[y][x], colorTable, numColors);
        }
      }
      outBmp.push(outChunk);
    }
    return outBmp;
  }
}

export { BitmapQuantize };
