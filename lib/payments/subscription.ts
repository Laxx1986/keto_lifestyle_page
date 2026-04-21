import { db } from '@/lib/db/drizzle';
import { teamMembers, teams } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';

export async function getUserSubscriptionStatus(
  userId: number
): Promise<boolean> {
  try {
    const result = await db
      .select({ subscriptionStatus: teams.subscriptionStatus })
      .from(teamMembers)
      .innerJoin(teams, eq(teamMembers.teamId, teams.id))
      .where(eq(teamMembers.userId, userId))
      .limit(1);

    if (!result.length) return false;

    const status = result[0].subscriptionStatus;
    return status === 'active' || status === 'trialing';
  } catch {
    return false;
  }
}
