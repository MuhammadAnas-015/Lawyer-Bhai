create schema if not exists extensions;
create extension if not exists vector with schema extensions;

create table public.legal_catalog_sections (
  act_key text not null,
  act_name text not null check (length(btrim(act_name)) > 0),
  jurisdiction text not null check (jurisdiction in (
    'federal', 'islamabad', 'sindh', 'punjab', 'khyber-pakhtunkhwa',
    'balochistan', 'gilgit-baltistan', 'azad-jammu-kashmir'
  )),
  revision text not null,
  language text not null check (language in ('en', 'ur')),
  section_num text not null,
  title text not null,
  body text not null check (length(btrim(body)) > 0),
  category text not null,
  source_url text not null check (source_url ~ '^https://'),
  effective_from date,
  effective_to date,
  verified boolean not null default false,
  embedding extensions.vector(1536),
  search_vector tsvector generated always as (
    pg_catalog.setweight(pg_catalog.to_tsvector('simple', act_name || ' section ' || section_num || ' ' || title), 'A') ||
    pg_catalog.setweight(pg_catalog.to_tsvector('simple', body), 'B')
  ) stored,
  primary key (jurisdiction, act_key, revision, language, section_num),
  check (effective_to is null or (effective_from is not null and effective_to > effective_from)),
  check (not verified or effective_from is not null)
);

alter table public.legal_catalog_sections enable row level security;
revoke all on public.legal_catalog_sections from public, anon, authenticated;
grant select, insert, update on public.legal_catalog_sections to service_role;

create index legal_catalog_search_idx
  on public.legal_catalog_sections using gin (search_vector) where verified;
create index legal_catalog_embedding_idx
  on public.legal_catalog_sections using hnsw (embedding extensions.vector_cosine_ops)
  where verified and embedding is not null;
create index legal_catalog_filters_idx
  on public.legal_catalog_sections (jurisdiction, lower(category), effective_from)
  where verified;

create function public.search_legal_catalog(
  query_text text,
  query_embedding extensions.vector(1536) default null,
  requested_count integer default 5,
  requested_category text default null,
  requested_jurisdiction text default null,
  on_date date default current_date
)
returns table (
  act_name text, act_key text, section_num text, title text, text_en text, category text,
  jurisdiction text, revision text, language text, source_url text, effective_from date, effective_to date
)
language sql stable security invoker set search_path = ''
as $$
  with inputs as (
    select pg_catalog.websearch_to_tsquery('simple', query_text) as terms,
           greatest(1, least(20, coalesce(requested_count, 5))) as result_limit
  ),
  lexical_candidates as (
    select s.jurisdiction, s.act_key, s.revision, s.language, s.section_num,
           pg_catalog.ts_rank_cd(s.search_vector, i.terms) as score
    from public.legal_catalog_sections s cross join inputs i
    where s.verified and s.search_vector @@ i.terms
      and s.effective_from <= on_date and (s.effective_to is null or s.effective_to > on_date)
      and (requested_category is null or lower(s.category) = lower(requested_category))
      and (requested_jurisdiction is null or s.jurisdiction in ('federal', requested_jurisdiction))
    order by score desc, s.jurisdiction, s.act_key, s.revision, s.language, s.section_num
    limit 60
  ),
  lexical as (
    select jurisdiction, act_key, revision, language, section_num,
           row_number() over (order by score desc, jurisdiction, act_key, revision, language, section_num) as rank
    from lexical_candidates
  ),
  semantic_candidates as (
    select s.jurisdiction, s.act_key, s.revision, s.language, s.section_num,
           s.embedding operator(extensions.<=>) query_embedding as distance
    from public.legal_catalog_sections s
    where query_embedding is not null and s.verified and s.embedding is not null
      and s.effective_from <= on_date and (s.effective_to is null or s.effective_to > on_date)
      and (requested_category is null or lower(s.category) = lower(requested_category))
      and (requested_jurisdiction is null or s.jurisdiction in ('federal', requested_jurisdiction))
    order by s.embedding operator(extensions.<=>) query_embedding
    limit 60
  ),
  semantic as (
    select jurisdiction, act_key, revision, language, section_num,
           row_number() over (order by distance, jurisdiction, act_key, revision, language, section_num) as rank
    from semantic_candidates
  )
  select s.act_name, s.act_key, s.section_num, s.title, s.body, s.category,
         s.jurisdiction, s.revision, s.language, s.source_url, s.effective_from, s.effective_to
  from lexical l full outer join semantic v using (jurisdiction, act_key, revision, language, section_num)
  join public.legal_catalog_sections s using (jurisdiction, act_key, revision, language, section_num)
  order by coalesce(1.0 / (60 + l.rank), 0) + coalesce(1.0 / (60 + v.rank), 0) desc,
           s.jurisdiction, s.act_key, s.revision, s.language, s.section_num
  limit (select result_limit from inputs);
$$;

revoke all on function public.search_legal_catalog(text, extensions.vector, integer, text, text, date)
  from public, anon, authenticated;
grant execute on function public.search_legal_catalog(text, extensions.vector, integer, text, text, date)
  to service_role;
