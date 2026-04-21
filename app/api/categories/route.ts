import { NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { categories } from '@/lib/db/schema';

export async function GET() {
  try {
    const data = await db.select().from(categories);
    return NextResponse.json(data);
  } catch (error) {
    console.error('Kategóriák lekérési hiba:', error);
    return NextResponse.json(
      { error: 'Nem sikerült lekérni a kategóriákat.' },
      { status: 500 }
    );
  }
}
