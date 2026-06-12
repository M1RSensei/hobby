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

  const exams = await sql`
    SELECT exams.*, courses.name as course_name 
    FROM exams 
    JOIN courses ON exams.course_id = courses.id 
    WHERE exams.user_id = ${session.user.id}
    ORDER BY exam_date ASC
  `;

  return Response.json(exams);
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { title, course_id, exam_date, location, notes, checklist } = await request.json();

  const [exam] = await sql`
    INSERT INTO exams (user_id, course_id, title, exam_date, location, notes, checklist)
    VALUES (${session.user.id}, ${course_id}, ${title}, ${exam_date}, ${location}, ${notes}, ${JSON.stringify(checklist || [])})
    RETURNING *
  `;

  return Response.json(exam);
}
