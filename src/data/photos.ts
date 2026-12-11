export interface GalleryPhoto {
  id: string
  /**
   * Path relative to public/ (e.g. '/photos/photo-1.jpg').
   * Place real photographs in public/photos/ and update src here.
   */
  src: string
   /** Adjusts the crop within the gallery frame to keep the subject visible. */
   objectPosition?: string
  memoryTitle?: string
  date?: string
  caption?: string
}

/**
 * Editable Photo Gallery collection for SELAX: The Blue Heart Odyssey.
 * Uses the photographs placed in public/photos.
 */
export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'photo-1',
    src: '/photos/photo-1.jpeg',
  },
  {
    id: 'photo-2',
    src: '/photos/photo-2.jpeg',
    objectPosition: 'center 8%',
  },
  {
    id: 'photo-3',
    src: '/photos/photo-3.jpeg',
    objectPosition: 'center 30%',
  },
  {
    id: 'photo-4',
    src: '/photos/photo-4.jpeg',
  },
  {
    id: 'photo-5',
    src: '/photos/photo-5.jpeg',
    objectPosition: 'center top',
  },
  {
    id: 'photo-6',
    src: '/photos/photo-6.jpeg',
    objectPosition: 'center 35%',
  },
]
