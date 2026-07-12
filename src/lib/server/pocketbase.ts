import PocketBase from 'pocketbase';
import { env } from '$env/dynamic/private';

export async function createPocketBaseClient() {
  const url = env.POCKETBASE_URL;

  if (!url) {
    throw new Error('POCKETBASE_URL is not set');
  }

  const client = new PocketBase(url);
  const adminEmail = env.POCKETBASE_ADMIN_EMAIL;
  const adminPassword = env.POCKETBASE_ADMIN_PASSWORD;

  if (adminEmail && adminPassword) {
    await client.admins.authWithPassword(adminEmail, adminPassword);
  }

  return client;
}
