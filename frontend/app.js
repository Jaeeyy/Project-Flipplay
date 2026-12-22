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

function setBanner(el, type, message) {
    if (!el) return;
    el.className = `status-banner show ${type}`;
    el.textContent = message;
}

function hideBanner(el) {
    if (!el) return;
    el.className = 'status-banner';
    el.textContent = '';
}

function clearFieldErrors() {
    document.querySelectorAll('.error-text').forEach((el) => {
        el.textContent = '';
    });
}

function displayValidationErrors(errors) {
    Object.entries(errors || {}).forEach(([field, messages]) => {
        const errorEl = document.querySelector(`#error-${field}`);
        if (errorEl && Array.isArray(messages) && messages.length > 0) {
            errorEl.textContent = messages[0];
        }
    });
}

function updateNavbar() {
    const token = getToken();
    const user = getUser();

    const navCreator = document.querySelector('#nav-creator-studio');
    const navBadge = document.querySelector('#nav-user-badge');
    const navLogin = document.querySelector('#nav-login');
    const navRegister = document.querySelector('#nav-register');
    const navLogout = document.querySelector('#nav-logout');

    if (token && user) {
        if (navLogin) navLogin.classList.add('hidden');
        if (navRegister) navRegister.classList.add('hidden');
        if (navLogout) navLogout.classList.remove('hidden');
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
        if (navLogin) navLogin.classList.remove('hidden');
        if (navRegister) navRegister.classList.remove('hidden');
        if (navLogout) navLogout.classList.add('hidden');
        if (navBadge) navBadge.classList.add('hidden');
        if (navCreator) navCreator.classList.add('hidden');
    }
}

async function logout() {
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
            // Proceed with local cleanup even if network fails
        }
    }
    clearAuth();
    window.location.href = 'login.html';
}

function createMediaCard(media, options = {}) {
    const card = document.createElement('div');
    card.className = 'media-card';

    if (media.file_url) {
        const img = document.createElement('img');
        img.src = media.file_url;
        img.alt = media.title;
        img.className = 'media-cover';
        card.appendChild(img);
    } else {
        const placeholder = document.createElement('div');
        placeholder.className = 'media-cover-placeholder';
        placeholder.textContent = 'No Cover Image';
        card.appendChild(placeholder);
    }

    const body = document.createElement('div');
    body.className = 'media-body';

    const title = document.createElement('div');
    title.className = 'media-title';
    title.textContent = media.title;
    body.appendChild(title);

    const meta = document.createElement('div');
    meta.className = 'media-meta';
    const yearText = media.release_year ? ` • ${media.release_year}` : '';
    meta.textContent = `${media.type} • ${media.genre}${yearText}`;
    body.appendChild(meta);

    if (options.isStudio) {
        const actions = document.createElement('div');
        actions.className = 'media-actions';

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'btn btn-secondary btn-sm';
        editBtn.textContent = 'Edit';
        editBtn.addEventListener('click', () => options.onEdit(media));
        actions.appendChild(editBtn);

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'btn btn-danger btn-sm';
        deleteBtn.textContent = 'Delete';
        deleteBtn.addEventListener('click', () => options.onDelete(media.id));
        actions.appendChild(deleteBtn);

        body.appendChild(actions);
    }

    card.appendChild(body);
    return card;
}

async function loadMediaCatalog(containerEl, statusEl, options = {}) {
    setBanner(statusEl, 'loading', 'Loading media catalog...');
    containerEl.innerHTML = '';

    try {
        const response = await fetch(`${API_BASE_URL}/media`, {
            headers: { Accept: 'application/json' },
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const result = await response.json();
        const items = Array.isArray(result.data) ? result.data : [];
        hideBanner(statusEl);

        if (items.length === 0) {
            setBanner(statusEl, 'loading', 'No media available yet.');
            return;
        }

        items.forEach((media) => {
            containerEl.appendChild(createMediaCard(media, options));
        });
    } catch {
        setBanner(statusEl, 'error', 'Failed to load media catalog. Please check your connection or server.');
    }
}

function initHomePage() {
    const listEl = document.querySelector('#media-list');
    const statusEl = document.querySelector('#catalog-status');
    const refreshBtn = document.querySelector('#refresh-media-btn');

    loadMediaCatalog(listEl, statusEl);
    if (refreshBtn) {
        refreshBtn.addEventListener('click', () => loadMediaCatalog(listEl, statusEl));
    }
}

function initLoginPage() {
    const form = document.querySelector('#login-form');
    const statusEl = document.querySelector('#login-status');
    const submitBtn = document.querySelector('#login-submit-btn');

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        clearFieldErrors();
        setBanner(statusEl, 'loading', 'Logging in...');
        submitBtn.disabled = true;

        const formData = new FormData(form);
        const payload = {
            email: formData.get('email'),
            password: formData.get('password'),
        };

        try {
            const response = await fetch(`${API_BASE_URL}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            if (response.status === 422) {
                displayValidationErrors(result.errors);
                setBanner(statusEl, 'error', 'Please fix the validation errors.');
                return;
            }

            if (response.status === 401) {
                setBanner(statusEl, 'error', result.message || 'Invalid email or password.');
                return;
            }

            if (!response.ok) {
                setBanner(statusEl, 'error', result.message || 'Login failed.');
                return;
            }

            saveAuth(result.token, result.user);
            setBanner(statusEl, 'success', 'Login successful! Redirecting...');
            window.location.href = 'index.html';
        } catch {
            setBanner(statusEl, 'error', 'Failed to connect to the server.');
        } finally {
            submitBtn.disabled = false;
        }
    });
}

function initRegisterPage() {
    const form = document.querySelector('#register-form');
    const statusEl = document.querySelector('#register-status');
    const submitBtn = document.querySelector('#register-submit-btn');

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        clearFieldErrors();
        setBanner(statusEl, 'loading', 'Creating account...');
        submitBtn.disabled = true;

        const formData = new FormData(form);
        const payload = {
            name: formData.get('name'),
            email: formData.get('email'),
            password: formData.get('password'),
            role: formData.get('role') || 'user',
        };

        try {
            const response = await fetch(`${API_BASE_URL}/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            if (response.status === 422) {
                displayValidationErrors(result.errors);
                setBanner(statusEl, 'error', 'Please fix the validation errors.');
                return;
            }

            if (!response.ok) {
                setBanner(statusEl, 'error', result.message || 'Registration failed.');
                return;
            }

            setBanner(statusEl, 'success', 'Registration successful! Redirecting to login...');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 900);
        } catch {
            setBanner(statusEl, 'error', 'Failed to connect to the server.');
        } finally {
            submitBtn.disabled = false;
        }
    });
}

function initCreatorStudioPage() {
    const token = getToken();
    const user = getUser();
    const guardEl = document.querySelector('#studio-guard');
    const contentEl = document.querySelector('#studio-content');

    if (!token || !user) {
        setBanner(guardEl, 'error', 'Access denied. Please log in first.');
        return;
    }

    if (user.role !== 'creator') {
        setBanner(guardEl, 'error', 'Access denied. Creator Studio is only available for users with the creator role.');
        return;
    }

    hideBanner(guardEl);
    contentEl.classList.remove('hidden');

    const form = document.querySelector('#media-form');
    const formStatusEl = document.querySelector('#studio-form-status');
    const submitBtn = document.querySelector('#media-submit-btn');
    const cancelBtn = document.querySelector('#media-cancel-btn');
    const formHeading = document.querySelector('#form-heading');
    const mediaIdInput = document.querySelector('#media-id');
    const listEl = document.querySelector('#studio-media-list');
    const listStatusEl = document.querySelector('#studio-list-status');

    function resetFormMode() {
        form.reset();
        mediaIdInput.value = '';
        formHeading.textContent = 'Add New Media';
        submitBtn.textContent = 'Save Media';
        cancelBtn.classList.add('hidden');
        clearFieldErrors();
    }

    function startEdit(media) {
        clearFieldErrors();
        hideBanner(formStatusEl);
        mediaIdInput.value = media.id;
        document.querySelector('#title').value = media.title || '';
        document.querySelector('#type').value = media.type || '';
        document.querySelector('#genre').value = media.genre || '';
        document.querySelector('#release_year').value = media.release_year || '';
        formHeading.textContent = `Edit Media #${media.id}`;
        submitBtn.textContent = 'Update Media';
        cancelBtn.classList.remove('hidden');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    async function deleteMedia(id) {
        setBanner(listStatusEl, 'loading', 'Deleting media...');
        try {
            const response = await fetch(`${API_BASE_URL}/media/${id}`, {
                method: 'DELETE',
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${getToken()}`,
                },
            });

            if (response.status === 401 || response.status === 403) {
                setBanner(listStatusEl, 'error', 'Unauthorized. Please log in again as a creator.');
                return;
            }

            if (!response.ok) {
                setBanner(listStatusEl, 'error', 'Failed to delete media.');
                return;
            }

            await reloadStudioList();
        } catch {
            setBanner(listStatusEl, 'error', 'Failed to connect to the server.');
        }
    }

    function reloadStudioList() {
        return loadMediaCatalog(listEl, listStatusEl, {
            isStudio: true,
            onEdit: startEdit,
            onDelete: deleteMedia,
        });
    }

    cancelBtn.addEventListener('click', resetFormMode);

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        clearFieldErrors();

        const editId = mediaIdInput.value;
        const isEdit = Boolean(editId);
        const formData = new FormData(form);

        const fileInput = document.querySelector('#file');
        if (fileInput && fileInput.files.length === 0) {
            formData.delete('file');
        }

        if (isEdit) {
            formData.append('_method', 'PATCH');
        }

        setBanner(formStatusEl, 'loading', isEdit ? 'Updating media...' : 'Uploading media...');
        submitBtn.disabled = true;

        try {
            const url = isEdit ? `${API_BASE_URL}/media/${editId}` : `${API_BASE_URL}/media`;
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${getToken()}`,
                },
                body: formData,
            });

            if (response.status === 401 || response.status === 403) {
                setBanner(formStatusEl, 'error', 'Session expired or unauthorized. Please log in as a creator.');
                return;
            }

            const result = await response.json();

            if (response.status === 422) {
                displayValidationErrors(result.errors);
                setBanner(formStatusEl, 'error', 'Please fix the highlighted validation errors.');
                return;
            }

            if (!response.ok) {
                setBanner(formStatusEl, 'error', result.message || 'Failed to save media.');
                return;
            }

            resetFormMode();
            setBanner(formStatusEl, 'success', isEdit ? 'Media updated successfully!' : 'Media uploaded successfully!');
            await reloadStudioList();
        } catch {
            setBanner(formStatusEl, 'error', 'Failed to connect to the server.');
        } finally {
            submitBtn.disabled = false;
        }
    });

    reloadStudioList();
}

document.addEventListener('DOMContentLoaded', () => {
    updateNavbar();

    const logoutBtn = document.querySelector('#nav-logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }

    const page = document.body.dataset.page;
    if (page === 'home') initHomePage();
    if (page === 'login') initLoginPage();
    if (page === 'register') initRegisterPage();
    if (page === 'creator-studio') initCreatorStudioPage();
});
