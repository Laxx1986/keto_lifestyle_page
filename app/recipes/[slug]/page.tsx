import { db } from '@/lib/db/drizzle';
import { recipes, categories } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getUser } from '@/lib/db/queries';
import { getUserSubscriptionStatus } from '@/lib/payments/subscription';

type Ingredient = {
  name: string;
  amount: string;
  unit: string;
};

const difficultyLabel: Record<string, string> = {
  easy: 'Könnyű',
  medium: 'Közepes',
  hard: 'Nehéz',
};

export default async function RecipeDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const recipe = await db.query.recipes.findFirst({
    where: eq(recipes.slug, params.slug),
    with: { category: true },
  });

  if (!recipe || recipe.status !== 'approved') {
    notFound();
  }

  const user = await getUser();
  const isSubscribed = user ? await getUserSubscriptionStatus(user.id) : false;
  const isLocked = !recipe.isFree && !isSubscribed;

  let ingredients: Ingredient[] = [];
  try {
    ingredients = JSON.parse(recipe.ingredients);
  } catch {
    ingredients = [];
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      {/* Vissza gomb */}
      <Link
        href="/recipes"
        className="text-sm text-gray-400 hover:text-gray-600 mb-6 inline-block"
      >
        ← Vissza a receptekhez
      </Link>

      {/* Fejléc */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-sm text-orange-600 font-medium">
            {recipe.category.name}
          </span>
          <span className="text-gray-300">·</span>
          <span className="text-sm text-gray-400">
            {difficultyLabel[recipe.difficulty]}
          </span>
        </div>
        <h1 className="text-3xl font-semibold text-gray-900 mb-3">
          {recipe.title}
        </h1>
        {recipe.description && (
          <p className="text-gray-500">{recipe.description}</p>
        )}
      </div>

      {/* Meta adatok */}
      <div className="flex flex-wrap gap-6 text-sm text-gray-500 mb-8 border-y border-gray-100 py-4">
        {recipe.prepTimeMinutes && (
          <div>
            <span className="text-gray-400 block text-xs">Előkészítés</span>
            <span className="font-medium text-gray-700">
              {recipe.prepTimeMinutes} perc
            </span>
          </div>
        )}
        {recipe.cookTimeMinutes && (
          <div>
            <span className="text-gray-400 block text-xs">Főzési idő</span>
            <span className="font-medium text-gray-700">
              {recipe.cookTimeMinutes} perc
            </span>
          </div>
        )}
        {recipe.servings && (
          <div>
            <span className="text-gray-400 block text-xs">Adag</span>
            <span className="font-medium text-gray-700">
              {recipe.servings} személy
            </span>
          </div>
        )}
        {recipe.calories && (
          <div>
            <span className="text-gray-400 block text-xs">Kalória</span>
            <span className="font-medium text-gray-700">
              {recipe.calories} kcal
            </span>
          </div>
        )}
      </div>

      {/* Kép */}
      {recipe.imageUrl && (
        <div className="relative w-full h-72 rounded-xl overflow-hidden mb-8">
          <Image
            src={recipe.imageUrl}
            alt={recipe.title}
            fill
            className={`object-cover ${isLocked ? 'blur-md' : ''}`}
          />
        </div>
      )}

      {/* Zárolt tartalom */}
      {isLocked ? (
        <div className="rounded-xl border border-gray-100 bg-gray-50 p-10 text-center">
          <div className="text-4xl mb-4">🔒</div>
          <h2 className="text-xl font-semibold mb-2">Prémium tartalom</h2>
          <p className="text-gray-500 mb-6">
            Ez a recept csak előfizetők számára érhető el. Iratkozz elő, hogy
            hozzáférj az összes recepthez!
          </p>
          <Link
            href="/pricing"
            className="bg-orange-500 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-orange-600 transition-colors"
          >
            Előfizetési csomagok megtekintése
          </Link>
        </div>
      ) : (
        <>
          {/* Hozzávalók */}
          {ingredients.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4">Hozzávalók</h2>
              <ul className="space-y-2">
                {ingredients.map((ing, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-3 py-2 border-b border-gray-50"
                  >
                    <span className="w-2 h-2 rounded-full bg-orange-400 flex-shrink-0" />
                    <span className="text-gray-700">{ing.name}</span>
                    <span className="ml-auto text-gray-500 text-sm">
                      {ing.amount} {ing.unit}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Elkészítés */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Elkészítés</h2>
            <div className="prose prose-gray max-w-none text-gray-600 leading-relaxed whitespace-pre-line">
              {recipe.instructions}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
