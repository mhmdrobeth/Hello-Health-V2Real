//test file ini hanya akan mengisi dan show table
//isi const email, name untuk value
//isi const inserted dan ubah publik.pengguna ke tabel tujuan
//publik.pengguna berupa schema.table

import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

// Instantiate Prisma with PostgreSQL adapter and Accelerate
const prisma = new PrismaClient({
  log: ['query', 'error'],
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL!,
  }),
})

async function main() {
  // 1️⃣ Show current database and schema
  const dbInfo = await prisma.$queryRaw<{ current_database: string; current_schema: string }[]>`
    SELECT current_database(), current_schema();
  `
  console.log('📊 Connected to:', dbInfo)

  // 2️⃣ List all tables in public schema
  const tables = await prisma.$queryRaw<{ table_name: string }[]>`
    SELECT tablename AS table_name
    FROM pg_tables
    WHERE schemaname='public';
  `
  console.log('📋 Tables in public schema:', tables.map(t => t.table_name))

  // 3️⃣ Insert a new row into pengguna
  //id tidak perlu di isi, karena auto-increment
  //insert into juga harus di perbaiki
  const admin = 'Arya'
  const email = 'arya@gmail.cohjvjvctctm'

  const inserted = await prisma.$queryRaw<any[]>`
    INSERT INTO public.pengguna (email, name)
    VALUES (${email}, ${admin})
    RETURNING *;
  `
  console.log('✅ Inserted row:', inserted)

  // 4️⃣ Fetch all rows from pengguna table
  const pull = await prisma.$queryRaw<any[]>`
    SELECT *
    FROM public.pengguna;
  `
  if (pull.length === 0) {
    console.log('⚠️ pengguna table is empty!')
  } else {
    console.log('📄 Rows in table:', pull)
  }

  await prisma.$disconnect()
}

// Run the main function
main().catch((err) => {
  console.error('❌ Error running Prisma script:', err)
  prisma.$disconnect()
})
