import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex('missions').where('status', 'in_progress').update({ status: 'available' });
}

export async function down(knex: Knex): Promise<void> {
  
}
