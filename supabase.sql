-- À coller UNE SEULE FOIS dans Supabase : menu "SQL Editor" > "New query" > coller > "Run".
-- Crée la table qui stocke les rendez-vous, horaires, prestations et avis.

create table if not exists kv (
  key text primary key,
  value jsonb not null
);

-- Sécurité : personne ne peut lire la table depuis internet.
-- Seul ton site (avec la clé secrète "service_role") y a accès.
alter table kv enable row level security;
