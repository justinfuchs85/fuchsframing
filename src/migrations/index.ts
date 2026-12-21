import * as migration_20261211_202107_initial from './20261211_202107_initial';
import * as migration_20261214_140900_media_objectkey from './20261214_140900_media_objectkey';
import * as migration_20261216_172817_quote_photos from './20261216_172817_quote_photos';
import * as migration_20261216_173933_policies from './20261216_173933_policies';
import * as migration_20261216_174500_order_number_seq from './20261216_174500_order_number_seq';
import * as migration_20261216_184040_quote_details from './20261216_184040_quote_details';
import * as migration_20261216_190456_quote_review from './20261216_190456_quote_review';
import * as migration_20261216_192021_optional_quote_email from './20261216_192021_optional_quote_email';
import * as migration_20261216_211046_frame_dims from './20261216_211046_frame_dims';
import * as migration_20261217_121724_pricing from './20261217_121724_pricing';
import * as migration_20261217_132952_work_order from './20261217_132952_work_order';
import * as migration_20261217_135218_custom_mat from './20261217_135218_custom_mat';
import * as migration_20261217_140818_canvas_depth from './20261217_140818_canvas_depth';
import * as migration_20261221_203823_frames from './20261221_203823_frames';

export const migrations = [
  {
    up: migration_20261211_202107_initial.up,
    down: migration_20261211_202107_initial.down,
    name: '20261211_202107_initial',
  },
  {
    up: migration_20261214_140900_media_objectkey.up,
    down: migration_20261214_140900_media_objectkey.down,
    name: '20261214_140900_media_objectkey',
  },
  {
    up: migration_20261216_172817_quote_photos.up,
    down: migration_20261216_172817_quote_photos.down,
    name: '20261216_172817_quote_photos',
  },
  {
    up: migration_20261216_173933_policies.up,
    down: migration_20261216_173933_policies.down,
    name: '20261216_173933_policies',
  },
  {
    up: migration_20261216_174500_order_number_seq.up,
    down: migration_20261216_174500_order_number_seq.down,
    name: '20261216_174500_order_number_seq',
  },
  {
    up: migration_20261216_184040_quote_details.up,
    down: migration_20261216_184040_quote_details.down,
    name: '20261216_184040_quote_details',
  },
  {
    up: migration_20261216_190456_quote_review.up,
    down: migration_20261216_190456_quote_review.down,
    name: '20261216_190456_quote_review',
  },
  {
    up: migration_20261216_192021_optional_quote_email.up,
    down: migration_20261216_192021_optional_quote_email.down,
    name: '20261216_192021_optional_quote_email',
  },
  {
    up: migration_20261216_211046_frame_dims.up,
    down: migration_20261216_211046_frame_dims.down,
    name: '20261216_211046_frame_dims',
  },
  {
    up: migration_20261217_121724_pricing.up,
    down: migration_20261217_121724_pricing.down,
    name: '20261217_121724_pricing',
  },
  {
    up: migration_20261217_132952_work_order.up,
    down: migration_20261217_132952_work_order.down,
    name: '20261217_132952_work_order',
  },
  {
    up: migration_20261217_135218_custom_mat.up,
    down: migration_20261217_135218_custom_mat.down,
    name: '20261217_135218_custom_mat',
  },
  {
    up: migration_20261217_140818_canvas_depth.up,
    down: migration_20261217_140818_canvas_depth.down,
    name: '20261217_140818_canvas_depth',
  },
  {
    up: migration_20261221_203823_frames.up,
    down: migration_20261221_203823_frames.down,
    name: '20261221_203823_frames'
  },
];
