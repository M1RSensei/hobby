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

  const [profile] = await sql`
    SELECT * FROM user_profiles 
    WHERE user_id = ${session.user.id}
  `;

  if (!profile) {
    // Initialize profile
    const [newProfile] = await sql`
      INSERT INTO user_profiles (user_id)
      VALUES (${session.user.id})
      RETURNING *
    `;
    return Response.json(newProfile);
  }

  return Response.json(profile);
}
