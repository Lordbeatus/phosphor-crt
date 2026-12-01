// The intro's clock. The model draws its screen from BOOT_UI onwards; the intro
// starts the camera push at BOOT_MS and finishes a ZOOM_MS later. Keeping the
// numbers in one file stops the two halves from drifting apart.
/** When the identity and prompt are fully up, in seconds from the model's first frame. */
export const BOOT_UI = 1.95

/** The camera push starts half a second after the screen's UI has settled. */
export const BOOT_MS = BOOT_UI * 1000 + 600

export const ZOOM_MS = 1450

/** How long a visible intro waits for the model before opening the site anyway. */
export const READY_TIMEOUT_MS = 12000
