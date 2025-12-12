// app/page.tsx
import 'dotenv/config'
import { PrismaClient, Prisma } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

const prisma = new PrismaClient({
  log: ['query', 'error'],
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL!,
  }),
})

export default async function Home() {
  // Pengguna
  const columns_pengguna = await prisma.$queryRaw<{ column_name: string }[]>`
    SELECT column_name
    FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'pengguna'
    ORDER BY ordinal_position
  `
  const rows_pengguna = await prisma.$queryRaw<Array<Record<string, any>>>(
    Prisma.sql`SELECT * FROM public.pengguna`
  )

  // Administrasi
  const columns_administrasi = await prisma.$queryRaw<{ column_name: string }[]>`
    SELECT column_name
    FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'administrasi'
    ORDER BY ordinal_position
  `
  const rows_administrasi = await prisma.$queryRaw<Array<Record<string, any>>>(
    Prisma.sql`SELECT * FROM public.administrasi`
  )

  // Helper to render any table
  const renderTable = (title: string, columns: { column_name: string }[], rows: Array<Record<string, any>>) => (
    <div style={{ marginBottom: '3rem' }}>
      <h2 style={{ color: '#7fff7f', marginBottom: '1rem' }}>{title}</h2>
      {columns.length === 0 || rows.length === 0 ? (
        <p style={{ color: '#999' }}>No data found.</p>
      ) : (
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            backgroundColor: '#1a1a1a',
            borderRadius: '8px',
            overflow: 'hidden',
            boxShadow: '0 2px 8px rgba(0,0,0,0.5)',
          }}
        >
          <thead style={{ backgroundColor: '#111' }}>
            <tr>
              {columns.map((col) => (
                <th
                  key={col.column_name}
                  style={{
                    textAlign: 'left',
                    padding: '12px',
                    color: '#a8ff60',
                    borderBottom: '1px solid #333',
                  }}
                >
                  {col.column_name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index} style={{ borderBottom: '1px solid #333' }}>
                {columns.map((col) => (
                  <td
                    key={col.column_name}
                    style={{ padding: '12px', color: '#e0e0e0' }}
                  >
                    {row[col.column_name]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )

  return (
    <main
      style={{
        minHeight: '100vh',
        backgroundColor: '#0d0d0d',
        color: '#e0e0e0',
        fontFamily: 'Inter, sans-serif',
        padding: '2rem',
      }}
    >
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        <h1 style={{ color: '#a8ff60', marginBottom: '2rem' }}>Hello Health</h1>

        {renderTable('Pengguna', columns_pengguna, rows_pengguna)}
        {renderTable('Administrasi', columns_administrasi, rows_administrasi)}
      </div>
    </main>
  )
}
