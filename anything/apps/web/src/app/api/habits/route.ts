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

  const habits = await sql`
    SELECT * FROM habits 
    WHERE user_id = ${session.user.id} 
    ORDER BY created_at DESC
  `;

  return Response.json(habits);
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { title, frequency } = await request.json();

  const [habit] = await sql`
    INSERT INTO habits (user_id, title, frequency)
    VALUES (${session.user.id}, ${title}, ${frequency})
    RETURNING *
  `;

  return Response.json(habit);
}

export async function PATCH(request: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id, last_completed_at, streak_count } = await request.json();

  const [habit] = await sql`
    UPDATE habits 
    SET last_completed_at = ${last_completed_at}, streak_count = ${streak_count}
    WHERE id = ${id} AND user_id = ${session.user.id}
    RETURNING *
  `;

  return Response.json(habit);
}
