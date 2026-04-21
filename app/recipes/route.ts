import { NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { recipes, categories } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export async function GET() {
  try {
    const data = await db
      .select({
        id: recipes.id,
        title: recipes.title,
        slug: recipes.slug,
        description: recipes.description,
        imageUrl: recipes.imageUrl,
        prepTimeMinutes: recipes.prepTimeMinutes,
        cookTimeMinutes: recipes.cookTimeMinutes,
        calories: recipes.calories,
        difficulty: recipes.difficulty,
        isFree: recipes.isFree,
        category: {
          id: categories.id,
          name: categories.name,
          slug: categories.slug,
        },
      })
      .from(recipes)
      .innerJoin(categories, eq(recipes.categoryId, categories.id))
      .where(eq(recipes.status, 'approved'));

    return NextResponse.json(data);
  } catch (error) {
    console.error('Receptek lekérési hiba:', error);
    return NextResponse.json(
      { error: 'Nem sikerült lekérni a recepteket.' },
      { status: 500 }
    );
  }
}
