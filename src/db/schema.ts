import { relations } from 'drizzle-orm';
import {
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  avatarUrl: text('avatar_url'),
  preferredLang: text('preferred_lang'),
  preferredTheme: text('preferred_theme'),
  activeFacultyId: text('active_faculty_id'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const userState = pgTable(
  'user_state',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    stateKey: text('state_key').notNull(),
    payload: jsonb('payload').notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex('user_state_user_key_idx').on(table.userId, table.stateKey)]
);

export const usersRelations = relations(users, ({ many }) => ({
  states: many(userState),
}));

export const userStateRelations = relations(userState, ({ one }) => ({
  user: one(users, {
    fields: [userState.userId],
    references: [users.id],
  }),
}));

export type CloudUserRow = typeof users.$inferSelect;
export type CloudUserStateRow = typeof userState.$inferSelect;
