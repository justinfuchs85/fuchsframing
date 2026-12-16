import * as migration_20261211_202107_initial from './20261211_202107_initial';
import * as migration_20261214_140900_media_objectkey from './20261214_140900_media_objectkey';
import * as migration_20261216_172817_quote_photos from './20261216_172817_quote_photos';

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
    name: '20261216_172817_quote_photos'
  },
];
