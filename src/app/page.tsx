
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Search, BookOpen, Heart, Library, Menu,
  X, Bookmark, Moon, Sun, Languages,
  LoaderCircle, Sparkles
} from "lucide-react";

import AccountButton from "./components/AccountButton";

type Book = {
  id: number;
  title: string;
  authors?: { name: string }[];
  subjects?: string[];
  languages?: string[];
  formats?: Record<string, string>;
  download_count?: number;
};

const CATEGORIES = [
  { name: "Roman", icon: "📖", topic: "fiction" },
  { name: "Aşk", icon: "❤️", topic: "love" },
  { name: "Korku", icon: "👻", topic: "horror" },
  { name: "Polisiye", icon: "🔎", topic: "mystery" },
  { name: "Fantastik", icon: "🐉", topic: "fantasy" },
  { name: "Şiir", icon: "🖋️", topic: "poetry" },
  { name: "Tarih", icon: "🏛️", topic: "history" },
  { name: "Bilim Kurgu", icon: "🚀", topic: "science fiction" },
  { name: "Macera", icon: "🧭", topic: "adventure" },
  { name: "Felsefe", icon: "🧠", topic: "philosophy" },
];

const API = "https://gutendex.com/books/";

function authorName(book: Book) {
  return book.authors?.map(a => a.name).join(", ") || "Bilinmeyen yazar";
}

function getTextUrl(book: Book) {
  const formats = book.formats || {};
  return formats["text/plain; charset=utf-8"] ||
    formats["text/plain"] ||
    formats["text/html; charset=utf-8"] ||
    formats["text/html"] ||
    "";
}

function coverUrl(book: Book) {
  return book.formats?.["image/jpeg"] || "";
}

export default function Home() {
  const [books, setBooks] = useState<Book[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [favorites, setFavorites] = useState<number[]>([]);
  const [saved, setSaved] = useState<number[]>([]);
  const [reading, setReading] = useState<Book | null>(null);
  const [content, setContent] = useState("");
  const [readerLoading, setReaderLoading] = useState(false);
  const [readerError, setReaderError] = useState("");
  const [fontSize, setFontSize] = useState(21);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [language, setLanguage] = useState("en");
  const [translationLanguage, setTranslationLanguage] = useState("tr");
  const [translated, setTranslated] = useState("");
  const [translating, setTranslating] = useState(false);
  const [dark, setDark] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [sort, setSort] = useState("popular");

  useEffect(() => {
    try {
      setFavorites(JSON.parse(localStorage.getItem("kd_favorites") || "[]"));
      setSaved(JSON.parse(localStorage.getItem("kd_saved") || "[]"));
      setDark(localStorage.getItem("kd_dark") !== "false");
    } catch {}
  }, []);

  useEffect(() => {
    localStorage.setItem("kd_favorites", JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem("kd_saved", JSON.stringify(saved));
  }, [saved]);

  useEffect(() => {
    localStorage.setItem("kd_dark", String(dark));
    document.body.style.background = dark ? "#090909" : "#f5f1e9";
    document.body.style.color = dark ? "#f5f1e9" : "#17130d";
  }, [dark]);

  useEffect(() => {
    loadBooks();
  }, []);

  async function loadBooks(search = "", topic = "") {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        page: "1",
        languages: language,
        ...(search ? { search } : {}),
        ...(topic ? { topic } : {})
      });

      const response = await fetch(API + "?" + params.toString());

      if (!response.ok) {
        throw new Error("Kitap kataloğuna ulaşılamadı.");
      }

      const data = await response.json();

      setBooks(
        (data.results || []).filter((book: Book) => getTextUrl(book))
      );
    } catch {
      setError(
        "Kitaplar yüklenemedi. İnternet bağlantını kontrol edip tekrar dene."
      );
      setBooks([]);
    } finally {
      setLoading(false);
    }
  }

  function searchBooks() {
    loadBooks(query, category);
  }

  function toggleFavorite(id: number) {
    setFavorites(old =>
      old.includes(id)
        ? old.filter(x => x !== id)
        : [...old, id]
    );
  }

  function toggleSaved(id: number) {
    setSaved(old =>
      old.includes(id)
        ? old.filter(x => x !== id)
        : [...old, id]
    );
  }

  async function openBook(book: Book) {
    setReading(book);
    setContent("");
    setTranslated("");
    setReaderError("");
    setReaderLoading(true);

    try {
      const url = getTextUrl(book);

      if (!url) {
        throw new Error("Bu kitap için tam metin bağlantısı bulunamadı.");
      }

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Kitap metni alınamadı.");
      }

      const text = await response.text();

      const clean = text
        .replace(/<script[\s\S]*?<\/script>/gi, "")
        .replace(/<style[\s\S]*?<\/style>/gi, "")
        .replace(/<[^>]*>/g, " ")
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/&quot;/g, '"')
        .replace(/\s{3,}/g, "\n\n");

      setContent(clean);
    } catch (e) {
      setReaderError(
        e instanceof Error ? e.message : "Kitap açılamadı."
      );
    } finally {
      setReaderLoading(false);
    }
  }

  async function translateText() {
    if (!content) return;

    setTranslating(true);
    setTranslated("");

    try {
      const chunk = content.slice(0, 450);

      const url =
        "https://api.mymemory.translated.net/get?q=" +
        encodeURIComponent(chunk) +
        "&langpair=en|" +
        translationLanguage;

      const response = await fetch(url);
      const data = await response.json();

      setTranslated(
        data.responseData?.translatedText || "Çeviri bulunamadı."
      );
    } catch {
      setTranslated("Çeviri servisine şu anda ulaşılamıyor.");
    } finally {
      setTranslating(false);
    }
  }

  const visibleBooks = useMemo(() => {
    let list = [...books];

    if (activeTab === "favorites") {
      list = list.filter(b => favorites.includes(b.id));
    }

    if (activeTab === "saved") {
      list = list.filter(b => saved.includes(b.id));
    }

    if (sort === "popular") {
      list.sort(
        (a, b) => (b.download_count || 0) - (a.download_count || 0)
      );
    }

    if (sort === "title") {
      list.sort((a, b) => a.title.localeCompare(b.title));
    }

    return list;
  }, [books, activeTab, favorites, saved, sort]);

  const title =
    activeTab === "favorites"
      ? "Favorilerim"
      : activeTab === "saved"
        ? "Kitaplığım"
        : "Keşfedilecek Kitaplar";

  return (
    <main>
      <header className="site-header">
        <div className="container header-inner">
          <a href="#" className="logo">
            KİTAP <span>DÜNYASI</span>
          </a>

          <nav className="nav">
            <a href="#books">Kitaplar</a>
            <a href="#categories">Kategoriler</a>
            <a href="#library">Kitaplığım</a>
          </nav>

          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <AccountButton />

            <button
              className="btn"
              onClick={() => setDark(!dark)}
              aria-label="Tema"
            >
              {dark ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            <button
              className="btn"
              onClick={() => setMobileMenu(!mobileMenu)}
              aria-label="Menü"
            >
              {mobileMenu ? <X size={17} /> : <Menu size={17} />}
            </button>
          </div>
        </div>

        {mobileMenu && (
          <div
            className="container"
            style={{ padding: 15, display: "grid", gap: 15 }}
          >
            <a href="#books" onClick={() => setMobileMenu(false)}>
              Kitaplar
            </a>
            <a href="#categories" onClick={() => setMobileMenu(false)}>
              Kategoriler
            </a>
            <a href="#library" onClick={() => setMobileMenu(false)}>
              Kitaplığım
            </a>
          </div>
        )}
      </header>

      <section className="hero container">
        <div className="eyebrow">
          <Sparkles size={13} style={{ display: "inline" }} /> HER KİTAP YENİ
          BİR DÜNYA
        </div>

        <h1>
          Hayal Et.
          <br />
          Keşfet. Oku.
        </h1>

        <p>
          Binlerce eseri keşfet. Yeni dünyalara yolculuk et.
          Okuma keyfini tek bir yerde yaşa.
        </p>

        <div className="search-box">
          <Search
            size={20}
            style={{ margin: "12px 5px", color: "#d6ad62" }}
          />

          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === "Enter" && searchBooks()}
            placeholder="Kitap veya yazar ara..."
          />

          <button className="btn btn-gold" onClick={searchBooks}>
            Ara
          </button>
        </div>

        <div
          style={{
            marginTop: 17,
            display: "flex",
            justifyContent: "center",
            gap: 10
          }}
        >
          <select
            className="form-control"
            value={language}
            onChange={e => setLanguage(e.target.value)}
          >
            <option value="en">İngilizce kitaplar</option>
            <option value="fr">Fransızca kitaplar</option>
            <option value="de">Almanca kitaplar</option>
            <option value="es">İspanyolca kitaplar</option>
            <option value="it">İtalyanca kitaplar</option>
            <option value="pt">Portekizce kitaplar</option>
          </select>

          <button
            className="btn"
            onClick={() => loadBooks(query, category)}
          >
            Uygula
          </button>
        </div>
      </section>

      <section className="section container" id="categories">
        <div className="section-heading">
          <div>
            <h2>Kategoriler</h2>
            <p>Sevdiğin türü seç, keşfe başla.</p>
          </div>
        </div>

        <div className="category-grid">
          {CATEGORIES.map(cat => (
            <button
              key={cat.name}
              className={
                "category-card " +
                (category === cat.topic ? "active" : "")
              }
              onClick={() => {
                setCategory(cat.topic);
                setActiveTab("all");
                loadBooks(query, cat.topic);
              }}
            >
              <span>{cat.icon}</span>
              <strong>{cat.name}</strong>
            </button>
          ))}
        </div>
      </section>

      <section className="section container" id="books">
        <div className="section-heading">
          <div>
            <h2>{title}</h2>
            <p>Yasal tam metin erişimi bulunan eserler.</p>
          </div>

          <select
            className="form-control"
            value={sort}
            onChange={e => setSort(e.target.value)}
          >
            <option value="popular">Popüler</option>
            <option value="title">İsme göre</option>
          </select>
        </div>

        <div
          style={{
            display: "flex",
            gap: 8,
            flexWrap: "wrap",
            marginBottom: 20
          }}
        >
          <button
            className="btn"
            onClick={() => {
              setActiveTab("all");
              loadBooks(query, category);
            }}
          >
            <BookOpen size={15} /> Tümü
          </button>

          <button
            className="btn"
            onClick={() => setActiveTab("favorites")}
          >
            <Heart size={15} /> Favoriler
          </button>

          <button
            className="btn"
            onClick={() => setActiveTab("saved")}
          >
            <Library size={15} /> Kitaplığım
          </button>
        </div>

        {loading ? (
          <div className="loading">
            <LoaderCircle className="animate-spin" size={26} />
            Kitaplar getiriliyor...
          </div>
        ) : error ? (
          <div className="empty-state">
            {error}
            <br />
            <button
              className="btn"
              style={{ marginTop: 15 }}
              onClick={() => loadBooks(query, category)}
            >
              Tekrar dene
            </button>
          </div>
        ) : (
          <div className="book-grid">
            {visibleBooks.length === 0 ? (
              <div className="empty-state">
                Burada henüz kitap bulunmuyor.
              </div>
            ) : (
              visibleBooks.map(book => (
                <article className="book-card" key={book.id}>
                  <div className="book-cover">
                    {coverUrl(book) ? (
                      <img src={coverUrl(book)} alt={book.title} />
                    ) : (
                      <span>{book.title}</span>
                    )}
                  </div>

                  <div className="book-info">
                    <h3>{book.title}</h3>
                    <p>{authorName(book)}</p>

                    <div className="book-actions">
                      <button
                        className="btn btn-gold"
                        onClick={() => openBook(book)}
                      >
                        <BookOpen size={13} /> Oku
                      </button>

                      <button
                        className="btn"
                        onClick={() => toggleFavorite(book.id)}
                        aria-label="Favoriye ekle"
                      >
                        <Heart
                          size={15}
                          fill={
                            favorites.includes(book.id)
                              ? "#d6ad62"
                              : "none"
                          }
                        />
                      </button>

                      <button
                        className="btn"
                        onClick={() => toggleSaved(book.id)}
                        aria-label="Kitaplığa ekle"
                      >
                        <Bookmark
                          size={15}
                          fill={
                            saved.includes(book.id)
                              ? "#d6ad62"
                              : "none"
                          }
                        />
                      </button>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        )}
      </section>

      <section className="section container" id="library">
        <div className="section-heading">
          <div>
            <h2>Kişisel Kitaplığın</h2>
            <p>Favorilerin ve kaydettiklerin burada.</p>
          </div>
        </div>

        <p
          style={{
            color: "#99938a",
            lineHeight: 1.8,
            fontSize: 13
          }}
        >
          Favori ve kitaplık kayıtların şu anda bu cihazın tarayıcısında
          saklanır. Hesaplar arası bulut senkronizasyonu sonraki adımda
          bağlanacaktır.
        </p>
      </section>

      <footer className="site-footer">
        <div className="container">
          <div className="logo">
            KİTAP <span>DÜNYASI</span>
          </div>
          <p>Her kitap yeni bir dünyadır.</p>
          <p>
            Yalnızca yasal olarak tam metni erişime açık eserler sunulur.
          </p>
        </div>
      </footer>

      {reading && (
        <div className="reader">
          <div className="reader-toolbar">
            <div>
              <strong style={{ color: "#f3d99e" }}>
                {reading.title}
              </strong>
              <p style={{ color: "#99938a", fontSize: 12 }}>
                {authorName(reading)}
              </p>
            </div>

            <div className="reader-settings">
              <button
                className="btn"
                onClick={() =>
                  setFontSize(Math.max(14, fontSize - 2))
                }
              >
                A−
              </button>

              <button
                className="btn"
                onClick={() =>
                  setFontSize(Math.min(38, fontSize + 2))
                }
              >
                A+
              </button>

              <select
                className="form-control"
                value={translationLanguage}
                onChange={e => setTranslationLanguage(e.target.value)}
              >
                <option value="tr">Türkçe</option>
                <option value="de">Almanca</option>
                <option value="fr">Fransızca</option>
                <option value="es">İspanyolca</option>
                <option value="pt">Portekizce</option>
              </select>

              <button
                className="btn"
                onClick={translateText}
                disabled={translating}
              >
                {translating ? (
                  <LoaderCircle size={15} />
                ) : (
                  <Languages size={15} />
                )}
                {translating ? "Çevriliyor..." : "Çevir"}
              </button>

              <button
                className="btn"
                onClick={() => setReading(null)}
                aria-label="Kapat"
              >
                <X />
              </button>
            </div>
          </div>

          {readerLoading ? (
            <div className="loading">Kitap açılıyor...</div>
          ) : readerError ? (
            <div className="empty-state">{readerError}</div>
          ) : (
            <article
              className="reader-content"
              style={{ fontSize }}
            >
              <h1>{reading.title}</h1>

              {translated && (
                <div
                  style={{
                    border: "1px solid #d6ad62",
                    padding: 15,
                    marginBottom: 25
                  }}
                >
                  <strong>Çeviri sonucu</strong>
                  <p>{translated}</p>
                </div>
              )}

              {content}
            </article>
          )}
        </div>
      )}
    </main>
  );
}
