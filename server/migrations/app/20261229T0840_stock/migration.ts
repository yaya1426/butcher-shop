#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/6a42f74694314611276f3ff475c900246c1cb1481fa949f88a034858227b75e2/contract';
import endContract from '../../snapshots/6a42f74694314611276f3ff475c900246c1cb1481fa949f88a034858227b75e2/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/724cba01bab94be0b8ba5120a6245f513ebb303baedd239e3863e742d2681b10/contract';
import startContract from '../../snapshots/724cba01bab94be0b8ba5120a6245f513ebb303baedd239e3863e742d2681b10/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'stock_movements',
        columns: [
          col('change_grams', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('product_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('reason', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('user_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('stock_movements_change_not_zero_ac0465c1', sql`change_grams <> 0`),
          checkExpression(
            'stock_movements_reason_known_bb44d340',
            sql`reason IN ('restock', 'waste', 'correction', 'sale', 'weight_adjustment', 'order_cancelled')`,
          ),
        ],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stock_movements',
        index: 'stock_movements_product_id_idx_22a2b7d2',
        columns: ['product_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stock_movements',
        index: 'stock_movements_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stock_movements',
        foreignKey: {
          name: 'stock_movements_product_id_fkey',
          columns: ['product_id'],
          references: { schema: 'public', table: 'products', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stock_movements',
        foreignKey: {
          name: 'stock_movements_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
