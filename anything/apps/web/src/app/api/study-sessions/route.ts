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

  const sessions = await sql`
    SELECT study_sessions.*, courses.name as course_name 
    FROM study_sessions 
    LEFT JOIN courses ON study_sessions.course_id = courses.id 
    WHERE study_sessions.user_id = ${session.user.id}
    ORDER BY start_time DESC
  `;

  return Response.json(sessions);
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { course_id, start_time, end_time, goal, productivity_score } = await request.json();

  const [studySession] = await sql`
    INSERT INTO study_sessions (user_id, course_id, start_time, end_time, goal, productivity_score)
    VALUES (${session.user.id}, ${course_id}, ${start_time}, ${end_time}, ${goal}, ${productivity_score})
    RETURNING *
  `;

  // Update profile XP
  await sql`
    INSERT INTO user_profiles (user_id, xp_points)
    VALUES (${session.user.id}, 10)
    ON CONFLICT (user_id) DO UPDATE 
    SET xp_points = user_profiles.xp_points + 10
  `;

  return Response.json(studySession);
}
