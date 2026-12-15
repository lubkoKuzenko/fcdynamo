import * as migration_20261215_162503_init from './20261215_162503_init';
import * as migration_20261215_203301_partners from './20261215_203301_partners';

export const migrations = [
  {
    up: migration_20261215_162503_init.up,
    down: migration_20261215_162503_init.down,
    name: '20261215_162503_init',
  },
  {
    up: migration_20261215_203301_partners.up,
    down: migration_20261215_203301_partners.down,
    name: '20261215_203301_partners'
  },
];
