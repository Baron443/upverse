-- UPVERSE editorial categories: Manga / Anime, Music, Sport and Computing.
-- Safe to run independently; does not modify existing content or publication status.

insert into public.categories (slug, name, description)
values
  ('manga', 'Manga / Anime', 'Univers du manga et de l’animation japonaise : œuvres, épisodes, personnages, studios, analyses, théories et actualités.'),
  ('musique', 'Musique', 'Artistes, genres musicaux, albums, morceaux, culture musicale et actualités.'),
  ('sport', 'Sport', 'Disciplines, athlètes, compétitions, entraînement, santé et culture sportive.'),
  ('informatique', 'Informatique', 'Programmation, réseaux, systèmes, cybersécurité, intelligence artificielle et culture numérique.')
on conflict (slug) do update
set name = excluded.name,
    description = excluded.description;

-- Add the Tabou editorial category.
insert into public.categories (slug, name, description)
values ('tabou', 'Tabou', 'Espace de discussion responsable sur les sujets sensibles et tabous : société, santé, relations, culture, croyances et enjeux contemporains.')
on conflict (slug) do update
set name = excluded.name,
    description = excluded.description;
