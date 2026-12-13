
import { createClient } from "./supabase";

export async function getBookmarks(bookId?: number) {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();

  if (!auth.user) return [];

  let query = supabase
    .from("user_bookmarks")
    .select("*")
    .eq("user_id", auth.user.id)
    .order("created_at", { ascending: false });

  if (bookId !== undefined) {
    query = query.eq("book_id", bookId);
  }

  const { data, error } = await query;
  if (error) throw error;

  return data || [];
}

export async function addBookmark(
  bookId: number,
  bookTitle: string,
  position: number,
  note = ""
) {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();

  if (!auth.user) {
    throw new Error("Yer imi eklemek için giriş yapmalısın.");
  }

  const { error } = await supabase
    .from("user_bookmarks")
    .insert({
      user_id: auth.user.id,
      book_id: bookId,
      book_title: bookTitle,
      position,
      note
    });

  if (error) throw error;
}

export async function deleteBookmark(id: string) {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();

  if (!auth.user) {
    throw new Error("Bu işlem için giriş yapmalısın.");
  }

  const { error } = await supabase
    .from("user_bookmarks")
    .delete()
    .eq("id", id)
    .eq("user_id", auth.user.id);

  if (error) throw error;
}
