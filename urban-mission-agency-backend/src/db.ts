import Knex from 'knex';
import path from 'path';

const db = Knex({
  client: 'sqlite3',
  connection: {
    filename: path.resolve(__dirname, '..', 'dev.sqlite3'),
  },
  useNullAsDefault: true,
  pool: {
    afterCreate: (conn: any, done: Function) => {
      conn.run('PRAGMA foreign_keys = ON', done);
    },
  },
});

export default db;
