// Reliable WebGL texture loader for the SuperLink WebView host.
// Original game assets: Rohan Chacko, MIT License.
function loadTexture(gl, url) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);

  // Keep a visible fallback until the real image has loaded.
  const fallback = new Uint8Array([70, 110, 145, 255]);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, fallback);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  const image = new Image();
  image.crossOrigin = 'anonymous';
  image.onload = function () {
    if (gl.isContextLost()) return;

    try {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);

      const powerOfTwo = isPowerOf2(image.width) && isPowerOf2(image.height);
      if (powerOfTwo) {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.generateMipmap(gl.TEXTURE_2D);
      } else {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      }
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    } catch (error) {
      console.error('[Subway Surfers] Texture upload failed:', url, error);
    }
  };

  image.onerror = function () {
    console.error('[Subway Surfers] Texture failed to load:', image.src);
  };

  // Normalize both "assets/file.png" and "./assets/file.png".
  // jsDelivr serves GitHub files with CORS headers suitable for WebGL.
  const cleanPath = String(url).replace(/^\.\/+/, '').replace(/^\/+/, '');
  image.src = /^https?:\/\//i.test(cleanPath)
    ? cleanPath
    : 'https://cdn.jsdelivr.net/gh/RohanChacko/Subway-Surfers@master/' + cleanPath;

  return texture;
}
