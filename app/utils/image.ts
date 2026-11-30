/** Reads an image's pixel size in the browser; null for non-images or when it can't be decoded. */
export function readImageSize(file: File): Promise<{ width: number; height: number } | null> {
  if (!file.type.startsWith('image/')) return Promise.resolve(null)

  return new Promise((resolve) => {
    const url = URL.createObjectURL(file)
    const image = new Image()

    image.onload = () => {
      URL.revokeObjectURL(url)
      resolve(image.naturalWidth && image.naturalHeight
        ? { width: image.naturalWidth, height: image.naturalHeight }
        : null)
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      resolve(null)
    }

    image.src = url
  })
}
