import { logger } from '@/lib/logger'

const toBlob = (canvas: HTMLCanvasElement) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve))

function download(file: File) {
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = file.name
  link.click()
  URL.revokeObjectURL(url)
}

/** Phones offer the gallery and other apps, other devices download the picture. */
export async function saveCanvas(
  canvas: HTMLCanvasElement,
  fileName: string,
): Promise<void> {
  const blob = await toBlob(canvas)
  if (!blob) return

  const file = new File([blob], fileName, { type: blob.type })
  if (!navigator.canShare?.({ files: [file] })) {
    download(file)
    return
  }
  try {
    await navigator.share({ files: [file] })
  } catch (error) {
    logger.warn('The picture was not shared:', error)
  }
}
