import { Pixel, createBmpArray } from './BitmapBoxBlur.js';

class BitmapEdgeDetect {
  constructor() {
    // Sobel kernels
    this.kernelX = [
      [ -1, 0, 1 ],
      [ -2, 0, 2 ],
      [ -1, 0, 1 ]
    ];
    this.kernelY = [
      [ -1, -2, -1 ],
      [  0,  0,  0 ],
      [  1,  2,  1 ]
    ];
    this.kernelSize = 1; // 3x3 kernel
    // Default threshold for edge detection
    this.defaultThreshold = 100;
  }

  // Detect edges in one chunk
  detect(inBmp, thresholdValue) {
    const height = inBmp.length;
    const width = inBmp[0].length;
    const outBmp = createBmpArray(height, width);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        let gxR = 0, gxG = 0, gxB = 0;
        let gyR = 0, gyG = 0, gyB = 0;

        for (let i = -this.kernelSize; i <= this.kernelSize; i++) {
          for (let j = -this.kernelSize; j <= this.kernelSize; j++) {
            const yy = y + i;
            const xx = x + j;
            if (yy >= 0 && yy < height && xx >= 0 && xx < width) {
              const pixel = inBmp[yy][xx];
              const kx = this.kernelX[i + this.kernelSize][j + this.kernelSize];
              const ky = this.kernelY[i + this.kernelSize][j + this.kernelSize];
              gxR += pixel.getRedByte() * kx;
              gxG += pixel.getGreenByte() * kx;
              gxB += pixel.getBlueByte() * kx;
              gyR += pixel.getRedByte() * ky;
              gyG += pixel.getGreenByte() * ky;
              gyB += pixel.getBlueByte() * ky;
            }
          }
        }

        // Gradient magnitude
        const magR = Math.sqrt(gxR * gxR + gyR * gyR);
        const magG = Math.sqrt(gxG * gxG + gyG * gyG);
        const magB = Math.sqrt(gxB * gxB + gyB * gyB);

        // Threshold
        const isEdge = magR > thresholdValue || magG > thresholdValue || magB > thresholdValue;
        outBmp[y][x] = isEdge ? new Pixel(255, 255, 255) : new Pixel(0, 0, 0);
      }
    }
    return outBmp;
  }

  use(inputVariableInt, inputVariableReal, inBmp) {
    // inputVariableInt: threshold (default if 0)
    const threshold = inputVariableInt || this.defaultThreshold;
    const outBmp = [];
    for (let e = 0; e < inBmp.length; e++) {
      outBmp.push(this.detect(inBmp[e], threshold));
    }
    return outBmp;
  }
}

export { BitmapEdgeDetect };
