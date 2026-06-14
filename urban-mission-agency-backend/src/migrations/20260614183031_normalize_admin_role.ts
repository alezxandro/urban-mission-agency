import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex('users').where({ role: 'admin' }).update({ role: 'moderator' });
}

export async function down(knex: Knex): Promise<void> {
  await knex('users').where({ username: 'admin' }).update({ role: 'admin' });
}
