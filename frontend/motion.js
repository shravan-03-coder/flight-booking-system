/* ============================================================================
   SKYBOOK ATELIER — SIGNATURE GPU-COMPOSITED MOTION & INTERACTION ENGINE
   Lightweight, dependency-free, compositor-only (transform, opacity, clip-path)
   Respects prefers-reduced-motion: reduce and touch/desktop pointer capabilities.
   ============================================================================ */

(function () {
    'use strict';

    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    /* 1. Horizon Altitude Scroll Progress Rail */
    function initAltitudeRail() {
        if (document.getElementById('skyProgressRail')) return;
        const rail = document.createElement('div');
        rail.id = 'skyProgressRail';
        rail.className = 'sky-progress-rail';
        rail.setAttribute('aria-hidden', 'true');
        rail.innerHTML = '<div class="sky-progress-fill" id="skyProgressFill"><span class="sky-progress-plane">✈</span></div>';
        document.body.prepend(rail);

        const fill = document.getElementById('skyProgressFill');
        const planeEl = rail.querySelector('.sky-progress-plane');
        // Move plane outside scaled fill so icon stays crisp (not horizontally stretched!)
        if (planeEl) rail.appendChild(planeEl);
        const navbar = document.querySelector('.navbar');
        let ticking = false;

        function update() {
            const doc = document.documentElement;
            const maxScroll = Math.max(0, doc.scrollHeight - window.innerHeight);
            const pct = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
            if (fill) fill.style.transform = `scaleX(${pct.toFixed(4)})`;
            if (planeEl) {
                planeEl.style.opacity = pct > 0.015 ? '1' : '0';
                planeEl.style.transform = `translate3d(${(pct * window.innerWidth).toFixed(1)}px, -50%, 0)`;
            }
            if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 18);
            ticking = false;
        }

        window.addEventListener('scroll', () => {
            if (!ticking) {
                ticking = true;
                requestAnimationFrame(update);
            }
        }, { passive: true });
        window.addEventListener('resize', update, { passive: true });
        update();
    }

    /* 2. Staggered Scroll Reveals (IntersectionObserver, compositor-only) */
    function initScrollReveals() {
        const targets = document.querySelectorAll(
            '.stat-tile, .fleet-card, .cabin-card, .feature-card, .booking-card-panel, .chart-card, .flight-card, .section-header, .boarding-pass-wrap, .auth-card, .admin-panel, .stat-card'
        );
        if (!targets.length) return;

        if (reducedMotion || !('IntersectionObserver' in window)) {
            targets.forEach(el => el.classList.add('is-revealed'));
            return;
        }

        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-revealed');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

        targets.forEach((el, idx) => {
            if (el.closest('.spatial-hero')) return;
            el.classList.add('reveal-item');
            // Reset stagger per parent group so each row ripples cleanly
            const parent = el.parentElement;
            const siblings = parent ? Array.from(parent.children).filter(c => c.matches('.stat-tile, .fleet-card, .cabin-card, .feature-card, .flight-card, .chart-card, .stat-card')) : [];
            const pos = siblings.indexOf(el);
            const delay = pos >= 0 ? Math.min(pos * 65, 360) : (idx % 4) * 55;
            el.style.transitionDelay = `${delay}ms`;
            observer.observe(el);
        });
    }

    /* 3. Dynamic 3D Specular Glass Tilt & Cursor Spotlight (Desktop Hover Only) */
    function initInteractiveTilt() {
        if (reducedMotion || !finePointer) return;
        const tiltSelectors = '.fleet-card, .cabin-card, .stat-tile, .flight-card, .feature-card, .boarding-pass';

        document.addEventListener('pointermove', e => {
            const card = e.target.closest?.(tiltSelectors);
            if (!card) return;
            const rect = card.getBoundingClientRect();
            const px = (e.clientX - rect.left) / Math.max(1, rect.width);
            const py = (e.clientY - rect.top) / Math.max(1, rect.height);
            const isPass = card.classList.contains('boarding-pass');
            const maxTilt = isPass ? 5.5 : 3.2;
            const rx = (0.5 - py) * maxTilt * 2;
            const ry = (px - 0.5) * maxTilt * 2;

            card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
            card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
            card.style.setProperty('--tilt-x', `${rx.toFixed(2)}deg`);
            card.style.setProperty('--tilt-y', `${ry.toFixed(2)}deg`);
            card.classList.add('is-tilting');
        }, { passive: true });

        document.addEventListener('pointerout', e => {
            const card = e.target.closest?.(tiltSelectors);
            if (!card) return;
            if (e.relatedTarget && card.contains(e.relatedTarget)) return;
            card.classList.remove('is-tilting');
            card.style.setProperty('--tilt-x', '0deg');
            card.style.setProperty('--tilt-y', '0deg');
        }, { passive: true });
    }

    /* 4. Smooth Animated KPI Number Counters (easeOutExpo) */
    function animateCounter(el) {
        if (reducedMotion || el.dataset.counted === '1') return;
        const raw = (el.textContent || '').trim();
        const match = raw.match(/^([^\d\-]*)([\d,]+(?:\.\d+)?)(.*)$/);
        if (!match) return;
        const [, prefix, numStr, suffix] = match;
        const target = parseFloat(numStr.replace(/,/g, ''));
        if (!Number.isFinite(target) || target === 0) return;

        const isDecimal = numStr.includes('.');
        const decimals = isDecimal ? (numStr.split('.')[1]?.length || 1) : 0;
        el.dataset.counted = '1';
        const duration = 900;
        const start = performance.now();

        function tick(now) {
            const p = Math.min(1, (now - start) / duration);
            const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
            const cur = target * eased;
            const formatted = isDecimal
                ? cur.toFixed(decimals)
                : Math.round(cur).toLocaleString('en-IN');
            el.textContent = `${prefix}${formatted}${suffix}`;
            if (p < 1) requestAnimationFrame(tick);
            else el.textContent = raw; // Guarantee exact final string
        }
        requestAnimationFrame(tick);
    }

    function initCounters() {
        const els = document.querySelectorAll('.stat-tile .stat-val, .stat-card .stat-number');
        if (!els.length || reducedMotion || !('IntersectionObserver' in window)) return;
        const obs = new IntersectionObserver((entries, o) => {
            entries.forEach(en => {
                if (en.isIntersecting) {
                    animateCounter(en.target);
                    o.unobserve(en.target);
                }
            });
        }, { threshold: 0.25 });
        els.forEach(el => obs.observe(el));
    }

    /* 5. Smooth Page Transitions for Same-Origin HTML Links */
    function initPageTransitions() {
        window.addEventListener('pageshow', () => document.body.classList.remove('page-exiting'));
        if (reducedMotion) return;
        document.addEventListener('click', e => {
            const a = e.target.closest?.('a[href]');
            if (!a) return;
            const href = a.getAttribute('href');
            if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:') || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
            if (a.hasAttribute('download') || a.getAttribute('onclick')) return;
            if (!href.endsWith('.html') && !href.includes('.html?')) return;
            e.preventDefault();
            document.body.classList.add('page-exiting');
            setTimeout(() => { window.location.href = href; }, 165);
        });
    }

    /* 6. Live Flight Telemetry Ribbon Population (index.html) */
    function initTelemetryRibbon() {
        const track = document.getElementById('flightTelemetryTrack');
        if (!track || !window.SkyData) return;
        const flights = SkyData.getAllFlights().slice(0, 10);
        const items = flights.map(f => {
            const safe = window.escapeHTML ? window.escapeHTML : (v => String(v));
            return `
                <span class="telemetry-item">
                    <span class="telemetry-dot"></span>
                    <strong class="mono">${safe(f.flight_name)}</strong>
                    <span>${safe(f.sourceCode)} → ${safe(f.destCode)}</span>
                    <span class="telemetry-ac">${safe(f.aircraftShort)}</span>
                    <span class="telemetry-alt">${safe(SkyData.AIRCRAFT_TYPES[f.aircraft]?.cruiseAlt || '36,000 ft')}</span>
                </span>
            `;
        }).join('');
        // Duplicate track once for seamless infinite CSS marquee
        track.innerHTML = items + items;
    }

    /* 7. Dynamic Spotlight Sheen Layer for newly rendered flight cards */
    function boot() {
        document.body.classList.add('motion-ready');
        initAltitudeRail();
        initTelemetryRibbon();
        initScrollReveals();
        initInteractiveTilt();
        initCounters();
        initPageTransitions();

        // Re-observe dynamically added cards (e.g. after flight search)
        if (!reducedMotion && 'MutationObserver' in window) {
            const list = document.getElementById('flightsList') || document.getElementById('tripsList');
            if (list) {
                const mo = new MutationObserver(() => initScrollReveals());
                mo.observe(list, { childList: true });
            }
        }
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
})();
