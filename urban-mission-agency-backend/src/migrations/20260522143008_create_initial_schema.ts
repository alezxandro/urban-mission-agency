import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('users', (table) => {
    table.increments('id').primary();
    table.string('username').notNullable().unique();
    table.string('password').notNullable();
    table.integer('total_score').notNullable().defaultTo(0);
  });

  await knex.schema.createTable('missions', (table) => {
    table.increments('id').primary();
    table.string('title').notNullable();
    table.text('description').notNullable();
    table.integer('reward_points').notNullable();
    table
      .integer('creator_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('users')
      .onDelete('CASCADE');
  });

  await knex.schema.createTable('proofs', (table) => {
    table.increments('id').primary();
    table.text('proof_text').nullable();
    table
      .integer('user_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('users')
      .onDelete('CASCADE');
    table
      .integer('mission_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('missions')
      .onDelete('CASCADE');
    table
      .string('status')
      .notNullable()
      .defaultTo('accepted')
      .checkIn(['accepted', 'submitted', 'approved', 'rejected']);
    table.string('photo_path').nullable();
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('proofs');
  await knex.schema.dropTableIfExists('missions');
  await knex.schema.dropTableIfExists('users');
}
