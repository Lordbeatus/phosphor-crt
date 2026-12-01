// The intro's clock. The model draws its screen from BOOT_UI onwards; the intro
// starts the camera push at BOOT_MS and finishes a ZOOM_MS later. Keeping the
// numbers in one file stops the two halves from drifting apart.
export const BOOT_MS = 2550
export const ZOOM_MS = 1450

/** When the identity and prompt are fully up, in seconds from the model's first frame. */
export const BOOT_UI = 1.95
