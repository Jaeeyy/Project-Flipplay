
const API_URL = "https://kitsu.io/api/edge/anime";
const PAGE_LIMIT = 10;

const searchInput = document.querySelector("#search");
const searchResults = document.querySelector("#searchResults");
const animeGrid = document.querySelector("#animeGrid");
const loadingState = document.querySelector("#loadingState");
const errorState = document.querySelector("#errorState");
const errorMessage = document.querySelector("#errorMessage");
const emptyState = document.querySelector("#emptyState");
const resultCount = document.querySelector("#resultCount");
const retryButton = document.querySelector("#retryButton");
const viewMoreButton = document.querySelector("#viewMoreButton");
const genreButtons = document.querySelectorAll("[data-genre]");
const auraButtons = document.querySelectorAll("[data-aura]");

let animeList = [];
let selectedGenre = "all";
let selectedAura = "all";
let nextOffset = 0;
let hasMoreAnime = true;
let isLoading = false;
let searchTimeout;
let searchRequestId = 0;

// Menyamakan format kategori dari API dengan tombol genre.
function normalizeGenre(genre) {
    const value = String(genre || "")
        .toLowerCase()
        .trim()
        .replace(/[_-]/g, " ")
        .replace(/\s+/g, " ");

    const aliases = {
        "sci fi": "science fiction",
        "sci-fi": "science fiction",
        "romantic comedy": "romance",
        "comedy romance": "romance"
    };

    return aliases[value] || value;
}

// Mengambil data anime dan kategori
function mapAnimeData(result) {
    const included = result.included || [];

    return (result.data || []).map((anime) => {
        const attributes = anime.attributes || {};
        const relations =
            anime.relationships?.categories?.data || [];

        const genres = relations
            .map((relation) =>
                included.find(
                    (item) =>
                        item.type === relation.type &&
                        item.id === relation.id
                )
            )
            .filter(Boolean)
            .map((item) => item.attributes?.title)
            .filter(Boolean);

        const rating = Number(attributes.averageRating);

        return {
            id: anime.id,
            title: attributes.canonicalTitle || "Tanpa judul",
            englishTitle:
                attributes.titles?.en ||
                attributes.titles?.en_jp ||
                "",
            image:
                attributes.posterImage?.large ||
                attributes.posterImage?.medium ||
                attributes.posterImage?.small ||
                "",
            score: Number.isFinite(rating)
                ? (rating / 10).toFixed(1)
                : "N/A",
            episodes: attributes.episodeCount,
            status: attributes.status || "",
            genres,
            year: attributes.startDate?.slice(0, 4) || "Anime",
            url: `https://kitsu.io/anime/${
                attributes.slug || anime.id
            }`
        };
    });
}

// LOAD API.
async function loadAnime(loadMore = false) {
    if (isLoading) return;
    if (loadMore && !hasMoreAnime) return;

    isLoading = true;

    if (viewMoreButton) {
        viewMoreButton.disabled = true;
        viewMoreButton.textContent = "Memuat...";
    }

    if (!loadMore) {
        loadingState?.classList.remove("hidden");
        errorState?.classList.add("hidden");
        emptyState?.classList.add("hidden");
    }

    try {
        const params = new URLSearchParams({
            include: "categories",
            "page[limit]": String(PAGE_LIMIT),
            "page[offset]": String(loadMore ? nextOffset : 0)
        });

        const response = await fetch(`${API_URL}?${params}`);

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const result = await response.json();
        const newAnime = mapAnimeData(result);

        if (!loadMore) {
            animeList = newAnime;
            nextOffset = 0;
        } else {
            const existingIds = new Set(
                animeList.map((anime) => anime.id)
            );

            animeList = [
                ...animeList,
                ...newAnime.filter(
                    (anime) => !existingIds.has(anime.id)
                )
            ];
        }

        nextOffset += newAnime.length;
        hasMoreAnime = Boolean(result.links?.next);

        renderAnime();

        if (viewMoreButton) {
            viewMoreButton.classList.toggle(
                "hidden",
                !hasMoreAnime
            );
        }

        if (newAnime.length === 0 && !loadMore) {
            errorState?.classList.remove("hidden");

            if (errorMessage) {
                errorMessage.textContent =
                    "Data anime belum tersedia. Silakan coba lagi.";
            }
        }
    } catch (error) {
        console.error("Gagal memuat anime:", error);

        if (!loadMore) {
            errorState?.classList.remove("hidden");

            if (errorMessage) {
                errorMessage.textContent =
                    "Gagal mengambil data anime. Periksa koneksi internet lalu coba lagi.";
            }
        } else if (viewMoreButton) {
            viewMoreButton.textContent = "Coba Lagi";
        }
    } finally {
        isLoading = false;
        loadingState?.classList.add("hidden");

        if (viewMoreButton) {
            viewMoreButton.disabled = false;

            if (hasMoreAnime) {
                viewMoreButton.textContent = "View More";
            } else {
                viewMoreButton.classList.add("hidden");
            }
        }
    }
}

// AURA FILTERING?
function matchesAura(anime) {
    const genres = anime.genres.map(normalizeGenre);

    switch (selectedAura) {
        case "high-energy":
            return genres.some(
                (genre) =>
                    genre.includes("action") ||
                    genre.includes("adventure")
            );

        case "melancholy":
            return genres.some(
                (genre) =>
                    genre.includes("drama") ||
                    genre.includes("romance")
            );

        case "binge-mode":
            return (
                anime.status.toLowerCase() === "finished" &&
                Number(anime.episodes) > 0
            );

        default:
            return true;
    }
}

// CHECKING IF GENRE MATCHES.
function matchesGenre(anime) {
    if (selectedGenre === "all") return true;

    const selected = normalizeGenre(selectedGenre);
    const genres = anime.genres.map(normalizeGenre);

    return genres.some((genre) => {
        if (genre === selected) return true;

        return genre
            .split(/[,/&]/)
            .map(normalizeGenre)
            .includes(selected);
    });
}

// Menampilkan anime sesuai pencarian dan filter.
function renderAnime() {
    if (!animeGrid) return;

    const keyword = (searchInput?.value || "")
        .trim()
        .toLowerCase();

    const filteredAnime = animeList.filter((anime) => {
        const matchesSearch =
            anime.title.toLowerCase().includes(keyword) ||
            anime.englishTitle.toLowerCase().includes(keyword);

        return (
            matchesSearch &&
            matchesGenre(anime) &&
            matchesAura(anime)
        );
    });

    animeGrid.innerHTML = filteredAnime.map((anime) => {
        const episodes =
            anime.episodes != null && anime.episodes > 0
                ? `${anime.episodes} episode`
                : "Episode tidak diketahui";

        const genres = anime.genres.slice(0, 2).join(" · ");
        const safeUrl = isValidHttpUrl(anime.url)
            ? anime.url
            : "#";

        const poster = anime.image
            ? `<img
                src="${escapeHTML(anime.image)}"
                alt="${escapeHTML(anime.title)}"
                loading="lazy"
                class="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                onerror="this.style.display='none'"
            >`
            : `<div class="flex h-full items-center justify-center p-4 text-center text-sm text-gray-500">
                Poster tidak tersedia
            </div>`;

        return `
            <article class="group min-w-0 overflow-hidden rounded-lg border border-white/10 bg-[#111111] transition duration-300 hover:-translate-y-1 hover:border-cyan-400/50">
                <a
                    href="${escapeHTML(safeUrl)}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="block"
                >
                    <div class="aspect-[3/4] overflow-hidden bg-gray-900">
                        ${poster}
                    </div>

                    <div class="p-3">
                        <div class="mb-2 flex items-center justify-between gap-2">
                            <span class="rounded-md bg-cyan-400/10 px-2 py-1 text-xs font-bold text-cyan-300">
                                ★ ${escapeHTML(anime.score)}
                            </span>

                            <span class="text-[10px] text-slate-500">
                                ${escapeHTML(anime.year)}
                            </span>
                        </div>

                        <h3 class="mt-2 line-clamp-2 min-h-10 text-sm font-bold leading-5 text-white">
                            ${escapeHTML(anime.title)}
                        </h3>

                        <p class="mt-2 text-xs text-gray-400">
                            ${escapeHTML(episodes)}
                        </p>

                        <p class="mt-2 truncate text-xs text-gray-500">
                            ${escapeHTML(genres || "Genre tidak tersedia")}
                        </p>
                    </div>
                </a>
            </article>
        `;
    }).join("");

    if (resultCount) {
        resultCount.textContent =
            `Menampilkan ${filteredAnime.length} dari ${animeList.length} anime`;
    }

    emptyState?.classList.toggle(
        "hidden",
        filteredAnime.length > 0
    );
}

// Menampilkan saran anime ketika pengguna mengetik.
async function renderSearchResults() {
    if (!searchInput || !searchResults) return;

    const keyword = searchInput.value.trim();
    const requestId = ++searchRequestId;

    clearTimeout(searchTimeout);

    if (!keyword) {
        searchResults.innerHTML = "";
        searchResults.classList.add("hidden");
        return;
    }

    searchResults.innerHTML = `
        <div class="p-4 text-sm text-gray-400">
            Mencari anime...
        </div>
    `;

    searchResults.classList.remove("hidden");

    searchTimeout = setTimeout(async () => {
        try {
            const params = new URLSearchParams({
                "filter[text]": keyword,
                "page[limit]": "6"
            });

            const response = await fetch(`${API_URL}?${params}`);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const result = await response.json();

            if (requestId !== searchRequestId) return;

            const results = mapAnimeData(result);

            if (results.length === 0) {
                searchResults.innerHTML = `
                    <div class="p-4 text-sm text-gray-400">
                        Anime tidak ditemukan.
                    </div>
                `;
                return;
            }

            searchResults.innerHTML = results.map((anime) => {
                const safeUrl = isValidHttpUrl(anime.url)
                    ? anime.url
                    : "#";

                const poster = anime.image
                    ? `<img
                        src="${escapeHTML(anime.image)}"
                        alt="${escapeHTML(anime.title)}"
                        class="h-14 w-10 rounded object-cover"
                        loading="lazy"
                        onerror="this.style.display='none'"
                    >`
                    : "";

                return `
                    <a
                        href="${escapeHTML(safeUrl)}"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="flex items-center gap-3 border-b border-white/5 p-3 transition hover:bg-white/5"
                    >
                        ${poster}

                        <div class="min-w-0 flex-1">
                            <p class="truncate text-sm font-semibold text-white">
                                ${escapeHTML(anime.title)}
                            </p>

                            <p class="mt-1 text-xs text-gray-400">
                                ${escapeHTML(anime.year)} · ★ ${escapeHTML(anime.score)}
                            </p>
                        </div>

                        <span class="text-xs text-cyan-400">
                            Lihat ↗
                        </span>
                    </a>
                `;
            }).join("");

            searchResults.classList.remove("hidden");
        } catch (error) {
            if (requestId !== searchRequestId) return;

            console.error("Pencarian gagal:", error);

            searchResults.innerHTML = `
                <div class="p-4 text-sm text-gray-400">
                    Pencarian gagal. Silakan coba lagi.
                </div>
            `;
        }
    }, 300);
}

function isValidHttpUrl(value) {
    try {
        return ["https:", "http:"].includes(new URL(value).protocol);
    } catch {
        return false;
    }
}

// Mencegah teks dari API dibaca sebagai HTML.
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function updateActiveButton(buttons, activeButton) {
    buttons.forEach((button) => {
        button.classList.remove(
            "bg-cyan-600",
            "text-white",
            "font-semibold"
        );

        button.classList.add(
            "bg-[#121212]",
            "text-gray-400"
        );
    });

    activeButton.classList.add(
        "bg-cyan-600",
        "text-white",
        "font-semibold"
    );

    activeButton.classList.remove(
        "bg-[#121212]",
        "text-gray-400"
    );
}

searchInput?.addEventListener("input", () => {
    renderSearchResults();
    if (!searchInput.value.trim()) {
        renderAnime();
    }
});

searchInput?.addEventListener("focus", () => {
    if (searchInput.value.trim()) {
        renderSearchResults();
    }
});

// CLOSING DROPDOWN
document.addEventListener("click", (event) => {
    if (
        searchResults &&
        searchInput &&
        !searchResults.contains(event.target) &&
        !searchInput.contains(event.target)
    ) {
        searchResults.classList.add("hidden");
    }
});

genreButtons.forEach((button) => {
    button.addEventListener("click", () => {
        selectedGenre = button.dataset.genre || "all";
        updateActiveButton(genreButtons, button);
        renderAnime();
    });
});

auraButtons.forEach((button) => {
    button.addEventListener("click", () => {
        selectedAura = button.dataset.aura || "all";
        updateActiveButton(auraButtons, button);
        renderAnime();
    });
});


retryButton?.addEventListener("click", () => {
    loadAnime(false);
});

viewMoreButton?.addEventListener("click", () => {
    loadAnime(true);
});

searchInput?.addEventListener("keydown", async (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    const query = searchInput.value.trim();
    if (!query) {
        renderAnime();
        return;
    }
    try {
        const params = new URLSearchParams({
            include: "categories",
            "filter[text]": query,
            "page[limit]": "10",
        });
        const response = await fetch(`${API_URL}?${params}`);
        if (!response.ok) return;
        const result = await response.json();
        const results = mapAnimeData(result);
        searchResults?.classList.add("hidden");
        if (animeGrid) {
            const temp = animeList;
            animeList = results;
            renderAnime();
            animeList = temp;
        }
    } catch {
        // Abaikan jika gagal
    }
});

loadAnime();
