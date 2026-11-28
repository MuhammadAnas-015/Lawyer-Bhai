create table public.chat_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 100),
  messages jsonb not null default '[]'::jsonb check (jsonb_typeof(messages) = 'array'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  revision integer not null default 0
);

create index chat_conversations_user_history_idx
  on public.chat_conversations (user_id, updated_at desc, id desc);

alter table public.chat_conversations enable row level security;
revoke all on public.chat_conversations from public, anon, authenticated;
grant select, delete on public.chat_conversations to authenticated;
grant insert (title, messages), update (title, messages) on public.chat_conversations to authenticated;

create policy chat_conversations_read_own on public.chat_conversations
  for select to authenticated using ((select auth.uid()) = user_id);
create policy chat_conversations_insert_own on public.chat_conversations
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy chat_conversations_update_own on public.chat_conversations
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy chat_conversations_delete_own on public.chat_conversations
  for delete to authenticated using ((select auth.uid()) = user_id);

create function public.update_chat_conversation_revision()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  new.updated_at := pg_catalog.clock_timestamp();
  new.revision := old.revision + 1;
  return new;
end;
$$;

revoke all on function public.update_chat_conversation_revision() from public, anon, authenticated;

create trigger chat_conversations_revision before update on public.chat_conversations
  for each row execute function public.update_chat_conversation_revision();
