const { Client } = require('pg');

const client = new Client({
  user: 'bokep',
  host: 'localhost',
  database: 'database_bokep',
  password: 'terimakasihestehnya',
  port: 5432,
});

async function main() {
  try {
    await client.connect();
    console.log("✅ Connected to Postgres!");
    const res = await client.query('SELECT NOW()');
    console.log("Server time:", res.rows[0]);
  } catch (err) {
    console.error("❌ Connection failed:", err);
  } finally {
    await client.end();
  }
}

main();
