import { promises as fs } from 'fs';
import { join } from 'path';

const GRAPH_NOTES_PATH = join(process.cwd(), 'data', 'graph-notes.json');

interface ExportedNote {
  title: string;
  tags: string[];
  content: string;
}

export async function GET(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url);
  const notePath = searchParams.get('path');

  if (!notePath) {
    return Response.json({ error: 'Missing path parameter' }, { status: 400 });
  }

  const normalizedPath = notePath.replace(/\.md$/, '');

  try {
    const raw = await fs.readFile(GRAPH_NOTES_PATH, 'utf-8');
    const notes = JSON.parse(raw) as Record<string, ExportedNote>;
    const note = notes[normalizedPath];

    if (!note) {
      return Response.json({ error: 'Note not found' }, { status: 404 });
    }

    return Response.json({
      title: note.title,
      tags: note.tags,
      content: note.content,
      path: normalizedPath,
    });
  } catch {
    return Response.json(
      { error: 'Failed to load exported notes. Run "npm run export-graph".' },
      { status: 500 }
    );
  }
}
