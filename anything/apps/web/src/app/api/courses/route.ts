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

  const courses = await sql`
    SELECT * FROM courses 
    WHERE user_id = ${session.user.id} 
    ORDER BY created_at DESC
  `;

  return Response.json(courses);
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { name, instructor, credits, classroom, semester, color, schedule } = await request.json();

  const [course] = await sql`
    INSERT INTO courses (user_id, name, instructor, credits, classroom, semester, color, schedule)
    VALUES (${session.user.id}, ${name}, ${instructor}, ${credits}, ${classroom}, ${semester}, ${color}, ${JSON.stringify(schedule)})
    RETURNING *
  `;

  return Response.json(course);
}
