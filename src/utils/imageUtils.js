/**
 * Yuklangan rasmni HTML5 Canvas orqali maksimal 1600px gacha siqish (Claude Vision API uchun)
 */
export function compressImageFile(file, maxSize = 1600, quality = 0.84) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Iltimos, faqat rasm faylini (JPG, PNG, WEBP) tanlang.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Rasmni o'qib bo'lmadi."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Rasm formati qo‘llab-quvvatlanmadi.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxSize || height > maxSize) {
          if (width >= height) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          } else {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const mediaType = 'image/jpeg';
        const dataUrl = canvas.toDataURL(mediaType, quality);
        const base64 = dataUrl.split(',')[1] || '';
        const approxKb = Math.round((base64.length * 3) / 4 / 1024);

        resolve({
          dataUrl,
          base64,
          mediaType,
          width,
          height,
          approxKb,
        });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Jonli kamera (<video>) kadrini rasmga olib, maksimal 1600px gacha siqish
 */
export function compressVideoFrame(videoEl, maxSize = 1600, quality = 0.86) {
  if (!videoEl || !videoEl.videoWidth || !videoEl.videoHeight) {
    throw new Error('Kamera tasviri hali tayyor emas.');
  }

  let width = videoEl.videoWidth;
  let height = videoEl.videoHeight;
  if (width > maxSize || height > maxSize) {
    if (width >= height) {
      height = Math.round((height * maxSize) / width);
      width = maxSize;
    } else {
      width = Math.round((width * maxSize) / height);
      height = maxSize;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(videoEl, 0, 0, width, height);

  const mediaType = 'image/jpeg';
  const dataUrl = canvas.toDataURL(mediaType, quality);
  const base64 = dataUrl.split(',')[1] || '';
  const approxKb = Math.round((base64.length * 3) / 4 / 1024);

  return {
    dataUrl,
    base64,
    mediaType,
    width,
    height,
    approxKb,
  };
}
