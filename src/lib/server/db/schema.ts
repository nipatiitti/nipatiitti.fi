import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

/* The fleet register: public GitHub repos cached in D1. GitHub is the source of
   truth for everything except `hidden`, which only the harbormaster sets. */
export const project = sqliteTable('project', {
  id: integer('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  description: text('description'),
  language: text('language'),
  topics: text('topics', { mode: 'json' }).$type<string[]>().notNull().default([]),
  stars: integer('stars').notNull().default(0),
  homepage: text('homepage'),
  createdAt: text('created_at').notNull(),
  pushedAt: text('pushed_at').notNull(),
  hidden: integer('hidden', { mode: 'boolean' }).notNull().default(false),
  readmeHtml: text('readme_html'),
  /* Bytes per language from GitHub, fetched and cached together with the README */
  languages: text('languages', { mode: 'json' }).$type<Record<string, number>>(),
  readmeSyncedAt: integer('readme_synced_at'),
  syncedAt: integer('synced_at').notNull(),
})

export type Project = typeof project.$inferSelect
