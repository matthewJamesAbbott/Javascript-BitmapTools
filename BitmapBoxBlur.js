// Pixel class (analogous to TPixel in Pascal)
class Pixel {
  constructor(r = 0, g = 0, b = 0) {
    this.r = r;
    this.g = g;
    this.b = b;
  }
  getRedByte() { return this.r; }
  getGreenByte() { return this.g; }
  getBlueByte() { return this.b; }
  setRed(val) { this.r = val; }
  setGreen(val) { this.g = val; }
  setBlue(val) { this.b = val; }
}

// Utility to create a 2D array of Pixels
function createBmpArray(height, width) {
  const arr = [];
  for (let y = 0; y < height; y++) {
    arr[y] = [];
    for (let x = 0; x < width; x++) {
      arr[y][x] = new Pixel();
    }
  }
  return arr;
}

// Box Blur Tool
class BitmapBoxBlur {
  constructor(kernelSize = 3) {
    this.KERNEL_SIZE = kernelSize;
  }

  // Applies box blur to a single pixel at (x, y)
  applyBoxBlur(x, y, bitmap) {
    const height = bitmap.length;
    const width = bitmap[0].length;
    let sumR = 0, sumG = 0, sumB = 0, count = 0;

    // Kernel area
    for (let i = y - this.KERNEL_SIZE; i <= y + this.KERNEL_SIZE; i++) {
      for (let j = x - this.KERNEL_SIZE; j <= x + this.KERNEL_SIZE; j++) {
        if (i >= 0 && i < height && j >= 0 && j < width) {
          const pixel = bitmap[i][j];
          sumR += pixel.getRedByte();
          sumG += pixel.getGreenByte();
          sumB += pixel.getBlueByte();
          count++;
        }
      }
    }
    // Return blurred pixel (average)
    return new Pixel(
      Math.round(sumR / count),
      Math.round(sumG / count),
      Math.round(sumB / count)
    );
  }

  // Applies box blur to the entire bitmap
  use(inputVariableInt, inputVariableReal, inBmp) {
    // inBmp: array of bmpArray (for multi-threaded chunks), here we process all
    const blurredBitmap = [];
    for (let e = 0; e < inBmp.length; e++) {
      const chunk = inBmp[e];
      const height = chunk.length;
      const width = chunk[0].length;
      const blurredChunk = createBmpArray(height, width);
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          blurredChunk[y][x] = this.applyBoxBlur(x, y, chunk);
        }
      }
      blurredBitmap.push(blurredChunk);
    }
    return blurredBitmap;
  }
}

// Example usage (single chunk):
// const bmp = [createBmpArray(height, width)];
// Fill bmp[0] with Pixel data
// const boxBlur = new BitmapBoxBlur();
// const blurred = boxBlur.use(0, 0, bmp);

export { Pixel, BitmapBoxBlur, createBmpArray };
