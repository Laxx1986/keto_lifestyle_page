import {
    pgTable,
    serial,
    varchar,
    text,
    timestamp,
    integer,
    boolean,
    date,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// ============================================================
// MEGLÉVŐ TÁBLÁK (template - ne töröld, a Stripe miatt kell)
// ============================================================

export const users = pgTable('users', {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 100 }),
    email: varchar('email', { length: 255 }).notNull().unique(),
    passwordHash: text('password_hash').notNull(),
    role: varchar('role', { length: 20 }).notNull().default('member'),
    // 'member' = sima user, 'admin' = admin
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
    deletedAt: timestamp('deleted_at'),

    // ÚJ MEZŐK a users táblában
    birthDate: date('birth_date'),
    newsletterSubscribed: boolean('newsletter_subscribed').notNull().default(false),
    newsletterSubscribedAt: timestamp('newsletter_subscribed_at'),
    // GDPR: külön beleegyezés a hírlevélhez
    marketingConsent: boolean('marketing_consent').notNull().default(false),
    marketingConsentAt: timestamp('marketing_consent_at'),
});

export const teams = pgTable('teams', {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 100 }).notNull(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
    stripeCustomerId: text('stripe_customer_id').unique(),
    stripeSubscriptionId: text('stripe_subscription_id').unique(),
    stripeProductId: text('stripe_product_id'),
    planName: varchar('plan_name', { length: 50 }),
    subscriptionStatus: varchar('subscription_status', { length: 20 }),
});

export const teamMembers = pgTable('team_members', {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
        .notNull()
        .references(() => users.id),
    teamId: integer('team_id')
        .notNull()
        .references(() => teams.id),
    role: varchar('role', { length: 50 }).notNull(),
    joinedAt: timestamp('joined_at').notNull().defaultNow(),
});

export const activityLogs = pgTable('activity_logs', {
    id: serial('id').primaryKey(),
    teamId: integer('team_id')
        .notNull()
        .references(() => teams.id),
    userId: integer('user_id').references(() => users.id),
    action: text('action').notNull(),
    timestamp: timestamp('timestamp').notNull().defaultNow(),
    ipAddress: varchar('ip_address', { length: 45 }),
});

export const invitations = pgTable('invitations', {
    id: serial('id').primaryKey(),
    teamId: integer('team_id')
        .notNull()
        .references(() => teams.id),
    email: varchar('email', { length: 255 }).notNull(),
    role: varchar('role', { length: 50 }).notNull(),
    invitedBy: integer('invited_by')
        .notNull()
        .references(() => users.id),
    invitedAt: timestamp('invited_at').notNull().defaultNow(),
    status: varchar('status', { length: 20 }).notNull().default('pending'),
});

// ============================================================
// ÚJ TÁBLÁK
// ============================================================

// Hírlevél feliratkozók (akik NEM regisztráltak, csak hírlevélre iratkoztak fel)
export const newsletterSubscribers = pgTable('newsletter_subscribers', {
    id: serial('id').primaryKey(),
    email: varchar('email', { length: 255 }).notNull().unique(),
    subscribedAt: timestamp('subscribed_at').notNull().defaultNow(),
    unsubscribedAt: timestamp('unsubscribed_at'),
    status: varchar('status', { length: 20 }).notNull().default('active'),
    // 'active' | 'unsubscribed'
    marketingConsent: boolean('marketing_consent').notNull().default(true),
    // GDPR: mikor adta meg a beleegyezést
    consentAt: timestamp('consent_at').notNull().defaultNow(),
    // Leiratkozáshoz szükséges egyedi token
    unsubscribeToken: text('unsubscribe_token').notNull(),
});

// Étrend kategóriák (ketogén, low carb, mediterrán)
export const categories = pgTable('categories', {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 100 }).notNull().unique(),
    slug: varchar('slug', { length: 100 }).notNull().unique(),
    description: text('description'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
});

// Receptek
export const recipes = pgTable('recipes', {
    id: serial('id').primaryKey(),
    title: varchar('title', { length: 255 }).notNull(),
    slug: varchar('slug', { length: 255 }).notNull().unique(),
    description: text('description'),
    ingredients: text('ingredients').notNull(),
    // JSON stringként tárolva: [{name, amount, unit}]
    instructions: text('instructions').notNull(),
    imageUrl: text('image_url'),
    prepTimeMinutes: integer('prep_time_minutes'),
    cookTimeMinutes: integer('cook_time_minutes'),
    servings: integer('servings'),
    calories: integer('calories'),
    difficulty: varchar('difficulty', { length: 20 }).notNull().default('medium'),
    // 'easy' | 'medium' | 'hard'
    categoryId: integer('category_id')
        .notNull()
        .references(() => categories.id),
    isFree: boolean('is_free').notNull().default(false),
    // false = csak előfizetőknek (blur), true = mindenki láthatja
    status: varchar('status', { length: 20 }).notNull().default('pending'),
    // 'pending' | 'approved' | 'rejected'
    submittedBy: integer('submitted_by').references(() => users.id),
    // null = admin töltötte fel
    approvedBy: integer('approved_by').references(() => users.id),
    approvedAt: timestamp('approved_at'),
    rejectionReason: text('rejection_reason'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Recept címkék (pl. gluténmentes, laktózmentes, gyors)
export const tags = pgTable('tags', {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 100 }).notNull().unique(),
    slug: varchar('slug', { length: 100 }).notNull().unique(),
});

// Recept <-> Tag kapcsolótábla (több-több)
export const recipeTags = pgTable('recipe_tags', {
    id: serial('id').primaryKey(),
    recipeId: integer('recipe_id')
        .notNull()
        .references(() => recipes.id),
    tagId: integer('tag_id')
        .notNull()
        .references(() => tags.id),
});

// Felhasználó kedvencei
export const userFavorites = pgTable('user_favorites', {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
        .notNull()
        .references(() => users.id),
    recipeId: integer('recipe_id')
        .notNull()
        .references(() => recipes.id),
    savedAt: timestamp('saved_at').notNull().defaultNow(),
});

// ============================================================
// RELATIONS
// ============================================================

export const teamsRelations = relations(teams, ({ many }) => ({
    teamMembers: many(teamMembers),
    activityLogs: many(activityLogs),
    invitations: many(invitations),
}));

export const usersRelations = relations(users, ({ many }) => ({
    teamMembers: many(teamMembers),
    invitationsSent: many(invitations),
    submittedRecipes: many(recipes, { relationName: 'submittedRecipes' }),
    approvedRecipes: many(recipes, { relationName: 'approvedRecipes' }),
    favorites: many(userFavorites),
}));

export const invitationsRelations = relations(invitations, ({ one }) => ({
    team: one(teams, {
        fields: [invitations.teamId],
        references: [teams.id],
    }),
    invitedBy: one(users, {
        fields: [invitations.invitedBy],
        references: [users.id],
    }),
}));

export const teamMembersRelations = relations(teamMembers, ({ one }) => ({
    user: one(users, {
        fields: [teamMembers.userId],
        references: [users.id],
    }),
    team: one(teams, {
        fields: [teamMembers.teamId],
        references: [teams.id],
    }),
}));

export const activityLogsRelations = relations(activityLogs, ({ one }) => ({
    team: one(teams, {
        fields: [activityLogs.teamId],
        references: [teams.id],
    }),
    user: one(users, {
        fields: [activityLogs.userId],
        references: [users.id],
    }),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
    recipes: many(recipes),
}));

export const recipesRelations = relations(recipes, ({ one, many }) => ({
    category: one(categories, {
        fields: [recipes.categoryId],
        references: [categories.id],
    }),
    submittedBy: one(users, {
        fields: [recipes.submittedBy],
        references: [users.id],
        relationName: 'submittedRecipes',
    }),
    approvedBy: one(users, {
        fields: [recipes.approvedBy],
        references: [users.id],
        relationName: 'approvedRecipes',
    }),
    recipeTags: many(recipeTags),
    favorites: many(userFavorites),
}));

export const recipeTagsRelations = relations(recipeTags, ({ one }) => ({
    recipe: one(recipes, {
        fields: [recipeTags.recipeId],
        references: [recipes.id],
    }),
    tag: one(tags, {
        fields: [recipeTags.tagId],
        references: [tags.id],
    }),
}));

export const tagsRelations = relations(tags, ({ many }) => ({
    recipeTags: many(recipeTags),
}));

export const userFavoritesRelations = relations(userFavorites, ({ one }) => ({
    user: one(users, {
        fields: [userFavorites.userId],
        references: [users.id],
    }),
    recipe: one(recipes, {
        fields: [userFavorites.recipeId],
        references: [recipes.id],
    }),
}));

// ============================================================
// TYPES
// ============================================================

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Team = typeof teams.$inferSelect;
export type NewTeam = typeof teams.$inferInsert;
export type TeamMember = typeof teamMembers.$inferSelect;
export type NewTeamMember = typeof teamMembers.$inferInsert;
export type ActivityLog = typeof activityLogs.$inferSelect;
export type NewActivityLog = typeof activityLogs.$inferInsert;
export type Invitation = typeof invitations.$inferSelect;
export type NewInvitation = typeof invitations.$inferInsert;
export type Category = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;
export type Recipe = typeof recipes.$inferSelect;
export type NewRecipe = typeof recipes.$inferInsert;
export type Tag = typeof tags.$inferSelect;
export type NewTag = typeof tags.$inferInsert;
export type RecipeTag = typeof recipeTags.$inferSelect;
export type NewsletterSubscriber = typeof newsletterSubscribers.$inferSelect;
export type NewNewsletterSubscriber = typeof newsletterSubscribers.$inferInsert;
export type UserFavorite = typeof userFavorites.$inferSelect;

export type TeamDataWithMembers = Team & {
    teamMembers: (TeamMember & {
        user: Pick<User, 'id' | 'name' | 'email'>;
    })[];
};

export enum ActivityType {
    SIGN_UP = 'SIGN_UP',
    SIGN_IN = 'SIGN_IN',
    SIGN_OUT = 'SIGN_OUT',
    UPDATE_PASSWORD = 'UPDATE_PASSWORD',
    DELETE_ACCOUNT = 'DELETE_ACCOUNT',
    UPDATE_ACCOUNT = 'UPDATE_ACCOUNT',
    CREATE_TEAM = 'CREATE_TEAM',
    REMOVE_TEAM_MEMBER = 'REMOVE_TEAM_MEMBER',
    INVITE_TEAM_MEMBER = 'INVITE_TEAM_MEMBER',
    ACCEPT_INVITATION = 'ACCEPT_INVITATION',
}