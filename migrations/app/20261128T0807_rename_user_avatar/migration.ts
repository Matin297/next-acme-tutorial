#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/40a69c1fdf771d5a8e69a12c1a05bad27b59a6a27cb82e567065c7a5db1b9216/contract';
import endContract from '../../snapshots/40a69c1fdf771d5a8e69a12c1a05bad27b59a6a27cb82e567065c7a5db1b9216/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/70e2175def75ab5f100f08f67652af14a924a4b383a28d10a4768df8cfec7dea/contract';
import startContract from '../../snapshots/70e2175def75ab5f100f08f67652af14a924a4b383a28d10a4768df8cfec7dea/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropColumn({ schema: 'public', table: 'user', column: 'avatarUrl' }),
      this.addColumn({
        schema: 'public',
        table: 'user',
        column: col('avatar', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
