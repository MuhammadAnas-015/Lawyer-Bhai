import { supabase } from "./supabase";

const TABLE = "chat_conversations";
const SUMMARY = "id,title,updated_at,revision";
const FULL = SUMMARY + ",messages";
const PAGE_SIZE = 35;

function checked(result) {
  if (result.error) throw result.error;
  return result.data;
}

export async function listChats(offset = 0) {
  const data = checked(await supabase.from(TABLE).select(SUMMARY)
    .order("updated_at", { ascending: false }).order("id", { ascending: false })
    .range(offset, offset + PAGE_SIZE));
  return { chats: data.slice(0, PAGE_SIZE), more: data.length > PAGE_SIZE, next: offset + PAGE_SIZE };
}

export async function readChat(id) {
  return checked(await supabase.from(TABLE).select(FULL).eq("id", id).maybeSingle());
}

export async function createChat(title, messages) {
  return checked(await supabase.from(TABLE).insert({ title, messages }).select(FULL).single());
}

export async function updateChat(chat, changes) {
  return checked(await supabase.from(TABLE).update(changes)
    .eq("id", chat.id).eq("revision", chat.revision).select(FULL).maybeSingle());
}

export async function deleteChat(chat) {
  const data = checked(await supabase.from(TABLE).delete()
    .eq("id", chat.id).eq("revision", chat.revision).select("id").maybeSingle());
  return Boolean(data);
}
