import { serial, integer, pgTable, varchar } from "drizzle-orm/pg-core";

export const mahasiswaTable = pgTable("mahasiswa", {
  id: serial("id").primaryKey(),
  nama: varchar({ length: 255 }).notNull(),
  nim: varchar({ length: 255 }).notNull().unique(),
  umur: integer().notNull(),
  jurusan: varchar('jurusan', { length: 255 }).notNull(),
});
