/**
 * Script one-shot : crée (ou met à jour) un utilisateur admin Acredi.
 * À lancer avec : npm run db:create-acredi-admin-user
 *
 * Prérequis dans .env :
 * - SUPABASE_URL=https://<project-ref>.supabase.co
 * - SUPABASE_SERVICE_ROLE_KEY=<service_role_key>
 */
import "dotenv/config";
import { createClient } from "@supabase/supabase-js";

const USER_EMAIL = "infos@acredi.com";
const USER_PASSWORD = "test@2025";
const USER_FULL_NAME = "Acredi Group";
const USER_ROLE = "admin";

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY_NEW;

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    "Variables manquantes. Ajoute SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY dans .env."
  );
  process.exit(1);
}

const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

async function findUserIdByEmail(email) {
  let page = 1;
  const perPage = 200;

  while (true) {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({
      page,
      perPage,
    });

    if (error) {
      throw error;
    }

    const users = data?.users || [];
    const matched = users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
    if (matched) return matched.id;

    if (users.length < perPage) return null;
    page += 1;
  }
}

async function ensureProfile(userId, fullName) {
  const { error } = await supabaseAdmin.from("profiles").upsert(
    {
      user_id: userId,
      full_name: fullName,
    },
    { onConflict: "user_id" }
  );

  if (error) throw error;
}

async function ensureAdminRole(userId) {
  const { error } = await supabaseAdmin.from("user_roles").upsert(
    {
      user_id: userId,
      role: USER_ROLE,
    },
    { onConflict: "user_id" }
  );

  if (error) throw error;
}

async function main() {
  let userId = null;

  const { data: created, error: createError } = await supabaseAdmin.auth.admin.createUser({
    email: USER_EMAIL,
    password: USER_PASSWORD,
    email_confirm: true,
    user_metadata: {
      full_name: USER_FULL_NAME,
    },
  });

  if (createError) {
    const alreadyExists =
      createError.message?.toLowerCase().includes("already") ||
      createError.message?.toLowerCase().includes("exists") ||
      createError.message?.toLowerCase().includes("registered");

    if (!alreadyExists) {
      throw createError;
    }

    userId = await findUserIdByEmail(USER_EMAIL);
    if (!userId) {
      throw new Error(
        "L'utilisateur existe déjà mais son id n'a pas pu être retrouvé via l'API admin."
      );
    }

    console.log("Utilisateur déjà existant, mise à jour du profil et du rôle...");
  } else {
    userId = created.user.id;
    console.log("Utilisateur créé:", USER_EMAIL);
  }

  await ensureProfile(userId, USER_FULL_NAME);
  await ensureAdminRole(userId);

  console.log("Profil synchronisé.");
  console.log("Rôle admin attribué.");
  console.log("Terminé.");
}

main().catch((err) => {
  console.error("Erreur:", err?.message || err);
  process.exit(1);
});
