
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { checkAdmin } from "@/lib/admin";

export default function AdminPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function verify() {
      const result = await checkAdmin();

      if (!result.isAdmin) {
        router.replace("/");
        return;
      }

      setEmail(result.user?.email || "");
      setAuthorized(true);
      setChecking(false);
    }

    verify();
  }, [router]);

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/");
  }

  if (checking) {
    return <main className="container section">Yönetici kontrol ediliyor...</main>;
  }

  if (!authorized) return null;

  return (
    <main className="container section">
      <div className="section-heading">
        <div>
          <h1>Yönetici Paneli</h1>
          <p>KİTAP DÜNYASI yönetim merkezi</p>
        </div>
      </div>

      <div className="card" style={{ padding: 24 }}>
        <h2>Hoş geldin, Yönetici</h2>
        <p>{email}</p>
        <p style={{ color: "#99938a", marginTop: 15 }}>
          Yönetici hesabın aktif. Bu panelin kitap ve kullanıcı yönetimi
          araçları sonraki entegrasyon adımında eklenecek.
        </p>

        {message && <p>{message}</p>}

        <button className="btn" onClick={signOut}>
          Güvenli çıkış
        </button>
      </div>
    </main>
  );
}
