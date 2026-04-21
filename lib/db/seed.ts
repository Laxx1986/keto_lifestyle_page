import { stripe } from '../payments/stripe';
import { db } from './drizzle';
import { users, teams, teamMembers, categories, tags } from './schema';
import { hashPassword } from '@/lib/auth/session';
import { eq } from 'drizzle-orm';

async function createStripeProducts() {
    console.log('Creating Stripe products and prices...');

    const baseProduct = await stripe.products.create({
        name: 'Alap',
        description: 'Alap előfizetési csomag',
    });

    await stripe.prices.create({
        product: baseProduct.id,
        unit_amount: 990, // 990 Ft
        currency: 'huf',
        recurring: {
            interval: 'month',
            trial_period_days: 7,
        },
    });

    const plusProduct = await stripe.products.create({
        name: 'Prémium',
        description: 'Prémium előfizetési csomag',
    });

    await stripe.prices.create({
        product: plusProduct.id,
        unit_amount: 1990, // 1990 Ft
        currency: 'huf',
        recurring: {
            interval: 'month',
            trial_period_days: 7,
        },
    });

    console.log('Stripe termékek sikeresen létrehozva.');
}

async function seedCategories() {
    console.log('Kategóriák létrehozása...');

    await db
        .insert(categories)
        .values([
            {
                name: 'Ketogén',
                slug: 'ketogen',
                description:
                    'Magas zsír, közepes fehérje, nagyon alacsony szénhidrát tartalmú ételek.',
            },
            {
                name: 'Low Carb',
                slug: 'low-carb',
                description:
                    'Alacsony szénhidráttartalmú ételek, amelyek segítenek a vércukorszint stabilizálásában.',
            },
            {
                name: 'Mediterrán',
                slug: 'mediterran',
                description:
                    'A mediterrán térség hagyományos étrendje: sok zöldség, olívaolaj, hal és hüvelyesek.',
            },
        ])
        .onConflictDoNothing();

    console.log('Kategóriák sikeresen létrehozva.');
}

async function seedTags() {
    console.log('Címkék létrehozása...');

    await db
        .insert(tags)
        .values([
            { name: 'Gyors', slug: 'gyors' },
            { name: 'Gluténmentes', slug: 'glutenmentes' },
            { name: 'Laktózmentes', slug: 'laktozmentes' },
            { name: 'Vegán', slug: 'vegan' },
            { name: 'Vegetáriánus', slug: 'vegetarianus' },
            { name: 'Magas fehérje', slug: 'magas-feherje' },
            { name: 'Meal prep', slug: 'meal-prep' },
            { name: 'Desszert', slug: 'desszert' },
            { name: 'Leves', slug: 'leves' },
            { name: 'Reggeli', slug: 'reggeli' },
        ])
        .onConflictDoNothing();

    console.log('Címkék sikeresen létrehozva.');
}

async function seed() {
    const email = 'test@test.com';
    const password = 'admin123';
    const passwordHash = await hashPassword(password);
    let [user] = await db
        .insert(users)
        .values([
            {
                email: email,
                passwordHash: passwordHash,
                role: 'owner',
            },
        ])
        .onConflictDoNothing()
        .returning();

    if (!user) {
        user = await db
            .select()
            .from(users)
            .where(eq(users.email, email))
            .then((rows) => rows[0]);
    }

    console.log('Admin user létrehozva.');

    const [team] = await db
        .insert(teams)
        .values({
            name: 'Test Team',
        })
        .returning();

    await db.insert(teamMembers).values({
        teamId: team.id,
        userId: user.id,
        role: 'owner',
    });

    await seedCategories();
    await seedTags();
    await createStripeProducts();
}

seed()
    .catch((error) => {
        console.error('Seed folyamat sikertelen:', error);
        process.exit(1);
    })
    .finally(() => {
        console.log('Seed folyamat befejezve.');
        process.exit(0);
    });