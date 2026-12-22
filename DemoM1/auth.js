const API_BASE_URL = window.FLIPPLAY_CONFIG.API_BASE_URL;

function getToken() {
    return localStorage.getItem('token');
}

function getUser() {
    const raw = localStorage.getItem('user');
    if (!raw) return null;
    try {
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

function saveAuth(token, user) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
}

function clearAuth() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
}

function clearFieldErrors() {
    document.querySelectorAll('.error-text').forEach((el) => {
        el.textContent = '';
    });
}

function displayValidationErrors(errors) {
    Object.entries(errors || {}).forEach(([field, messages]) => {
        const el = document.querySelector(`#error-${field}`);
        if (el && Array.isArray(messages) && messages.length > 0) {
            el.textContent = messages[0];
        }
    });
}

function setStatus(el, type, message) {
    if (!el) return;
    el.classList.remove('hidden', 'border-cyan-500/40', 'bg-cyan-500/10', 'text-cyan-300', 'border-red-500/40', 'bg-red-500/10', 'text-red-300', 'border-emerald-500/40', 'bg-emerald-500/10', 'text-emerald-300');
    if (type === 'loading') {
        el.classList.add('border-cyan-500/40', 'bg-cyan-500/10', 'text-cyan-300');
    } else if (type === 'error') {
        el.classList.add('border-red-500/40', 'bg-red-500/10', 'text-red-300');
    } else {
        el.classList.add('border-emerald-500/40', 'bg-emerald-500/10', 'text-emerald-300');
    }
    el.textContent = message;
}

function hideStatus(el) {
    if (!el) return;
    el.classList.add('hidden');
    el.textContent = '';
}

function updateAuthNavbar() {
    const token = getToken();
    const user = getUser();

    const navCreator = document.querySelector('#nav-creator-studio');
    const navBadge = document.querySelector('#nav-user-badge');
    const navLogin = document.querySelector('#nav-login');
    const navRegister = document.querySelector('#nav-register');
    const navLogout = document.querySelector('#nav-logout');

    if (token && user) {
        navLogin?.classList.add('hidden');
        navRegister?.classList.add('hidden');
        navLogout?.classList.remove('hidden');
        if (navBadge) {
            navBadge.textContent = `${user.name} (${user.role})`;
            navBadge.classList.remove('hidden');
        }
        if (navCreator) {
            if (user.role === 'creator') {
                navCreator.classList.remove('hidden');
            } else {
                navCreator.classList.add('hidden');
            }
        }
    } else {
        navLogin?.classList.remove('hidden');
        navRegister?.classList.remove('hidden');
        navLogout?.classList.add('hidden');
        navBadge?.classList.add('hidden');
        navCreator?.classList.add('hidden');
    }
}

async function handleLogout() {
    const token = getToken();
    if (token) {
        try {
            await fetch(`${API_BASE_URL}/logout`, {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${token}`,
                },
            });
        } catch {
            // Tetap hapus token lokal meskipun jaringan gagal
        }
    }
    clearAuth();
    window.location.href = 'login.html';
}

function createMediaCardElement(media, options = {}) {
    const card = document.createElement('div');
    card.className = 'group flex flex-col' +
        (options.isStudio ? '' : ' cursor-pointer');

    if (!options.isStudio) {
        card.addEventListener('click', () => {
            window.location.href = `detail.html?id=${media.id}`;
        });
    }

    const posterWrapper = document.createElement('div');
    posterWrapper.className = 'aspect-[3/4] w-full overflow-hidden rounded-xl bg-[#11151E]';

    if (media.file_url) {
        const img = document.createElement('img');
        img.src = media.file_url;
        img.alt = media.title;
        img.className = 'h-full w-full object-cover transition duration-300 group-hover:scale-105';
        posterWrapper.appendChild(img);
    } else {
        const placeholder = document.createElement('div');
        placeholder.className = 'h-full w-full flex items-center justify-center text-xs text-slate-500';
        placeholder.textContent = 'No Cover Image';
        posterWrapper.appendChild(placeholder);
    }
    card.appendChild(posterWrapper);

    const body = document.createElement('div');
    body.className = 'pt-3 flex-1 flex flex-col gap-1';

    const title = document.createElement('h3');
    title.className = 'font-bold text-white text-base line-clamp-1';
    title.textContent = media.title;
    body.appendChild(title);

    const meta = document.createElement('p');
    meta.className = 'text-xs text-slate-400';
    const yearText = media.release_year ? ` • ${media.release_year}` : '';
    meta.textContent = `${media.type} • ${media.genre}${yearText}`;
    body.appendChild(meta);

    if (options.isStudio) {
        const actions = document.createElement('div');
        actions.className = 'mt-3 pt-3 border-t border-white/10 flex gap-2';

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/10';
        editBtn.textContent = 'Edit';
        editBtn.addEventListener('click', () => options.onEdit(media));
        actions.appendChild(editBtn);

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-300 hover:bg-red-500/20';
        deleteBtn.textContent = 'Delete';
        deleteBtn.addEventListener('click', () => options.onDelete(media.id));
        actions.appendChild(deleteBtn);

        body.appendChild(actions);
    }

    card.appendChild(body);
    return card;
}

async function loadFlipPlayMedia(containerEl, statusEl, options = {}) {
    if (!containerEl) return;
    setStatus(statusEl, 'loading', 'Memuat katalog media FlipPlay...');
    containerEl.innerHTML = '';

    try {
        const response = await fetch(`${API_BASE_URL}/media`, {
            headers: { Accept: 'application/json' },
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const result = await response.json();
        const items = Array.isArray(result.data) ? result.data : [];
        items.sort((a, b) => (b.id || 0) - (a.id || 0));
        hideStatus(statusEl);

        if (items.length === 0) {
            setStatus(statusEl, 'loading', 'Belum ada media di FlipPlay.');
            return;
        }

        items.forEach((media) => {
            containerEl.appendChild(createMediaCardElement(media, options));
        });
    } catch {
        setStatus(statusEl, 'error', 'Gagal memuat katalog FlipPlay. Pastikan backend Laravel berjalan.');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    updateAuthNavbar();

    const logoutBtn = document.querySelector('#nav-logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }

    const homeMediaGrid = document.querySelector('#flipplayMediaGrid');
    const homeMediaStatus = document.querySelector('#flipplayMediaStatus');
    if (homeMediaGrid) {
        loadFlipPlayMedia(homeMediaGrid, homeMediaStatus);
    }
});
