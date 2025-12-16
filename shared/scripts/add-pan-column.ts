import pg from "pg";
import "dotenv/config";
const { Pool } = pg;

async function main() {
    if (!process.env.DATABASE_URL) {
        console.error("DATABASE_URL is not set");
        process.exit(1);
    }

    const pool = new Pool({
        connectionString: process.env.DATABASE_URL,
    });

    try {
        console.log("Adding 'pan' column to 'users' table...");
        await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS pan TEXT;");
        console.log("Successfully added 'pan' column.");
    } catch (error) {
        console.error("Error adding column:", error);
    } finally {
        await pool.end();
    }
}

main();
