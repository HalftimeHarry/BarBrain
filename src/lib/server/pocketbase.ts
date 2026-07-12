import PocketBase from 'pocketbase';
import { env } from '$env/dynamic/private';

export function createPocketBaseBaseClient() {
  const url = env.POCKETBASE_URL;

  if (!url) {
    throw new Error('POCKETBASE_URL is not set');
  }

  return new PocketBase(url);
}

export async function createPocketBaseClient() {
  const client = createPocketBaseBaseClient();
  const adminEmail = env.POCKETBASE_ADMIN_EMAIL;
  const adminPassword = env.POCKETBASE_ADMIN_PASSWORD;

  if (adminEmail && adminPassword) {
    await client.admins.authWithPassword(adminEmail, adminPassword);
  }

  return client;
}

export async function createPocketBaseRequestClient(cookieHeader = '') {
  const client = createPocketBaseBaseClient();
  client.authStore.loadFromCookie(cookieHeader);
  return client;
}
