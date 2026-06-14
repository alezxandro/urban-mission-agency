import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable('proofs', (table) => {
    table.timestamp('created_at').nullable();
    table.timestamp('updated_at').nullable();
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable('proofs', (table) => {
    table.dropColumn('created_at');
    table.dropColumn('updated_at');
  });
}
