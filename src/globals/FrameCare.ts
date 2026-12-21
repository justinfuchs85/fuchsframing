import type { GlobalConfig } from 'payload'
import { CARE_DEFAULT, GLAZING_DEFAULT, SWAP_FLOAT_DEFAULT, SWAP_PICTURE_DEFAULT } from './frameCareDefaults'

/** Care copy shared by every frame's page, so fixing a line fixes it on every frame already sold. */
export const FrameCare: GlobalConfig = {
  slug: 'frame-care',
  label: 'Frame care',
  admin: { group: 'Site', description: 'Shown on every frame’s page, the one its tag opens. One step per line.' },
  access: { read: () => true },
  fields: [
    { name: 'care', label: 'Looking after it', type: 'textarea', defaultValue: CARE_DEFAULT, admin: { rows: 6 } },
    { name: 'glazing', label: 'Cleaning the acrylic', type: 'textarea', defaultValue: GLAZING_DEFAULT, admin: { rows: 2, description: 'Added to the list above, except on float frames, which have no acrylic' } },
    { name: 'swapPicture', label: 'Changing the art', type: 'textarea', defaultValue: SWAP_PICTURE_DEFAULT, admin: { rows: 7, description: 'Picture and album frames' } },
    { name: 'swapFloat', label: 'Changing the canvas', type: 'textarea', defaultValue: SWAP_FLOAT_DEFAULT, admin: { rows: 7, description: 'Canvas float frames' } },
  ],
}
