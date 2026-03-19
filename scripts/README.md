# Scripts

## Ajouter la colonne `commission_payee` (partenaires)

Commande :

```bash
npm run db:add-commission-payee
```

**Prérequis :** dans ton `.env` à la racine du projet, ajoute l’URL de connexion **directe** PostgreSQL Supabase :

- Va sur le dashboard Supabase → **Project Settings** → **Database**.
- Section **Connection string** : choisis **URI** (ou **Direct** / **Session**).
- Copie l’URL (elle ressemble à  
  `postgresql://postgres.[ref]:[MOT_DE_PASSE]@aws-0-[region].pooler.supabase.com:6543/postgres`).
- Dans `.env` ajoute (en remplaçant par ton mot de passe) :

  ```
  DATABASE_URL=postgresql://postgres.ifyjihsgkcjxvrzvaiop:[MOT_DE_PASSE]@aws-0-eu-central-1.pooler.supabase.com:6543/postgres
  ```

Tu peux aussi utiliser la variable `SUPABASE_DB_URL` si tu préfères.

Ensuite exécute `npm run db:add-commission-payee`. Une fois la colonne créée, le bouton « Marquer comme payé » fonctionnera.
