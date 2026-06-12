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

  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type');

  let query = sql`SELECT items.*, courses.name as course_name 
                 FROM items 
                 LEFT JOIN courses ON items.course_id = courses.id 
                 WHERE items.user_id = ${session.user.id}`;

  if (type) {
    query = sql`SELECT items.*, courses.name as course_name 
                FROM items 
                LEFT JOIN courses ON items.course_id = courses.id 
                WHERE items.user_id = ${session.user.id} AND items.type = ${type}`;
  }

  const items = await query;
  return Response.json(items);
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { title, description, type, priority, due_date, course_id, notes, status, milestones } =
    await request.json();

  const [item] = await sql`
    INSERT INTO items (user_id, course_id, title, description, type, priority, due_date, notes, status, milestones)
    VALUES (${session.user.id}, ${course_id}, ${title}, ${description}, ${type}, ${priority}, ${due_date}, ${notes}, ${status}, ${JSON.stringify(milestones || [])})
    RETURNING *
  `;

  return Response.json(item);
}

export async function PATCH(request: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id, ...updates } = await request.json();

  // Dynamic update logic
  const keys = Object.keys(updates);
  if (keys.length === 0) return Response.json({ error: 'No updates provided' }, { status: 400 });

  const setClause = keys.map((key, i) => `${key} = $${i + 2}`).join(', ');
  const values = [id, ...Object.values(updates)];

  const [item] = await sql(
    `
    UPDATE items 
    SET ${setClause} 
    WHERE id = $1 AND user_id = ${session.user.id}
    RETURNING *
  `,
    values
  );

  return Response.json(item);
}
