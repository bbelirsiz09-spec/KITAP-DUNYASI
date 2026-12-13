
import { createClient } from "./supabase";

export async function saveReadingProgress(
  bookId: number,
  bookTitle: string,
  position: number
) {
  const supabase = createClient();

  const { data } = await supabase.auth.getUser();

  if (!data.user) return;

  const { error } = await supabase
    .from("reading_progress")
    .upsert(
      {
        user_id: data.user.id,
        book_id: bookId,
        book_title: bookTitle,
        position,
        updated_at: new Date().toISOString()
      },
      { onConflict: "user_id,book_id" }
    );

  if (error) throw error;
}

export async function getReadingProgress(bookId: number) {
  const supabase = createClient();

  const { data } = await supabase.auth.getUser();

  if (!data.user) return 0;

  const { data: progress, error } = await supabase
    .from("reading_progress")
    .select("position")
    .eq("user_id", data.user.id)
    .eq("book_id", bookId)
    .maybeSingle();

  if (error) throw error;

  return progress?.position || 0;
}

export async function getAllReadingProgress() {
  const supabase = createClient();

  const { data } = await supabase.auth.getUser();

  if (!data.user) return [];

  const { data: progress, error } = await supabase
    .from("reading_progress")
    .select("*")
    .eq("user_id", data.user.id)
    .order("updated_at", { ascending: false });

  if (error) throw error;

  return progress || [];
}
