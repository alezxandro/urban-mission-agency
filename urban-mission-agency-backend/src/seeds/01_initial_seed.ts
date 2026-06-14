import type { Knex } from 'knex';
import bcrypt from 'bcrypt';

export async function seed(knex: Knex): Promise<void> {
  await knex('user_badges').del();
  await knex('proofs').del();
  await knex('missions').del();
  await knex('users').del();

  const hashedPassword = await bcrypt.hash('password123', 10);

  const [adminId] = await knex('users').insert({
    username: 'admin',
    password: hashedPassword,
    role: 'moderator',
    city: 'Roma',
    bio: 'Moderatore del sistema',
  });

  const [userId] = await knex('users').insert({
    username: 'agente_scelto',
    password: hashedPassword,
    role: 'user',
    city: 'Milano',
    bio: 'Utente di prova',
  });

  await knex('missions').insert([
    {
      title: 'Giardino degli Aranci',
      description: 'Raggiungi il Giardino degli Aranci sull\'Aventino e invia una foto del belvedere.',
      reward_points: 200,
      creator_id: adminId,
      category: 'esplorazione',
      status: 'available',
      city: 'Roma',
      location_details: 'Giardino degli Aranci, Aventino',
      proof_type: 'PHOTO',
    },
    {
      title: 'Buco della serratura',
      description: 'Vai a Piazza dei Cavalieri di Malta e scatta una foto del panorama visibile dal buco della serratura.',
      reward_points: 120,
      creator_id: adminId,
      category: 'esplorazione',
      status: 'available',
      city: 'Roma',
      location_details: 'Piazza dei Cavalieri di Malta, Aventino',
      proof_type: 'PHOTO',
    },
    {
      title: 'La Fontana Nascosta',
      description: 'Trova la fontana in Piazza Fontana e scrivi il nome dello scultore indicato sul monumento.',
      reward_points: 100,
      creator_id: userId,
      category: 'cultura',
      status: 'available',
      city: 'Milano',
      location_details: 'Piazza Fontana',
      proof_type: 'TEXT',
    },
  ]);
}
