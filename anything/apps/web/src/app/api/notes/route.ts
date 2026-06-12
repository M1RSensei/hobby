import { auth } from '@/lib/auth';
import sql from '@/app/api/utils/sql';
import { headers } from 'next/headers';

export async function GET(request: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const notes = await sql`
    SELECT notes.*, courses.name as course_name 
    FROM notes 
    LEFT JOIN courses ON notes.course_id = courses.id 
    WHERE notes.user_id = ${session.user.id} 
    ORDER BY updated_at DESC
  `;

  return Response.json(notes);
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { title, content, course_id } = await request.json();

  const [note] = await sql`
    INSERT INTO notes (user_id, course_id, title, content)
    VALUES (${session.user.id}, ${course_id}, ${title}, ${content})
    RETURNING *
  `;

  return Response.json(note);
}

export async function PUT(request: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id, title, content, course_id } = await request.json();

  const [note] = await sql`
    UPDATE notes 
    SET title = ${title}, content = ${content}, course_id = ${course_id}, updated_at = CURRENT_TIMESTAMP
    WHERE id = ${id} AND user_id = ${session.user.id}
    RETURNING *
  `;

  return Response.json(note);
}
