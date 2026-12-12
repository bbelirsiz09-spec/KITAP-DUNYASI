
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";
import AuthPanel from "./AuthPanel";
import { UserRound, LogOut } from "lucide-react";
import type { User } from "@supabase/supabase-js";

export default function AccountButton() {
  const [user, setUser] = useState<User | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  async function logout() {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert("Çıkış yapılamadı: " + error.message);
      return;
    }

    setUser(null);
  }

  if (loading) {
    return <button className="btn" disabled>...</button>;
  }

  return (
    <>
      {user ? (
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ color: "#d6ad62", fontSize: 12 }}>
            {user.user_metadata?.display_name || user.email}
          </span>
          <button className="btn" onClick={logout} aria-label="Çıkış yap">
            <LogOut size={16}/>
          </button>
        </div>
      ) : (
        <button className="btn btn-gold" onClick={() => setOpen(true)}>
          <UserRound size={16}/> Giriş
        </button>
      )}

      {open && <AuthPanel onClose={() => setOpen(false)}/>}
    </>
  );
}
