
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase";
import { X, Mail, Lock, User, LogIn, UserPlus } from "lucide-react";

type Props = {
  onClose: () => void;
};

export default function AuthPanel({ onClose }: Props) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    setBusy(true);

    try {
      const supabase = createClient();

      if (mode === "register") {
        if (password.length < 8) {
          setMessage("Şifre en az 8 karakter olmalı.");
          return;
        }

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { display_name: name }
          }
        });

        if (error) throw error;

        setMessage(
          data.session
            ? "Hesabın oluşturuldu. Giriş yapıldı."
            : "Kayıt başarılı. E-posta adresine gelen doğrulama bağlantısını kontrol et."
        );
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (error) throw error;

        setMessage("Giriş başarılı. Sayfa yenileniyor...");
        window.location.reload();
      }
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "İşlem başarısız oldu."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        background: "rgba(0,0,0,.85)",
        display: "grid",
        placeItems: "center",
        padding: 18
      }}
    >
      <section
        style={{
          width: "100%",
          maxWidth: 430,
          padding: 28,
          border: "1px solid rgba(214,173,98,.35)",
          borderRadius: 18,
          background: "#111",
          color: "#f5f1e9"
        }}
      >
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 25
        }}>
          <div>
            <h2 style={{
              color: "#f3d99e",
              fontFamily: "Georgia, serif",
              fontSize: 27
            }}>
              {mode === "login" ? "Hoş Geldin" : "Aramıza Katıl"}
            </h2>
            <p style={{ color: "#999", fontSize: 12, marginTop: 6 }}>
              KİTAP DÜNYASI hesabın
            </p>
          </div>
          <button className="btn" onClick={onClose} aria-label="Kapat">
            <X size={19}/>
          </button>
        </div>

        <form onSubmit={submit} style={{ display: "grid", gap: 13 }}>
          {mode === "register" && (
            <label style={{ display: "grid", gap: 7 }}>
              <span style={{ color: "#d6ad62", fontSize: 12 }}>Adın</span>
              <div className="search-box" style={{ margin: 0 }}>
                <User size={17}/>
                <input
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Adın veya kullanıcı adın"
                />
              </div>
            </label>
          )}

          <label style={{ display: "grid", gap: 7 }}>
            <span style={{ color: "#d6ad62", fontSize: 12 }}>E-posta</span>
            <div className="search-box" style={{ margin: 0 }}>
              <Mail size={17}/>
              <input
                required
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="ornek@mail.com"
                autoComplete="email"
              />
            </div>
          </label>

          <label style={{ display: "grid", gap: 7 }}>
            <span style={{ color: "#d6ad62", fontSize: 12 }}>Şifre</span>
            <div className="search-box" style={{ margin: 0 }}>
              <Lock size={17}/>
              <input
                required
                type="password"
                minLength={8}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="En az 8 karakter"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
              />
            </div>
          </label>

          <button
            className="btn btn-gold"
            type="submit"
            disabled={busy}
            style={{ width: "100%", marginTop: 8 }}
          >
            {busy ? "İşleniyor..." : mode === "login"
              ? <><LogIn size={17}/> Giriş Yap</>
              : <><UserPlus size={17}/> Hesap Oluştur</>}
          </button>
        </form>

        {message && (
          <p role="status" style={{
            color: "#f3d99e",
            fontSize: 12,
            lineHeight: 1.6,
            marginTop: 16
          }}>
            {message}
          </p>
        )}

        <button
          className="btn"
          style={{ width: "100%", marginTop: 15 }}
          onClick={() => {
            setMode(mode === "login" ? "register" : "login");
            setMessage("");
          }}
        >
          {mode === "login"
            ? "Hesabın yok mu? Kayıt ol"
            : "Zaten hesabın var mı? Giriş yap"}
        </button>
      </section>
    </div>
  );
}
