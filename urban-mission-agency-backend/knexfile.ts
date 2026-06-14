import type { Knex } from 'knex';
import path from 'path';

const config: { [key: string]: Knex.Config } = {
  development: {
    client: 'sqlite3',
    connection: {
      filename: path.resolve(__dirname, 'dev.sqlite3'),
    },
    useNullAsDefault: true,
    migrations: {
      extension: 'ts',
      directory: path.resolve(__dirname, 'src/migrations'),
    },
    seeds: {
      directory: path.resolve(__dirname, 'src/seeds'),
    },
    pool: {
      afterCreate: (conn: any, done: Function) => {
        conn.run('PRAGMA foreign_keys = ON', done);
      },
    },
  },
};

export default config;
