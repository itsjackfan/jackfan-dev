import { promises as fs } from 'fs';
import { resolve, sep, basename } from 'path';
import matter from 'gray-matter';

const GARDEN_PATH = '/Users/jackfan/Documents/obby/Garden';

export async function GET(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url);
  const notePath = searchParams.get('path');

  if (!notePath) {
    return Response.json({ error: 'Missing path parameter' }, { status: 400 });
  }

  const relativePath = notePath.endsWith('.md') ? notePath : `${notePath}.md`;
  const fullPath = resolve(GARDEN_PATH, relativePath);

  if (!fullPath.startsWith(`${GARDEN_PATH}${sep}`)) {
    return Response.json({ error: 'Invalid path' }, { status: 400 });
  }

  try {
    const raw = await fs.readFile(fullPath, 'utf-8');
    const { data, content } = matter(raw);
    const tags = Array.isArray(data.tags)
      ? data.tags.map((t: unknown) => String(t).toLowerCase())
      : [];
    const title = basename(fullPath, '.md');

    return Response.json({
      title,
      tags,
      content,
      path: notePath,
    });
  } catch {
    return Response.json({ error: 'Note not found' }, { status: 404 });
  }
}
