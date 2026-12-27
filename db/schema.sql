-- Base de données Zidane Shop (Neon / PostgreSQL)
-- À exécuter une seule fois : Neon > SQL Editor > coller ce fichier > Run.

create table if not exists products (
  id              integer generated always as identity primary key,
  name            text        not null check (char_length(name) between 2 and 80),
  category        text        not null check (char_length(category) between 1 and 40),
  description     text        not null default '' check (char_length(description) <= 600),
  price_retail    integer     not null check (price_retail > 0),
  price_wholesale integer              check (price_wholesale > 0),
  wholesale_min   integer              check (wholesale_min >= 1),
  sizes           jsonb       not null default '[]'::jsonb,   -- ex. [40, 41, 42]
  colors          jsonb       not null default '[]'::jsonb,   -- ex. ["Noir", "Blanc"]
  images          jsonb       not null default '[]'::jsonb,   -- ex. [{"url": "...", "fileId": "..."}]
  created_at      timestamptz not null default now()
);

create index if not exists products_created_at_idx on products (created_at desc);
