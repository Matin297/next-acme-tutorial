#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/cb49a3cba9b5786965e75a5d4fa0b39a760552ee1e3036b3d3003b35a922658e/contract';
import endContract from '../../snapshots/cb49a3cba9b5786965e75a5d4fa0b39a760552ee1e3036b3d3003b35a922658e/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/db9b6982ea1b245591188214812ab998840a7720f62af004271cb1b30da9f637/contract';
import startContract from '../../snapshots/db9b6982ea1b245591188214812ab998840a7720f62af004271cb1b30da9f637/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [this.dropColumn({ schema: 'public', table: 'notification', column: 'entityId' })];
  }
}

MigrationCLI.run(import.meta.url, M);
