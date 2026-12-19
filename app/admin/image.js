// Re-encode locally to discard camera metadata and fit the 256 KB proxy limit.
export async function compress(file) {
  if (
    !["image/png", "image/webp", "image/jpeg"].includes(file.type) ||
    file.size > 20 * 1024 * 1024
  )
    throw Error("支持 20 MB 以内的 JPG、PNG 或 WebP 图片");
  const image = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    const webp = canvas.toDataURL("image/webp").startsWith("data:image/webp;");
    let ratio = Math.min(1, 1920 / Math.max(image.width, image.height));
    for (let step = 0; step < 9; step++) {
      canvas.width = Math.max(1, Math.round(image.width * ratio));
      canvas.height = Math.max(1, Math.round(image.height * ratio));
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingQuality = "high";
      if (!webp) {
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      const encoded = canvas.toDataURL(
        webp ? "image/webp" : "image/jpeg",
        step === 0 ? 0.86 : 0.78
      );
      if (!/^data:image\/(webp|jpeg);base64,/.test(encoded))
        throw Error("浏览器无法压缩此图，请尝试另一张图片。");
      const data = encoded.split(",")[1];
      if (data.length <= 240000) return data;
      ratio *= 0.8;
    }
    throw Error("图片压缩后仍过大，请裁剪后再试。");
  } finally {
    image.close();
  }
}
