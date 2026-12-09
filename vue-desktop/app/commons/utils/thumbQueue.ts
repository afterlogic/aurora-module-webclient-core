type ImageSrcObserver = (imageSrc: string) => void

interface QueueEntry {
  imageSrc: string
  imageSrcObserver: ImageSrcObserver
}

const images: Record<string, QueueEntry[]> = {}
const imagesIncrements: Record<string, number> = {}
const numberOfImages = 2

/**
 * Limits concurrent thumbnail loads and queues additional requests.
 * Ported from legacy CoreWebclient FilesUtils.thumbQueue.
 */
export function thumbQueue(imageSrc: string, imageSrcObserver?: ImageSrcObserver): void {
  if (imageSrcObserver) {
    const remainingSlots = imagesIncrements[imageSrc]

    if (remainingSlots === undefined || remainingSlots > 0) {
      if (remainingSlots === undefined) {
        imagesIncrements[imageSrc] = numberOfImages
        images[imageSrc] = []
      }

      imagesIncrements[imageSrc] = (imagesIncrements[imageSrc] ?? 0) - 1
      imageSrcObserver(imageSrc)
      return
    }

    const queue = images[imageSrc] ?? []
    images[imageSrc] = queue
    queue.push({
      imageSrc,
      imageSrcObserver,
    })
    return
  }

  const queue = images[imageSrc]

  if (!queue?.length) {
    return
  }

  const nextEntry = queue[0]

  if (!nextEntry) {
    return
  }

  nextEntry.imageSrcObserver(nextEntry.imageSrc)
  queue.shift()
}
