import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable('missions', (table) => {
    table.string('category').notNullable().defaultTo('esplorazione');
    table.string('status').notNullable().defaultTo('available');
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable('missions', (table) => {
    table.dropColumn('category');
    table.dropColumn('status');
    table.dropColumn('created_at');
  });
}
