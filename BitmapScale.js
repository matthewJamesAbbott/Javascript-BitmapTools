import { Pixel, createBmpArray } from './BitmapBoxBlur.js';

class BitmapScale {
  // Utility: clamp between a and b
  clamp(x, a, b) {
    return Math.max(a, Math.min(b, x));
  }

  // Downscale pixel: pick nearest neighbor (could be improved to average kernel)
  downScalePixel(x, y, inW, inH, scale, inBmp) {
    const srcX = Math.floor(x / scale);
    const srcY = Math.floor(y / scale);
    if (srcX < inW && srcY < inH) {
      return inBmp[srcY][srcX];
    }
    return new Pixel(0,0,0);
  }

  // Upscale pixel: pick nearest neighbor (could be improved to interpolate)
  upScalePixel(x, y, inW, inH, scale, inBmp) {
    const srcX = Math.floor(x / scale);
    const srcY = Math.floor(y / scale);
    if (srcX < inW && srcY < inH) {
      return inBmp[srcY][srcX];
    }
    return new Pixel(0,0,0);
  }

  // Downscale entire bitmap
  downScaleBitmap(inBmp, inW, inH, outW, outH, scale) {
    const outBmp = createBmpArray(outH, outW);
    for (let y = 0; y < outH; y++) {
      for (let x = 0; x < outW; x++) {
        outBmp[y][x] = this.downScalePixel(x, y, inW, inH, scale, inBmp);
      }
    }
    return outBmp;
  }

  // Upscale entire bitmap
  upScaleBitmap(inBmp, inW, inH, outW, outH, scale) {
    const outBmp = createBmpArray(outH, outW);
    for (let y = 0; y < outH; y++) {
      for (let x = 0; x < outW; x++) {
        outBmp[y][x] = this.upScalePixel(x, y, inW, inH, scale, inBmp);
      }
    }
    return outBmp;
  }

  // Main entry point: scales each chunk in input
  use(inputVariableInt, inputVariableReal, inBmp) {
    const scale = inputVariableReal;
    const outBmp = [];
    for (let e = 0; e < inBmp.length; e++) {
      const chunk = inBmp[e];
      const inH = chunk.length;
      const inW = chunk[0].length;
      const outW = Math.round(inW * scale);
      const outH = Math.round(inH * scale);
      if (scale <= 1) {
        outBmp.push(this.downScaleBitmap(chunk, inW, inH, outW, outH, scale));
      } else {
        outBmp.push(this.upScaleBitmap(chunk, inW, inH, outW, outH, scale));
      }
    }
    return outBmp;
  }
}

export { BitmapScale };
