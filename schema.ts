import {
  pgTable,
  uuid,
  jsonb,
  integer,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
export const spaces = pgTable("fruit_spaces", {
  id: uuid().primaryKey(),
  revision: integer().notNull().default(0),
  data: jsonb().notNull().default({}),
  updated: timestamp().defaultNow(),
});
export const media = pgTable("fruit_assets", {
  id: uuid().primaryKey().defaultRandom(),
  owner: uuid()
    .notNull()
    .references(() => spaces.id, { onDelete: "cascade" }),
  type: text().notNull(),
  body: text().notNull(),
});
