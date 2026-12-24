-- UlimVerse: add Business universe (15 articles) and durable appearance preferences.
alter table public.member_preferences
  add column if not exists liquid_glass_enabled boolean not null default true,
  add column if not exists font_family text not null default 'DM Sans',
  add column if not exists accent_color text not null default '#9b72ff',
  add column if not exists text_color text not null default '#f4f2fb';
insert into public.categories(slug,name,description)
values('business','Business','Entrepreneuriat, stratégie, finances, innovation et création de valeur.')
on conflict(slug) do update set name=excluded.name,description=excluded.description;
with editorial(slug,title,summary) as (values
('business-001-besoin-client','Partir du problème client, pas de son idée','Une entreprise utile commence par un problème réel, fréquent et assez important pour que des personnes cherchent une solution.'),
('business-002-modele-economique','Comprendre son modèle économique','Le modèle économique décrit qui paie, pour quelle valeur, à quel prix et avec quels coûts pour servir ce client.'),
('business-003-etude-marche','Étudier un marché avec peu de moyens','Des entretiens, observations et tests de vente simples peuvent révéler les besoins avant d’investir lourdement.'),
('business-004-proposition-valeur','Construire une proposition de valeur claire','Une proposition de valeur explique à qui l’offre s’adresse, quel résultat elle apporte et pourquoi elle se distingue.'),
('business-005-prix','Fixer un prix qui protège la marge','Le prix doit couvrir les coûts, refléter la valeur perçue et rester cohérent avec le marché et la stratégie.'),
('business-006-tresorerie','La trésorerie : l’oxygène de l’entreprise','Une activité rentable sur le papier peut manquer de liquidités si les encaissements arrivent trop tard ou les charges trop tôt.'),
('business-007-vente','Apprendre à vendre sans manipuler','La vente consiste à comprendre un besoin, expliquer une solution pertinente et aider le client à décider librement.'),
('business-008-marketing','Le marketing ne se limite pas à la publicité','Le marketing englobe l’offre, le prix, la distribution, le positionnement et la communication autour du client.'),
('business-009-marque','Créer une marque mémorable et crédible','Une marque forte associe une promesse distinctive à une expérience cohérente et digne de confiance.'),
('business-010-competition','Analyser la concurrence intelligemment','Observer les alternatives aide à comprendre les attentes, les lacunes du marché et les avantages défendables.'),
('business-011-negociation','Négocier en préparant ses limites','Une négociation efficace clarifie les intérêts, les options, les concessions possibles et le seuil auquel mieux vaut refuser.'),
('business-012-equipe','Recruter et organiser une petite équipe','Les rôles explicites, les compétences complémentaires et des objectifs mesurables évitent les confusions coûteuses.'),
('business-013-croissance','Croître sans casser la qualité','La croissance durable exige des processus répétables, des ressources suffisantes et une mesure attentive de la satisfaction.'),
('business-014-innovation','Tester une innovation avant de la développer','Un prototype ou une offre pilote permet de vérifier les hypothèses et de limiter les coûts d’un mauvais pari.'),
('business-015-entrepreneur-risque','Gérer le risque et apprendre de l’échec','L’entrepreneur identifie les risques majeurs, prépare des scénarios et transforme les résultats en décisions mieux informées.')
), inserted as (
 insert into public.contents(id,category_id,slug,content_type,status,reading_minutes,published_at)
 select gen_random_uuid(),c.id,e.slug,'article','published',4,now()
 from editorial e join public.categories c on c.slug='business'
 where not exists(select 1 from public.contents old where old.slug=e.slug)
 returning id,slug
), all_new as (
 select i.id,e.title,e.summary,e.slug from inserted i join editorial e on e.slug=i.slug
)
insert into public.content_translations(id,content_id,language_code,title,summary,body,status,updated_at)
select gen_random_uuid(),n.id,'fr',n.title,n.summary,
jsonb_build_array(
 jsonb_build_object('type','paragraph','text',n.summary),
 jsonb_build_object('type','paragraph','text','Pour passer de la théorie à une décision, examine les clients visés, les ressources nécessaires, les coûts, les concurrents et les risques. Appuie tes choix sur des observations vérifiables et distingue les hypothèses des faits.'),
 jsonb_build_object('type','paragraph','text','Application : choisis une idée d’entreprise, décris le problème qu’elle résout, interroge des clients potentiels et estime les coûts et revenus d’un test à petite échelle. Décide ensuite de poursuivre, d’ajuster ou d’arrêter à partir des résultats.')
),'published',now() from all_new n;
