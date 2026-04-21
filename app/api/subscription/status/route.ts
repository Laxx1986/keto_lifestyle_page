import { NextResponse } from 'next/server';
import { getUser } from '@/lib/db/queries';
import { getUserSubscriptionStatus } from '@/lib/payments/subscription';

export async function GET() {
  try {
    const user = await getUser();

    if (!user) {
      return NextResponse.json({ isSubscribed: false });
    }

    const isSubscribed = await getUserSubscriptionStatus(user.id);
    return NextResponse.json({ isSubscribed });
  } catch (error) {
    console.error('Előfizetés státusz hiba:', error);
    return NextResponse.json({ isSubscribed: false });
  }
}
