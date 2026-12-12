
const API = "https://gutendex.com/books/";
const OPEN_LIBRARY = "https://openlibrary.org";
const $ = (id) => document.getElementById(id);

let books = [];
let page = 1;
let currentQuery = "";
let currentLanguage = "";
let currentCategory = "";
let currentBook = null;
let currentText = "";
let fontSize = 19;
let currentPage = 0;
let translated = false;

const STORAGE = {
  saved: "kitap_dunyasi_saved",
  progress: "kitap_dunyasi_progress",
  theme: "kitap_dunyasi_theme",
  language: "kitap_dunyasi_language"
};

function getStorage(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function setStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function getAuthors(book) {
  return book.authors?.map(a => a.name).join(", ") || "Bilinmeyen yazar";
}

function getBookLanguage(book) {
  return book.languages?.[0] || "bilinmiyor";
}

function getFullText(book) {
  const formats = book.formats || {};

  return formats["text/plain; charset=utf-8"] ||
    formats["text/plain"] ||
    formats["text/html"] ||
    null;
}

function isAllowedBook(book) {
  return Boolean(getFullText(book));
}

function getCover(book) {
  return book.formats?.["image/jpeg"] ||
    `https://placehold.co/300x440/171717/d5ad62?text=${encodeURIComponent(book.title || "Kitap")}`;
}

function getSaved() {
  return getStorage(STORAGE.saved, []);
}

function getProgress() {
  return getStorage(STORAGE.progress, {});
}

async function fetchBooks(reset = true) {
  const grid = $("bookGrid");

  if (reset) {
    page = 1;
    books = [];
    grid.innerHTML = '<div class="loading">📚 Kitaplar aranıyor...</div>';
  }

  const params = new URLSearchParams({
    page: page,
    languages: currentLanguage || "en",
    search: currentQuery
  });

  if (currentCategory) {
    const categoryWords = {
      fiction: "fiction",
      poetry: "poetry",
      horror: "horror",
      romance: "romance",
      mystery: "detective",
      fantasy: "fantasy",
      history: "history",
      science: "science",
      adventure: "adventure",
      biography: "biography",
      psychology: "psychology",
      children: "children"
    };

    params.set("topic", categoryWords[currentCategory] || currentCategory);
  }

  try {
    const response = await fetch(API + "?" + params);

    if (!response.ok) {
      throw new Error("Kitap kaynağına ulaşılamadı.");
    }

    const data = await response.json();

    const validBooks = data.results.filter(isAllowedBook);

    books = reset ? validBooks : [...books, ...validBooks];

    renderBooks();

    $("loadMoreBtn").style.display = data.next ? "block" : "none";

    page++;
  } catch (error) {
    grid.innerHTML =
      '<div class="empty-message">Kitaplar yüklenemedi. İnternet bağlantını kontrol et ve tekrar dene.</div>';
  }
}

function renderBooks() {
  const grid = $("bookGrid");

  if (!books.length) {
    grid.innerHTML =
      '<div class="empty-message">Bu aramada tam metni erişilebilir kitap bulunamadı.</div>';
    return;
  }

  const saved = getSaved();

  grid.innerHTML = books.map(book => {
    const isSaved = saved.some(item => item.id === book.id);

    return `
      <article class="book-card">
        <img
          class="book-cover"
          src="${escapeHTML(getCover(book))}"
          alt="${escapeHTML(book.title)}"
          loading="lazy"
        >

        <button
          class="bookmark-heart"
          data-save="${book.id}"
          aria-label="Kitabı kaydet"
        >${isSaved ? "❤️" : "♡"}</button>

        <div class="book-info">
          <h3>${escapeHTML(book.title)}</h3>
          <p>${escapeHTML(getAuthors(book))}</p>

          <span class="book-language">
            ${escapeHTML(getBookLanguage(book).toUpperCase())}
            · TAM METİN
          </span>

          <div class="book-actions">
            <button class="read-btn" data-read="${book.id}">
              📖 Oku
            </button>

            <button data-save="${book.id}">
              ${isSaved ? "❤️ Kaydedildi" : "♡ Kaydet"}
            </button>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

function toggleSave(id) {
  const saved = getSaved();
  const existing = saved.findIndex(book => book.id === id);

  if (existing >= 0) {
    saved.splice(existing, 1);
  } else {
    const book = books.find(book => book.id === id);

    if (book) {
      saved.push({
        id: book.id,
        title: book.title,
        authors: getAuthors(book),
        cover: getCover(book),
        language: getBookLanguage(book)
      });
    }
  }

  setStorage(STORAGE.saved, saved);

  renderBooks();
  renderSavedBooks();
}

function renderSavedBooks() {
  const saved = getSaved();
  const container = $("savedBooks");

  if (!saved.length) {
    container.innerHTML = "<p>Henüz kaydettiğin kitap yok.</p>";
    return;
  }

  container.innerHTML = `
    <div class="book-grid">
      ${saved.map(book => `
        <article class="book-card">
          <img class="book-cover"
            src="${escapeHTML(book.cover)}"
            alt="${escapeHTML(book.title)}">

          <div class="book-info">
            <h3>${escapeHTML(book.title)}</h3>
            <p>${escapeHTML(book.authors)}</p>
            <button class="read-btn" data-read="${book.id}">
              Kitabı bul ve oku
            </button>
            <button data-save="${book.id}">
              Kitaplıktan çıkar
            </button>
          </div>
        </article>
      `).join("")}
    </div>
  `;
}

async function openBook(id) {
  let book = books.find(book => book.id === id);

  if (!book) {
    try {
      const response = await fetch(API + id);
      book = await response.json();

      if (!isAllowedBook(book)) {
        throw new Error("Tam metin bulunamadı.");
      }

      books.push(book);
    } catch {
      alert("Kitabın tam metni şu anda bulunamadı.");
      return;
    }
  }

  const textURL = getFullText(book);

  if (!textURL) {
    alert("Bu kitapta ücretsiz tam metin bulunmuyor.");
    return;
  }

  $("readerTitle").textContent = book.title;
  $("readerContent").textContent = "Kitap yükleniyor...";
  $("readerModal").classList.add("open");
  $("readerModal").setAttribute("aria-hidden", "false");

  currentBook = book;
  currentPage = 0;
  translated = false;

  try {
    const response = await fetch(textURL);

    if (!response.ok) {
      throw new Error("Kitap yüklenemedi.");
    }

    currentText = await response.text();

    if (textURL.includes(".html")) {
      const documentData = new DOMParser().parseFromString(
        currentText,
        "text/html"
      );

      currentText = documentData.body.innerText;
    }

    currentText = currentText.replace(/\r\n/g, "\n");

    const progress = getProgress();
    const savedPosition = progress[id];

    if (savedPosition) {
      currentPage = savedPosition.position || 0;
    }

    showReaderText();
  } catch {
    $("readerContent").textContent =
      "Kitap yüklenemedi. Kaynak bağlantısı erişime kapalı olabilir.";
  }
}

function showReaderText() {
  const content = $("readerContent");
  const chunkSize = 6000;

  const start = currentPage * chunkSize;
  const end = start + chunkSize;

  content.textContent = currentText.slice(start, end);
  content.style.fontSize = fontSize + "px";

  const totalPages = Math.ceil(currentText.length / chunkSize);
  const percentage = currentText.length
    ? Math.min(100, Math.round(end / currentText.length * 100))
    : 0;

  $("readingProgress").textContent =
    `Bölüm ${currentPage + 1} / ${totalPages} · %${percentage}`;

  const progress = getProgress();

  progress[currentBook.id] = {
    position: currentPage,
    title: currentBook.title,
    cover: getCover(currentBook),
    authors: getAuthors(currentBook),
    percentage
  };

  setStorage(STORAGE.progress, progress);

  $("nextPageBtn").textContent =
    end >= currentText.length ? "Kitap Bitti" : "Devam Et →";

  renderContinue();
}

function renderContinue() {
  const progress = getProgress();
  const items = Object.entries(progress);

  if (!items.length) {
    $("continueReading").innerHTML =
      "<p>Henüz okumaya başladığın bir kitap yok.</p>";
    return;
  }

  $("continueReading").innerHTML = `
    <div class="book-grid">
      ${items.map(([id, book]) => `
        <article class="book-card">
          <img class="book-cover"
            src="${escapeHTML(book.cover)}"
            alt="${escapeHTML(book.title)}">

          <div class="book-info">
            <h3>${escapeHTML(book.title)}</h3>
            <p>Okuma: %${book.percentage}</p>
            <button class="read-btn" data-read="${id}">
              Devam Et
            </button>
          </div>
        </article>
      `).join("")}
    </div>
  `;
}

function closeReader() {
  $("readerModal").classList.remove("open");
  $("readerModal").setAttribute("aria-hidden", "true");
  currentBook = null;
}

async function translateReader() {
  if (!currentText) return;

  const target = $("translateLanguage").value;
  const content = $("readerContent");

  const original = content.textContent;

  content.textContent = "Çeviri hazırlanıyor...";

  try {
    const sourceLanguage = getBookLanguage(currentBook);

    const url = new URL(
      "https://api.mymemory.translated.net/get"
    );

    url.searchParams.set("q", original.slice(0, 450));
    url.searchParams.set(
      "langpair",
      `${sourceLanguage}|${target}`
    );

    const response = await fetch(url);
    const data = await response.json();

    if (!data.responseData?.translatedText) {
      throw new Error("Çeviri bulunamadı.");
    }

    content.textContent = data.responseData.translatedText;
    translated = true;
  } catch {
    content.textContent = original;
    alert("Çeviri şu anda kullanılamıyor. Daha sonra tekrar dene.");
  }
}

function searchBooks() {
  currentQuery = $("searchInput").value.trim();
  currentCategory = "";
  fetchBooks(true);
}

$("searchBtn").addEventListener("click", searchBooks);

$("searchInput").addEventListener("keydown", event => {
  if (event.key === "Enter") searchBooks();
});

$("loadMoreBtn").addEventListener("click", () => {
  fetchBooks(false);
});

$("bookGrid").addEventListener("click", event => {
  const readButton = event.target.closest("[data-read]");
  const saveButton = event.target.closest("[data-save]");

  if (readButton) openBook(Number(readButton.dataset.read));
  if (saveButton) toggleSave(Number(saveButton.dataset.save));
});

$("savedBooks").addEventListener("click", event => {
  const readButton = event.target.closest("[data-read]");
  const saveButton = event.target.closest("[data-save]");

  if (readButton) openBook(Number(readButton.dataset.read));
  if (saveButton) {
    toggleSave(Number(saveButton.dataset.save));
  }
});

$("continueReading").addEventListener("click", event => {
  const button = event.target.closest("[data-read]");
  if (button) openBook(Number(button.dataset.read));
});

$("categoryGrid").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;

  document.querySelectorAll(".category-card").forEach(card => {
    card.classList.remove("active");
  });

  button.classList.add("active");

  currentCategory = button.dataset.category;
  currentQuery = "";
  $("searchInput").value = "";

  fetchBooks(true);
});

document.querySelectorAll(".filter-btn").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach(item => {
      item.classList.remove("active");
    });

    button.classList.add("active");

    currentLanguage =
      button.dataset.filter === "all"
        ? ""
        : button.dataset.filter;

    fetchBooks(true);
  });
});

$("closeReader").addEventListener("click", closeReader);

$("nextPageBtn").addEventListener("click", () => {
  if (!currentText) return;

  const totalPages = Math.ceil(currentText.length / 6000);

  if (currentPage + 1 < totalPages) {
    currentPage++;
    translated = false;
    showReaderText();
    $("readerContent").scrollTop = 0;
  } else {
    alert("Kitabı tamamladın! Tebrikler. 🎉");
  }
});

$("bookmarkBtn").addEventListener("click", () => {
  if (!currentBook) return;

  const progress = getProgress();

  progress[currentBook.id] = {
    ...progress[currentBook.id],
    position: currentPage,
    title: currentBook.title,
    bookmark: true
  };

  setStorage(STORAGE.progress, progress);

  alert("Yer imi kaydedildi! 🔖");
});

$("fontIncrease").addEventListener("click", () => {
  fontSize = Math.min(32, fontSize + 2);
  $("readerContent").style.fontSize = fontSize + "px";
});

$("fontDecrease").addEventListener("click", () => {
  fontSize = Math.max(12, fontSize - 2);
  $("readerContent").style.fontSize = fontSize + "px";
});

$("translateBtn").addEventListener("click", translateReader);

$("themeBtn").addEventListener("click", () => {
  document.body.classList.toggle("light-mode");

  localStorage.setItem(
    STORAGE.theme,
    document.body.classList.contains("light-mode")
      ? "light"
      : "dark"
  );
});

$("languageSelect").addEventListener("change", event => {
  const language = event.target.value;

  localStorage.setItem(STORAGE.language, language);

  alert("Arayüz çevirisi sonraki geliştirme aşamasında tamamlanacak. Kitap çevirisi için okuyucu içindeki dil seçimini kullan.");
});

$("menuBtn").addEventListener("click", () => {
  $("navigation").classList.toggle("open");
});

$("sortSelect").addEventListener("change", event => {
  if (event.target.value === "title") {
    books.sort((a, b) => a.title.localeCompare(b.title));
    renderBooks();
  }
});

const storedTheme = localStorage.getItem(STORAGE.theme);

if (storedTheme === "light") {
  document.body.classList.add("light-mode");
}

renderSavedBooks();
renderContinue();
fetchBooks(true);
