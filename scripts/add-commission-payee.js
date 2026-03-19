/**
 * Script one-shot : ajoute la colonne commission_payee à la table public.partenaires.
 * À lancer avec : npm run db:add-commission-payee
 *
 * Prérequis : dans .env, définir l’URL de connexion directe PostgreSQL Supabase :
 *   DATABASE_URL=postgresql://postgres.[ref]:[MOT_DE_PASSE]@aws-0-[region].pooler.supabase.com:6543/postgres
 * Ou : SUPABASE_DB_URL=...
 * (Dashboard Supabase → Project Settings → Database → Connection string → Direct / Session)
 */
import "dotenv/config";
import pg from "pg";

const { Client } = pg;

const connectionString =
  process.env.DATABASE_URL || process.env.SUPABASE_DB_URL;

if (!connectionString) {
  console.error(
    "Manque DATABASE_URL ou SUPABASE_DB_URL dans .env. Utilise l’URL de connexion directe PostgreSQL (Project Settings → Database)."
  );
  process.exit(1);
}

const client = new Client({ connectionString });

async function main() {
  await client.connect();
  await client.query(`
    ALTER TABLE public.partenaires
    ADD COLUMN IF NOT EXISTS commission_payee NUMERIC(10,2) NOT NULL DEFAULT 0;
  `);
  console.log("Colonne commission_payee ajoutée (ou déjà présente).");
  await client.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
