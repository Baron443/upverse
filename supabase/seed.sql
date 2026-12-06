-- UPVERSE seed data: the seven laws of Snipling Mentality.
-- Run only after the initial schema migration.
-- Records start as DRAFT so the owner/editor can review them before publishing.

with cat as (
  insert into public.categories (slug, name, description)
  values ('snipling-mentality', 'Snipling Mentality', 'Doctrine en évolution : précision, polyvalence et maîtrise de l’action.')
  on conflict (slug) do update set name = excluded.name, description = excluded.description
  returning id
),
law_data(slug, title, summary, body) as (
  values
  ('loi-de-la-precision', 'Loi de la précision', 'Ne confonds jamais activité et progression. Chaque action doit avoir une raison d’être.',
   'Avant de commencer, définis le résultat recherché. Identifie l’action qui contribue réellement à ce résultat, puis élimine autant que possible les tâches qui dispersent ton attention. La précision commence par une intention claire et se vérifie par des résultats observables.'),
  ('loi-de-la-polyvalence', 'Loi de la polyvalence', 'Ne deviens pas prisonnier d’un seul objectif. La vie comporte plusieurs domaines qui méritent ton attention.',
   'Cultive plusieurs compétences et prends soin des différents domaines de ton existence : connaissance, santé, relations, créativité et travail. La polyvalence élargit tes possibilités ; elle demande toutefois une organisation pour ne pas se transformer en dispersion.'),
  ('loi-de-l-adaptation', 'Loi de l’adaptation', 'Sache changer de mode lorsque les circonstances l’exigent.',
   'Une stratégie efficace dans un contexte peut devenir inadaptée dans un autre. Observe les changements, accepte les retours, révise ton plan et choisis une réponse proportionnée à la situation. Adapter la méthode ne signifie pas abandonner le cap.'),
  ('loi-de-la-gestion-energetique', 'Loi de la gestion énergétique', 'Ton énergie est une ressource limitée. Apprends à la répartir intelligemment.',
   'Le temps disponible ne suffit pas : il faut aussi tenir compte de l’attention, de l’effort mental et de la récupération. Réserve tes périodes de meilleure énergie aux tâches importantes, prévois des pauses et évite de confondre épuisement et engagement.'),
  ('loi-de-la-discipline', 'Loi de la discipline', 'Ne dépends pas uniquement de ta motivation pour avancer.',
   'La motivation fluctue. Construis plutôt des habitudes simples, des horaires réalistes et un environnement qui facilite l’action. La discipline consiste à revenir régulièrement à ce qui compte, même lorsque l’envie du moment diminue.'),
  ('loi-de-la-maitrise', 'Loi de la maîtrise', 'La polyvalence ne doit jamais devenir de la dispersion, et la concentration ne doit jamais devenir de l’obsession.',
   'Apprends à approfondir sans t’enfermer dans un seul domaine. Fixe des limites, hiérarchise tes priorités et accepte qu’une progression équilibrée exige parfois de ralentir un objectif pour en préserver un autre.'),
  ('loi-de-l-equilibre', 'Loi de l’équilibre', 'Sache quand accélérer, quand ralentir, quand approfondir et quand diversifier tes efforts.',
   'L’efficacité durable repose sur le discernement. Certaines périodes demandent une concentration intense ; d’autres exigent récupération, exploration ou réévaluation. L’équilibre n’est pas l’immobilité : c’est l’ajustement intelligent de tes efforts dans le temps.')
),
upsert_content as (
  insert into public.contents (category_id, slug, content_type, status)
  select cat.id, law_data.slug, 'snipling_law', 'draft'
  from cat cross join law_data
  on conflict (slug) do update set category_id = excluded.category_id, content_type = excluded.content_type
  returning id, slug
)
insert into public.content_translations (content_id, language_code, title, summary, body, status)
select c.id, 'fr', l.title, l.summary,
       jsonb_build_array(jsonb_build_object('type','paragraph','text',l.body)),
       'draft'
from upsert_content c
join law_data l on l.slug = c.slug
on conflict (content_id, language_code) do update
set title = excluded.title,
    summary = excluded.summary,
    body = excluded.body;


-- Main editorial categories.
insert into public.categories (slug, name, description)
values
  ('manga', 'Manga / Anime', 'Univers du manga et de l’animation japonaise : œuvres, épisodes, personnages, studios, analyses, théories et actualités.'),
  ('musique', 'Musique', 'Artistes, genres musicaux, albums, morceaux, culture musicale et actualités.'),
  ('sport', 'Sport', 'Disciplines, athlètes, compétitions, entraînement, santé et culture sportive.'),
  ('informatique', 'Informatique', 'Programmation, réseaux, systèmes, cybersécurité, intelligence artificielle et culture numérique.')
on conflict (slug) do update
set name = excluded.name,
    description = excluded.description;
