import path from 'node:path';
import { readFile } from 'node:fs/promises';
import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

const imageRoot = path.resolve(process.cwd(), 'imports/images/basic');

function contentTypeFor(fileName: string) {
  const ext = path.extname(fileName).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.webp') return 'image/webp';
  return 'application/octet-stream';
}

export const GET: RequestHandler = async ({ params }) => {
  const fileName = String(params.filename ?? '').trim();
  if (!fileName || fileName.includes('/') || fileName.includes('\\')) {
    throw error(400, 'Invalid filename');
  }

  const resolved = path.resolve(imageRoot, fileName);
  if (!resolved.startsWith(imageRoot)) {
    throw error(400, 'Invalid filename');
  }

  try {
    const buffer = await readFile(resolved);
    return new Response(buffer, {
      headers: {
        'content-type': contentTypeFor(fileName),
        'cache-control': 'public, max-age=3600'
      }
    });
  } catch {
    throw error(404, 'Image not found');
  }
};