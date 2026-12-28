/* ============================================================================
   SKYBOOK — SHARED APP UTILITIES & STRICT ADMIN RBAC
   Admin access strictly locked to: admin123@gmail.com / admin123
   ============================================================================ */

const ADMIN_EMAIL = 'admin123@gmail.com';
const ADMIN_PASS_HASH = 'ea1ad392a6578b072215d26e61da2d8d627e1a9d6e2e83e8ce1552d7b0033a7e';
const DEMO_PASS_HASH = 'f7fdeaaa6093edb0e9d0b54db2ae89dd9e8b3a1cd97d7057ff116502ddbc9859';

/* XSS-safe HTML escaper for all dynamic DOM output */
function escapeHTML(value) {
    return String(value == null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}
window.escapeHTML = escapeHTML;

/* Salted SHA-256 password hashing (never store raw plaintext in localStorage!) */
async function hashPassword(raw) {
    const input = 'skybook-v1:' + String(raw || '');
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
        const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
        return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
    // Fallback deterministic non-plaintext digest for non-secure http:// contexts
    let h1 = 0xdeadbeef ^ input.length, h2 = 0x41c6ce57 ^ input.length;
    for (let i = 0, ch; i < input.length; i++) {
        ch = input.charCodeAt(i);
        h1 = Math.imul(h1 ^ ch, 2654435761);
        h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
}
window.hashPassword = hashPassword;

/* Global Sky Mood Theme Sync (Day / Sunset / Night across ALL pages & backgrounds!) */
const SKY_THEME_KEY = 'skybook_sky_mood';
const VALID_SKY_MOODS = ['day', 'sunset', 'night'];
const _skyListeners = [];

function getSkyMood() {
    try {
        const saved = localStorage.getItem(SKY_THEME_KEY);
        return VALID_SKY_MOODS.includes(saved) ? saved : 'day';
    } catch (e) {
        return 'day';
    }
}

function setGlobalSkyMood(mood, persist = true) {
    const next = VALID_SKY_MOODS.includes(mood) ? mood : 'day';
    if (document.body) document.body.setAttribute('data-sky-theme', next);
    if (persist) {
        try { localStorage.setItem(SKY_THEME_KEY, next); } catch (e) {}
    }
    document.querySelectorAll('[data-sky], [data-pov-sky], [data-global-sky]').forEach(btn => {
        const val = btn.dataset.sky || btn.dataset.povSky || btn.dataset.globalSky;
        btn.classList.toggle('active', val === next);
    });
    _skyListeners.forEach(fn => { try { fn(next); } catch (e) {} });
    return next;
}

window.SkyTheme = {
    get: getSkyMood,
    set: setGlobalSkyMood,
    onChange(fn) { if (typeof fn === 'function') _skyListeners.push(fn); }
};

const citiesList = [
    'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune',
    'Ahmedabad', 'Jaipur', 'Lucknow', 'Kochi', 'Chandigarh', 'Guwahati',
    'Srinagar', 'Bhubaneswar', 'Indore', 'Ranchi', 'Surat', 'Varanasi',
    'Dubai', 'London', 'Singapore', 'Bangkok', 'Paris', 'Tokyo', 'New York',
    'Los Angeles', 'Sydney'
];

function setupCityAutocomplete(inputId, dropdownId) {
    const input = document.getElementById(inputId);
    const dropdown = document.getElementById(dropdownId);
    if (!input || !dropdown) return;

    function render(query) {
        dropdown.innerHTML = '';
        const q = (query || '').trim().toLowerCase();
        const matches = q
            ? citiesList.filter(c => c.toLowerCase().includes(q) || (window.SkyData && SkyData.getCityCode(c).toLowerCase().includes(q)))
            : citiesList;
        if (!matches.length) { dropdown.style.display = 'none'; return; }
        matches.slice(0, 10).forEach(city => {
            const li = document.createElement('li');
            const code = window.SkyData ? SkyData.getCityCode(city) : city.slice(0, 3).toUpperCase();
            li.innerHTML = `<span>${escapeHTML(city)}</span><span class="code">${escapeHTML(code)}</span>`;
            li.addEventListener('mousedown', function (e) {
                e.preventDefault();
                input.value = city;
                dropdown.style.display = 'none';
                input.dispatchEvent(new Event('change'));
            });
            dropdown.appendChild(li);
        });
        dropdown.style.display = 'block';
    }
    input.addEventListener('input', () => render(input.value));
    input.addEventListener('focus', () => render(input.value));
    input.addEventListener('blur', () => setTimeout(() => { dropdown.style.display = 'none'; }, 140));
}

document.addEventListener('DOMContentLoaded', function () {
    setupCityAutocomplete('source', 'sourceDropdown');
    setupCityAutocomplete('destination', 'destinationDropdown');
    setupCityAutocomplete('heroSource', 'heroSourceDropdown');
    setupCityAutocomplete('heroDest', 'heroDestDropdown');

    ensureDemoAccounts();
    setGlobalSkyMood(getSkyMood(), false);
    syncMobileMenu();
    updateUserDisplay();
    applyRoleVisibility();

    if (window.SkyData && !sessionStorage.getItem('skybook_pv_tracked_' + location.pathname)) {
        SkyData.trackEvent('page_view', { page: location.pathname.split('/').pop() || 'index.html' });
        sessionStorage.setItem('skybook_pv_tracked_' + location.pathname, '1');
    }
});

function syncMobileMenu() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;
    let mobileMenu = document.getElementById('mobileMenu');
    if (!mobileMenu) {
        mobileMenu = document.createElement('div');
        mobileMenu.className = 'mobile-menu';
        mobileMenu.id = 'mobileMenu';
        navbar.insertAdjacentElement('afterend', mobileMenu);
    }
    const page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    const cur = getCurrentUser();
    const admin = isAdmin();
    const links = [
        { href: 'index.html', label: 'Home' },
        { href: 'search_flights.html', label: 'Flights' },
        { href: 'booking.html', label: 'Cabin Explorer' },
        { href: 'my_bookings.html', label: 'My Trips' },
        { href: 'analytics.html', label: 'Analytics' }
    ];
    if (admin) links.push({ href: 'admin.html', label: '★ Admin Console' });

    const userHtml = cur
        ? `<div class="mobile-user-chip${admin ? ' admin-badge' : ''}">${admin ? `★ ${escapeHTML(cur.name)} (Admin)` : escapeHTML(cur.name)}</div>`
        : '';
    const navHtml = links.map(l =>
        `<a href="${l.href}" class="mobile-link${page === l.href ? ' active' : ''}">${l.label}</a>`
    ).join('');
    const authHtml = cur
        ? `<button type="button" class="mobile-link mobile-logout" onclick="handleLogout()">Logout</button>`
        : `<a href="login.html" class="mobile-link mobile-login">Login / Register</a>`;
    const activeMood = getSkyMood();
    const skyRowHtml = `
        <div class="mobile-sky-row">
            <span>Sky Vibe</span>
            <div class="sky-switcher-pills">
                <button type="button" class="sky-pill${activeMood === 'day' ? ' active' : ''}" data-global-sky="day">Day</button>
                <button type="button" class="sky-pill${activeMood === 'sunset' ? ' active' : ''}" data-global-sky="sunset">Sunset</button>
                <button type="button" class="sky-pill${activeMood === 'night' ? ' active' : ''}" data-global-sky="night">Night</button>
            </div>
        </div>
    `;

    mobileMenu.innerHTML = userHtml + navHtml + skyRowHtml + authHtml;
    mobileMenu.querySelectorAll('[data-global-sky]').forEach(btn => {
        btn.addEventListener('click', () => setGlobalSkyMood(btn.dataset.globalSky));
    });
    mobileMenu.querySelectorAll('a.mobile-link').forEach(a => {
        a.addEventListener('click', () => {
            mobileMenu.classList.remove('active');
            document.querySelector('.hamburger')?.classList.remove('active');
        });
    });
}

function toggleMobileMenu() {
    let mobileMenu = document.getElementById('mobileMenu');
    if (!mobileMenu) {
        syncMobileMenu();
        mobileMenu = document.getElementById('mobileMenu');
    }
    const hamburger = document.querySelector('.hamburger');
    if (mobileMenu) {
        const open = mobileMenu.classList.toggle('active');
        if (hamburger) hamburger.classList.toggle('active', open);
    }
}

document.addEventListener('click', function (event) {
    const hamburger = document.querySelector('.hamburger');
    const mobileMenu = document.getElementById('mobileMenu');
    if (mobileMenu && hamburger && !hamburger.contains(event.target) && !mobileMenu.contains(event.target)) {
        mobileMenu.classList.remove('active');
        hamburger.classList.remove('active');
    }
});

document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    const mobileMenu = document.getElementById('mobileMenu');
    const hamburger = document.querySelector('.hamburger');
    if (mobileMenu && mobileMenu.classList.contains('active')) {
        mobileMenu.classList.remove('active');
        hamburger?.classList.remove('active');
    }
    const pov = document.getElementById('povModal');
    if (pov && pov.classList.contains('open') && typeof window.closePOV === 'function') {
        window.closePOV();
    }
    const forgot = document.getElementById('forgotPasswordModal');
    if (forgot && forgot.style.display === 'flex') forgot.style.display = 'none';
});

// Ensure demo accounts use salted SHA-256 hashes (migrates legacy plaintext passwords)
function ensureDemoAccounts() {
    try {
        let users = JSON.parse(localStorage.getItem('users') || '[]');
        users = users.filter(u => u.email !== 'admin@gmail.com');
        const adminIdx = users.findIndex(u => u.email === ADMIN_EMAIL);
        if (adminIdx === -1) {
            users.push({ id: 1001, name: 'Fleet Admin', email: ADMIN_EMAIL, passwordHash: ADMIN_PASS_HASH, role: 'admin' });
        } else {
            users[adminIdx].passwordHash = ADMIN_PASS_HASH;
            delete users[adminIdx].password;
            users[adminIdx].role = 'admin';
        }
        const demoIdx = users.findIndex(u => u.email === 'demo@skybook.com');
        if (demoIdx === -1) {
            users.push({ id: 1002, name: 'Aarav Mehta', email: 'demo@skybook.com', passwordHash: DEMO_PASS_HASH, role: 'traveler' });
        } else if (users[demoIdx].password) {
            users[demoIdx].passwordHash = DEMO_PASS_HASH;
            delete users[demoIdx].password;
        }
        localStorage.setItem('users', JSON.stringify(users));

        // Revoke stale admin@gmail.com session if present
        const cur = getCurrentUser();
        if (cur && cur.email === 'admin@gmail.com') {
            localStorage.removeItem('currentUser');
        }
    } catch (e) {}
}

function getCurrentUser() {
    try { return JSON.parse(localStorage.getItem('currentUser')); }
    catch (e) { return null; }
}

function isAdmin() {
    const cur = getCurrentUser();
    return Boolean(cur && String(cur.email).toLowerCase() === ADMIN_EMAIL && cur.isAdminVerified === true);
}

function applyRoleVisibility() {
    const admin = isAdmin();
    document.querySelectorAll('a[href="admin.html"]').forEach(link => {
        link.style.display = admin ? '' : 'none';
    });
    document.querySelectorAll('.admin-only-el').forEach(el => {
        el.style.display = admin ? '' : 'none';
    });
}

function hideAdminLinks() { applyRoleVisibility(); }

function updateUserDisplay() {
    const cur = getCurrentUser();
    const userDisplay = document.getElementById('userDisplay');
    const navLoginBtn = document.getElementById('navLoginBtn');
    const navLogoutBtn = document.getElementById('navLogoutBtn');

    if (cur && userDisplay) {
        userDisplay.textContent = isAdmin() ? `★ ${cur.name} (Admin)` : cur.name;
        userDisplay.classList.toggle('admin-badge', isAdmin());
        userDisplay.style.display = 'inline-block';
    } else if (userDisplay) {
        userDisplay.style.display = 'none';
    }

    if (cur) {
        if (navLoginBtn) navLoginBtn.style.display = 'none';
        if (navLogoutBtn) navLogoutBtn.style.display = 'inline-flex';
    } else {
        if (navLoginBtn) navLoginBtn.style.display = 'inline-flex';
        if (navLogoutBtn) navLogoutBtn.style.display = 'none';
    }
}

function handleLogout() {
    localStorage.removeItem('currentUser');
    sessionStorage.clear();
    showMessage('Signed out successfully', 'info');
    setTimeout(() => { window.location.href = 'login.html'; }, 420);
}

function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function showMessage(message, type = 'info') {
    const msgDiv = document.createElement('div');
    msgDiv.textContent = message;
    const palette = {
        success: { bg: 'rgba(16, 62, 58, 0.96)', border: 'rgba(84,196,178,0.5)', color: '#ecfdf9' },
        error:   { bg: 'rgba(88, 28, 30, 0.96)', border: 'rgba(235,113,103,0.55)', color: '#ffebe9' },
        info:    { bg: 'rgba(12, 30, 56, 0.96)', border: 'rgba(125,195,250,0.45)', color: '#edf5fd' }
    }[type] || { bg: 'rgba(12, 30, 56, 0.96)', border: 'rgba(125,195,250,0.45)', color: '#edf5fd' };

    msgDiv.style.cssText = `
        position: fixed; top: 74px; right: 16px; left: auto; z-index: 4500;
        padding: 12px 16px; border-radius: 14px; font-weight: 600; font-size: 0.86rem;
        background: ${palette.bg}; color: ${palette.color}; border: 1px solid ${palette.border};
        backdrop-filter: blur(14px); box-shadow: 0 12px 32px rgba(0,0,0,0.48);
        animation: slideInRight 0.28s ease; max-width: min(360px, calc(100vw - 32px));
        word-break: break-word;
    `;
    document.body.appendChild(msgDiv);
    setTimeout(() => { msgDiv.style.opacity = '0'; msgDiv.style.transition = 'opacity 0.25s'; setTimeout(() => msgDiv.remove(), 260); }, 2900);
}

function formatCurrency(amount) {
    return window.SkyData ? SkyData.formatINR(amount) : '₹' + Math.round(Number(amount) || 0).toLocaleString('en-IN');
}

function formatDate(date) {
    return new Date(date).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
}

document.addEventListener('input', function (e) {
    if (e.target.matches('input, select, textarea') && e.target.value.trim()) {
        const errorMsg = e.target.nextElementSibling;
        if (errorMsg && errorMsg.classList.contains('error-msg')) errorMsg.textContent = '';
    }
});
