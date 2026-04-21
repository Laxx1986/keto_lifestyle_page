'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

type Category = {
  id: number;
  name: string;
  slug: string;
};

type Recipe = {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  prepTimeMinutes: number | null;
  cookTimeMinutes: number | null;
  calories: number | null;
  difficulty: string;
  isFree: boolean;
  category: Category;
};

const difficultyLabel: Record<string, string> = {
  easy: 'Könnyű',
  medium: 'Közepes',
  hard: 'Nehéz',
};

const difficultyColor: Record<string, string> = {
  easy: 'bg-green-100 text-green-800',
  medium: 'bg-yellow-100 text-yellow-800',
  hard: 'bg-red-100 text-red-800',
};

export default function RecipesPage() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubscribed, setIsSubscribed] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    fetchCategories();
    fetchRecipes();
    checkSubscription();
  }, []);

  async function fetchCategories() {
    const res = await fetch('/api/categories');
    const data = await res.json();
    setCategories(data);
  }

  async function fetchRecipes() {
    setLoading(true);
    const res = await fetch('/api/recipes');
    const data = await res.json();
    setRecipes(data);
    setLoading(false);
  }

  async function checkSubscription() {
    const res = await fetch('/api/subscription/status');
    if (res.ok) {
      const data = await res.json();
      setIsSubscribed(data.isSubscribed);
    }
  }

  const filtered = recipes.filter((r) => {
    const matchCategory =
      selectedCategory === 'all' || r.category.slug === selectedCategory;
    const matchDifficulty =
      selectedDifficulty === 'all' || r.difficulty === selectedDifficulty;
    const matchSearch =
      searchQuery === '' ||
      r.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchDifficulty && matchSearch;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-semibold mb-2">Receptek</h1>
      <p className="text-gray-500 mb-8">
        {filtered.length} recept található
      </p>

      {/* Keresés */}
      <input
        type="text"
        placeholder="Keresés receptek között..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="w-full border border-gray-200 rounded-lg px-4 py-2 mb-6 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300"
      />

      {/* Kategória szűrő */}
      <div className="flex flex-wrap gap-2 mb-4">
        <span className="text-sm text-gray-500 self-center">Étrend:</span>
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-4 py-1.5 rounded-full text-sm border transition-colors ${
            selectedCategory === 'all'
              ? 'bg-orange-500 text-white border-orange-500'
              : 'border-gray-200 text-gray-600 hover:border-gray-400'
          }`}
        >
          Összes
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.slug)}
            className={`px-4 py-1.5 rounded-full text-sm border transition-colors ${
              selectedCategory === cat.slug
                ? 'bg-orange-500 text-white border-orange-500'
                : 'border-gray-200 text-gray-600 hover:border-gray-400'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Nehézség szűrő */}
      <div className="flex flex-wrap gap-2 mb-8">
        <span className="text-sm text-gray-500 self-center">Nehézség:</span>
        {['all', 'easy', 'medium', 'hard'].map((d) => (
          <button
            key={d}
            onClick={() => setSelectedDifficulty(d)}
            className={`px-4 py-1.5 rounded-full text-sm border transition-colors ${
              selectedDifficulty === d
                ? 'bg-gray-800 text-white border-gray-800'
                : 'border-gray-200 text-gray-600 hover:border-gray-400'
            }`}
          >
            {d === 'all' ? 'Összes' : difficultyLabel[d]}
          </button>
        ))}
      </div>

      {/* Recept grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="animate-pulse rounded-xl bg-gray-100 h-72" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <p className="text-center text-gray-400 py-16">
          Nincs találat a szűrési feltételek alapján.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((recipe) => {
            const locked = !recipe.isFree && !isSubscribed;
            return (
              <Link
                key={recipe.id}
                href={locked ? '/pricing' : `/recipes/${recipe.slug}`}
                className="group rounded-xl border border-gray-100 overflow-hidden hover:border-gray-300 transition-colors bg-white"
              >
                {/* Kép */}
                <div className="relative h-48 bg-gray-50">
                  {recipe.imageUrl ? (
                    <Image
                      src={recipe.imageUrl}
                      alt={recipe.title}
                      fill
                      className={`object-cover transition-all ${locked ? 'blur-sm scale-105' : 'group-hover:scale-105'}`}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-5xl">
                      🍽️
                    </div>
                  )}
                  {locked && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/20">
                      <span className="text-2xl">🔒</span>
                      <span className="text-white text-xs font-medium mt-1 bg-black/50 px-2 py-0.5 rounded-full">
                        Prémium
                      </span>
                    </div>
                  )}
                  {recipe.isFree && (
                    <span className="absolute top-2 left-2 bg-green-500 text-white text-xs px-2 py-0.5 rounded-full font-medium">
                      Ingyenes
                    </span>
                  )}
                </div>

                {/* Tartalom */}
                <div className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-orange-600 font-medium">
                      {recipe.category.name}
                    </span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${difficultyColor[recipe.difficulty]}`}
                    >
                      {difficultyLabel[recipe.difficulty]}
                    </span>
                  </div>
                  <h2 className="font-medium text-gray-900 mb-1 line-clamp-2">
                    {recipe.title}
                  </h2>
                  {recipe.description && (
                    <p className="text-sm text-gray-500 line-clamp-2 mb-3">
                      {recipe.description}
                    </p>
                  )}
                  <div className="flex gap-4 text-xs text-gray-400">
                    {recipe.prepTimeMinutes && (
                      <span>⏱ {recipe.prepTimeMinutes} perc</span>
                    )}
                    {recipe.calories && <span>🔥 {recipe.calories} kcal</span>}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
