import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable('missions', (table) => {
    table.string('city').nullable();
    table.string('location_details').nullable();
    table.string('proof_type').notNullable().defaultTo('PHOTO');
  });

  await knex.schema.alterTable('users', (table) => {
    table.string('role').notNullable().defaultTo('user');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable('users', (table) => {
    table.dropColumn('role');
  });

  await knex.schema.alterTable('missions', (table) => {
    table.dropColumn('proof_type');
    table.dropColumn('location_details');
    table.dropColumn('city');
  });
}
