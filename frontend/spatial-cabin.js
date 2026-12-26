/* ============================================================================
   SKYBOOK — REAL AVIATION SKY, MULTI-AIRCRAFT CUTAWAY & FIRST-PERSON POV
   Supports 3 live sky moods (day / sunset / night), 4 real aircraft silhouettes
   (A320neo, B737 MAX 8, B787-9 Dreamliner, 4-engine A380-800), engine contrails,
   navigation beacons & seamless sky-matched cabin POV views.
   ============================================================================ */

(function (global) {
    'use strict';

    const SKY_PALETTES = {
        day: {
            top: '#185999', mid: '#3a88d0', bot: '#9cd0f8',
            cloudHi: 'rgba(255, 255, 255, 0.88)', cloudLo: 'rgba(182, 214, 244, 0.45)',
            sunColor: 'rgba(255, 252, 232, 0.72)', contrail: 'rgba(255, 255, 255, 0.42)',
            shadow: 'rgba(14, 48, 88, 0.24)', stars: false,
            winTop: '#1f6bb8', winMid: '#5aa6ea', winHorizon: '#e4f2fe', winGround: '#c9dff2',
            ridge1: 'rgba(255,255,255,0.75)', ridge2: 'rgba(218,236,252,0.88)'
        },
        sunset: {
            top: '#142d59', mid: '#3b649c', bot: '#e8b38f',
            cloudHi: 'rgba(255, 236, 214, 0.78)', cloudLo: 'rgba(116, 102, 148, 0.45)',
            sunColor: 'rgba(255, 224, 166, 0.62)', contrail: 'rgba(255, 238, 220, 0.36)',
            shadow: 'rgba(12, 20, 44, 0.34)', stars: false,
            winTop: '#243c72', winMid: '#b57b9c', winHorizon: '#f8cc9c', winGround: '#6f4e62',
            ridge1: 'rgba(246,192,160,0.72)', ridge2: 'rgba(104,84,126,0.82)'
        },
        night: {
            top: '#030a16', mid: '#091b36', bot: '#133158',
            cloudHi: 'rgba(148, 184, 224, 0.22)', cloudLo: 'rgba(22, 46, 82, 0.42)',
            sunColor: 'rgba(214, 232, 255, 0.38)', contrail: 'rgba(195, 220, 255, 0.16)',
            shadow: 'rgba(0, 0, 0, 0.46)', stars: true,
            winTop: '#040d1d', winMid: '#0b2242', winHorizon: '#1d4675', winGround: '#071222',
            ridge1: 'rgba(42,74,118,0.65)', ridge2: 'rgba(16,32,58,0.9)'
        }
    };

    function createSkySeed() {
        const rng = global.SkyData ? global.SkyData.mulberry32(36000) : Math.random;
        const clouds = [];
        for (let i = 0; i < 24; i++) {
            const puffs = [];
            const cnt = 3 + Math.floor(rng() * 4);
            for (let p = 0; p < cnt; p++) {
                puffs.push({ dx: (p - cnt / 2) * (36 + rng() * 20), dy: (rng() - 0.5) * 20, rx: 46 + rng() * 44, ry: 22 + rng() * 22 });
            }
            clouds.push({
                x: rng(), y: rng(), speed: 0.012 + rng() * 0.032,
                scale: 0.7 + rng() * 0.9, layer: i < 10 ? 0 : 1, puffs
            });
        }
        const stars = [];
        for (let i = 0; i < 95; i++) {
            stars.push({ x: rng(), y: rng(), r: 0.7 + rng() * 1.4, phase: rng() * Math.PI * 2 });
        }
        return { clouds, stars };
    }
    const SKY = createSkySeed();

    function drawSkyBackdrop(ctx, w, h, scrollX, timeSec, mood) {
        const pal = SKY_PALETTES[mood] || SKY_PALETTES.day;
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, pal.top);
        bg.addColorStop(0.52, pal.mid);
        bg.addColorStop(1, pal.bot);
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Stars (night mode)
        if (pal.stars) {
            SKY.stars.forEach(s => {
                const tw = 0.45 + 0.55 * Math.sin(timeSec * 1.8 + s.phase);
                ctx.fillStyle = `rgba(235, 244, 255, ${tw * 0.85})`;
                ctx.beginPath(); ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2); ctx.fill();
            });
            // Distant city-light bokeh below cloud deck
            ctx.fillStyle = 'rgba(255, 214, 140, 0.25)';
            for (let i = 0; i < 28; i++) {
                const lx = ((i * 131 - timeSec * 14) % w + w) % w;
                const ly = h * (0.2 + (i % 7) * 0.11);
                ctx.beginPath(); ctx.arc(lx, ly, 1.3, 0, Math.PI * 2); ctx.fill();
            }
        }

        // Sun / Moon atmospheric halo
        const sunX = w * 0.76, sunY = h * 0.18;
        const sun = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, Math.max(w, h) * 0.55);
        sun.addColorStop(0, pal.sunColor);
        sun.addColorStop(0.35, 'rgba(255,255,255,0.08)');
        sun.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = sun;
        ctx.fillRect(0, 0, w, h);

        // Layered cumulus cloud banks drifting rapidly beneath cruising aircraft (moving right-to-left => jet flies left!)
        [0, 1].forEach(layer => {
            SKY.clouds.filter(c => c.layer === layer).forEach(c => {
                const drift = (timeSec * (layer === 0 ? 18 : 42) * (c.speed * 18) + scrollX * (layer === 0 ? 0.08 : 0.18));
                const cx = ((c.x * (w + 480) + drift) % (w + 480)) - 240;
                const cy = c.y * h;
                c.puffs.forEach(p => {
                    const px = cx + p.dx * c.scale, py = cy + p.dy * c.scale;
                    const rx = p.rx * c.scale, ry = p.ry * c.scale;
                    const cg = ctx.createRadialGradient(px, py - ry * 0.25, rx * 0.12, px, py, rx);
                    cg.addColorStop(0, pal.cloudHi);
                    cg.addColorStop(0.65, pal.cloudLo);
                    cg.addColorStop(1, 'rgba(255,255,255,0)');
                    ctx.fillStyle = cg;
                    ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
                });
            });
        });

        // Subtle atmospheric horizon vignette
        const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.3, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(1, 'rgba(3, 12, 26, 0.38)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, w, h);
    }

    function overlayColor(seat, mode) {
        if (mode === 'occupancy') {
            const t = seat.occProb / 100;
            return `rgb(${Math.round(58 + t * 188)},${Math.round(192 - t * 116)},${Math.round(166 - t * 88)})`;
        }
        if (mode === 'comfort') {
            const t = Math.max(0, Math.min(1, (seat.comfort - 55) / 45));
            return `rgb(${Math.round(218 - t * 150)},${Math.round(128 + t * 94)},${Math.round(100 + t * 100)})`;
        }
        if (mode === 'noise') {
            const t = Math.max(0, Math.min(1, (seat.noiseDb - 52) / 22));
            return `rgb(${Math.round(62 + t * 176)},${Math.round(194 - t * 110)},${Math.round(182 - t * 104)})`;
        }
        if (mode === 'yield') {
            const t = Math.max(0, Math.min(1, seat.revYield / 26000));
            return `rgb(${Math.round(102 + t * 145)},${Math.round(112 + t * 92)},${Math.round(130 - t * 44)})`;
        }
        return null;
    }

    // ------------------------------------------------------------------------
    // TOP-DOWN REAL AIRCRAFT CUTAWAY EXPLORER
    // ------------------------------------------------------------------------
    function createFuselageExplorer(canvas, options) {
        const opts = Object.assign({
            seats: [],
            selectedSeats: [],
            aircraftId: 'a320neo',
            skyMood: 'day',
            activeCabin: 'business',
            overlayMode: 'seats',
            interactive: true,
            autoCruise: true,
            onHoverSeat: null,
            onSelectSeat: null,
            onCabinChange: null,
            floatCardEl: null
        }, options || {});

        const ctx = canvas.getContext('2d');
        let dpr = Math.min(window.devicePixelRatio || 1, 2);
        let width = 1200, height = 560, viewScale = 1, lastBob = 0;
        let animId = null, startTime = performance.now();
        let hoveredSeat = null, seatHitBoxes = [];
        let isDragging = false, dragStartX = 0, dragCamStart = 0, didDragMove = false;
        let layoutMeta = null;

        function computeLayout() {
            const spec = (global.SkyData && global.SkyData.AIRCRAFT_TYPES[opts.aircraftId]) || {
                id: 'a320neo', name: 'Airbus A320neo', engines: 2, wingSweep: 225, wingSpan: 245,
                suiteRows: 2, businessRows: 4, economyRows: 8
            };
            const suiteW = spec.suiteRows * 104 + 26;
            const busW = spec.businessRows * 96 + 34;
            const econW = spec.economyRows * 71 + 36;
            const sStart = 236, sEnd = sStart + suiteW;
            const bStart = sEnd + 24, bEnd = bStart + busW;
            const eStart = bEnd + 24, eEnd = eStart + econW;
            const fuseEnd = eEnd + 36;
            const worldW = fuseEnd + 165;
            const fuseH = spec.id === 'a380' ? 216 : spec.id === 'b787' ? 206 : 194;
            layoutMeta = {
                spec, worldW, fuseEnd, fuseH,
                zones: {
                    suite:    { start: sStart, end: sEnd, center: (sStart + sEnd) / 2, label: 'Royal Suite', sub: 'Walnut & Brass Private Suites' },
                    business: { start: bStart, end: bEnd, center: (bStart + bEnd) / 2, label: 'Business Class', sub: 'Emerald Velvet Armchairs · 2–2' },
                    economy:  { start: eStart, end: eEnd, center: (eStart + eEnd) / 2, label: 'Economy Class', sub: 'Crisp Sky-Blue & Ivory Seating · 3–3' }
                }
            };
        }
        computeLayout();

        let cameraX = layoutMeta.zones.business.center;
        let targetCameraX = cameraX;

        function focusCabin(cabinId, immediate) {
            const z = layoutMeta.zones[cabinId] || layoutMeta.zones.business;
            opts.activeCabin = cabinId;
            targetCameraX = z.center;
            if (immediate) cameraX = targetCameraX;
            if (opts.onCabinChange) opts.onCabinChange(cabinId, z);
        }
        focusCabin(opts.activeCabin, true);

        function resize() {
            const rect = canvas.getBoundingClientRect();
            width = Math.max(300, rect.width || canvas.parentElement?.clientWidth || 1200);
            height = Math.max(260, rect.height || canvas.parentElement?.clientHeight || 560);
            viewScale = width < 760 ? Math.max(0.58, width / 760) : 1;
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
        }
        resize();
        window.addEventListener('resize', resize);

        function drawRealisticAircraft(ox, oy, timeSec) {
            const { spec, fuseEnd, fuseH } = layoutMeta;
            const pal = SKY_PALETTES[opts.skyMood] || SKY_PALETTES.day;
            const wingX = ox + layoutMeta.zones.business.center - 60;
            const span = spec.wingSpan;
            const sweep = spec.wingSweep;

            // Contrails streaming behind engines (real high-altitude flying vibe!)
            const enginePositions = spec.engines === 4
                ? [
                    { x: wingX + 70,  y: oy - span * 0.36 },
                    { x: wingX + 165, y: oy - span * 0.72 },
                    { x: wingX + 70,  y: oy + fuseH + span * 0.36 },
                    { x: wingX + 165, y: oy + fuseH + span * 0.72 }
                ]
                : [
                    { x: wingX + 90, y: oy - span * 0.42 },
                    { x: wingX + 90, y: oy + fuseH + span * 0.42 }
                ];

            enginePositions.forEach(ep => {
                const trailLen = 780;
                const cg = ctx.createLinearGradient(ep.x + 88, ep.y, ep.x + 88 + trailLen, ep.y);
                cg.addColorStop(0, pal.contrail);
                cg.addColorStop(1, 'rgba(255,255,255,0)');
                ctx.fillStyle = cg;
                ctx.beginPath();
                ctx.moveTo(ep.x + 86, ep.y + 8);
                ctx.lineTo(ep.x + 86 + trailLen, ep.y - 12);
                ctx.lineTo(ep.x + 86 + trailLen, ep.y + 42);
                ctx.lineTo(ep.x + 86, ep.y + 24);
                ctx.closePath();
                ctx.fill();
            });

            // Subtle cloud drop-shadow
            ctx.fillStyle = pal.shadow;
            ctx.beginPath();
            ctx.ellipse(ox + fuseEnd * 0.54, oy + fuseH * 0.65 + 42, fuseEnd * 0.48, fuseH * 0.5, 0, 0, Math.PI * 2);
            ctx.fill();

            // Aerodynamic Swept Wings (Metallic gradient + flap lines + winglets)
            const drawWing = (isTop) => {
                const dir = isTop ? -1 : 1;
                const rootY = isTop ? oy + 14 : oy + fuseH - 14;
                const tipY = rootY + dir * span;
                const wg = ctx.createLinearGradient(0, rootY, 0, tipY);
                wg.addColorStop(0, '#cfd9e6');
                wg.addColorStop(0.5, '#f4f8fc');
                wg.addColorStop(1, '#b8c8da');
                ctx.fillStyle = wg;
                ctx.strokeStyle = 'rgba(28, 52, 82, 0.42)';
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.moveTo(wingX - 40, rootY);
                ctx.lineTo(wingX + sweep, tipY);
                ctx.lineTo(wingX + sweep + 88, tipY);
                ctx.lineTo(wingX + 205, rootY);
                ctx.closePath();
                ctx.fill(); ctx.stroke();

                // Blue/gold winglet tip
                ctx.fillStyle = '#1c5da0';
                ctx.beginPath();
                ctx.moveTo(wingX + sweep + 6, tipY);
                ctx.lineTo(wingX + sweep + 88, tipY);
                ctx.lineTo(wingX + sweep + 96, tipY + dir * 10);
                ctx.lineTo(wingX + sweep + 26, tipY + dir * 10);
                ctx.closePath();
                ctx.fill();

                // Flap & aileron panel lines
                ctx.strokeStyle = 'rgba(40, 68, 100, 0.25)';
                ctx.lineWidth = 1;
                for (let f = 0.25; f <= 0.78; f += 0.22) {
                    const fx1 = wingX + 160 + (sweep + 55 - 160) * f;
                    const fy1 = rootY + dir * (span * f);
                    ctx.beginPath(); ctx.moveTo(fx1 - 22, fy1); ctx.lineTo(fx1 + 26, fy1); ctx.stroke();
                }

                // Wingtip Navigation Strobe (Red Left/Top, Green Right/Bottom)
                const flash = Math.sin(timeSec * 5.2) > 0.78;
                ctx.fillStyle = isTop ? '#ff4d5a' : '#2ee899';
                ctx.beginPath(); ctx.arc(wingX + sweep + 78, tipY, flash ? 6 : 3.5, 0, Math.PI * 2); ctx.fill();
                if (flash) {
                    ctx.fillStyle = isTop ? 'rgba(255,77,90,0.3)' : 'rgba(46,232,153,0.3)';
                    ctx.beginPath(); ctx.arc(wingX + sweep + 78, tipY, 18, 0, Math.PI * 2); ctx.fill();
                }
            };
            drawWing(true);
            drawWing(false);

            // Turbofan Engines (2 for narrow/787, 4 for A380!)
            enginePositions.forEach(ep => {
                ctx.fillStyle = '#e8eff7';
                ctx.strokeStyle = 'rgba(28, 52, 82, 0.48)';
                ctx.lineWidth = 1.4;
                ctx.beginPath(); ctx.roundRect(ep.x, ep.y, 90, 32, 14); ctx.fill(); ctx.stroke();
                // Dark fan intake + spinning spinner glint
                ctx.fillStyle = '#182433';
                ctx.beginPath(); ctx.roundRect(ep.x - 4, ep.y + 4, 10, 24, 4); ctx.fill();
                // Sky-blue livery stripe + chrome cowl ring
                ctx.fillStyle = '#2b7cc8';
                ctx.fillRect(ep.x + 18, ep.y + 13, 52, 6);
                ctx.fillStyle = '#e6c27a';
                ctx.fillRect(ep.x + 18, ep.y + 19, 52, 2);
                // Exhaust cone
                ctx.fillStyle = '#475569';
                ctx.beginPath(); ctx.moveTo(ep.x + 90, ep.y + 9); ctx.lineTo(ep.x + 104, ep.y + 16); ctx.lineTo(ep.x + 90, ep.y + 23); ctx.closePath(); ctx.fill();
            });

            // Tail Horizontal Stabilizers
            [-1, 1].forEach(dir => {
                const ty = dir === -1 ? oy + 20 : oy + fuseH - 20;
                ctx.fillStyle = '#dce6f2';
                ctx.strokeStyle = 'rgba(28, 52, 82, 0.4)';
                ctx.beginPath();
                ctx.moveTo(ox + fuseEnd - 12, ty);
                ctx.lineTo(ox + fuseEnd + 95, ty + dir * 112);
                ctx.lineTo(ox + fuseEnd + 138, ty + dir * 112);
                ctx.lineTo(ox + fuseEnd + 82, ty);
                ctx.closePath(); ctx.fill(); ctx.stroke();
            });

            // Main Fuselage Body (brushed pearlescent aviation white/aluminum!)
            const shell = ctx.createLinearGradient(0, oy, 0, oy + fuseH);
            shell.addColorStop(0, '#eef4fb');
            shell.addColorStop(0.14, '#c7d5e6');
            shell.addColorStop(0.45, '#ffffff');
            shell.addColorStop(0.84, '#c4d2e3');
            shell.addColorStop(1, '#8ea2ba');
            ctx.fillStyle = shell;
            ctx.beginPath();
            ctx.moveTo(ox + 225, oy);
            ctx.lineTo(ox + fuseEnd, oy);
            ctx.quadraticCurveTo(ox + fuseEnd + 145, oy + 20, ox + fuseEnd + 160, oy + fuseH * 0.5);
            ctx.quadraticCurveTo(ox + fuseEnd + 145, oy + fuseH - 20, ox + fuseEnd, oy + fuseH);
            ctx.lineTo(ox + 225, oy + fuseH);
            ctx.quadraticCurveTo(ox + 34, oy + fuseH - 16, ox + 10, oy + fuseH * 0.5);
            ctx.quadraticCurveTo(ox + 34, oy + 16, ox + 225, oy);
            ctx.closePath();
            ctx.fill();
            ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(20, 42, 70, 0.5)'; ctx.stroke();

            // Cockpit panoramic windshield + reflective glare
            ctx.fillStyle = '#0f2238';
            ctx.beginPath();
            ctx.moveTo(ox + 96, oy + fuseH * 0.5 - 35);
            ctx.quadraticCurveTo(ox + 64, oy + fuseH * 0.5, ox + 96, oy + fuseH * 0.5 + 35);
            ctx.lineTo(ox + 130, oy + fuseH * 0.5 + 26);
            ctx.quadraticCurveTo(ox + 110, oy + fuseH * 0.5, ox + 130, oy + fuseH * 0.5 - 26);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(157, 209, 252, 0.6)'; ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.moveTo(ox + 84, oy + fuseH * 0.5 - 22); ctx.lineTo(ox + 116, oy + fuseH * 0.5 - 8); ctx.stroke();

            // Nose livery accent + Aircraft code badge near cockpit
            ctx.fillStyle = '#1c5da0';
            ctx.beginPath(); ctx.roundRect(ox + 150, oy + fuseH * 0.5 - 2, 46, 4, 2); ctx.fill();
            ctx.fillStyle = '#e6c27a';
            ctx.font = '700 9px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText(spec.shortName, ox + 174, oy + fuseH * 0.5 - 10);

            // Real fuselage doors & overwing exits
            ctx.fillStyle = '#334155';
            [layoutMeta.zones.suite.start - 18, layoutMeta.zones.business.start - 16, layoutMeta.zones.economy.end + 8].forEach(dx => {
                ctx.fillRect(ox + dx, oy + 1, 14, 8);
                ctx.fillRect(ox + dx, oy + fuseH - 9, 14, 8);
            });

            // Cutaway inner interior recess
            ctx.fillStyle = '#0d1a2c';
            ctx.beginPath();
            ctx.roundRect(ox + 218, oy + 12, fuseEnd - 210, fuseH - 24, 16);
            ctx.fill();

            // Fuselage window ovals (larger on B787 Dreamliner!)
            const winW = spec.id === 'b787' ? 16 : 12;
            ctx.fillStyle = opts.skyMood === 'night' ? '#fde6b0' : '#dff1ff';
            for (let wx = 240; wx < fuseEnd - 12; wx += 28) {
                ctx.beginPath(); ctx.roundRect(ox + wx, oy + 3.5, winW, 5, 2.5); ctx.fill();
                ctx.beginPath(); ctx.roundRect(ox + wx, oy + fuseH - 8.5, winW, 5, 2.5); ctx.fill();
            }

            // Red anti-collision belly/top beacon pulse
            if (Math.sin(timeSec * 3.2) > 0.85) {
                ctx.fillStyle = 'rgba(255, 70, 70, 0.9)';
                ctx.beginPath(); ctx.arc(ox + layoutMeta.zones.business.center, oy + 8, 5, 0, Math.PI * 2); ctx.fill();
            }
        }

        function drawCabinFloorsAndSeats(ox, oy) {
            const { fuseH, zones } = layoutMeta;
            const innerY = oy + 14, innerH = fuseH - 28;

            // ROYAL SUITE FLOOR (Walnut & Brass)
            const sz = zones.suite;
            const wg = ctx.createLinearGradient(0, innerY, 0, innerY + innerH);
            wg.addColorStop(0, '#4f2916'); wg.addColorStop(0.5, '#6b3b22'); wg.addColorStop(1, '#3d1e0f');
            ctx.fillStyle = wg; ctx.fillRect(ox + sz.start - 10, innerY, sz.end - sz.start + 20, innerH);
            ctx.fillStyle = '#25130a'; ctx.fillRect(ox + sz.start - 10, innerY + innerH / 2 - 22, sz.end - sz.start + 20, 44);
            ctx.strokeStyle = 'rgba(230,194,122,0.5)'; ctx.lineWidth = 1.2;
            ctx.strokeRect(ox + sz.start - 10, innerY + innerH / 2 - 19, sz.end - sz.start + 20, 38);

            // BUSINESS FLOOR (Emerald-Teal + Cream diamond carpet)
            const bz = zones.business;
            ctx.fillStyle = '#18322f'; ctx.fillRect(ox + bz.start - 10, innerY, bz.end - bz.start + 20, innerH);
            ctx.fillStyle = '#dfd4bc'; ctx.fillRect(ox + bz.start - 10, innerY + innerH / 2 - 16, bz.end - bz.start + 20, 32);
            ctx.fillStyle = '#1c5da0';
            for (let x = bz.start; x < bz.end; x += 28) {
                ctx.beginPath(); ctx.moveTo(ox + x, innerY + innerH / 2); ctx.lineTo(ox + x + 8, innerY + innerH / 2 - 6);
                ctx.lineTo(ox + x + 16, innerY + innerH / 2); ctx.lineTo(ox + x + 8, innerY + innerH / 2 + 6); ctx.closePath(); ctx.fill();
            }

            // ECONOMY FLOOR (Deep aviation navy carpet + crisp aisle strip)
            const ez = zones.economy;
            ctx.fillStyle = '#192f4d'; ctx.fillRect(ox + ez.start - 10, innerY, ez.end - ez.start + 20, innerH);
            ctx.fillStyle = '#8ebce6'; ctx.fillRect(ox + ez.start - 10, innerY + innerH / 2 - 11, ez.end - ez.start + 20, 22);

            // Bulkheads
            [sz.end + 10, bz.end + 10].forEach(bx => {
                ctx.fillStyle = '#e6c27a'; ctx.fillRect(ox + bx - 3, innerY, 6, innerH);
                ctx.fillStyle = '#0d1a2c'; ctx.fillRect(ox + bx - 1.5, innerY, 3, innerH);
            });

            // Seats (exact 1:1 map with SkyData.generateCabinSeats!)
            seatHitBoxes = [];
            (opts.seats || []).forEach(seat => {
                const isSelected = opts.selectedSeats.includes(seat.id);
                const isHovered = hoveredSeat && hoveredSeat.id === seat.id;
                let sx = 0, sy = 0, sw = 28, sh = 24;

                if (seat.cabin === 'suite') {
                    const idx = seat.row - 1;
                    sx = ox + sz.start + 12 + idx * 104;
                    sw = 86; sh = Math.min(58, (innerH - 54) / 2);
                    sy = seat.col === 'A' ? innerY + 4 : innerY + innerH - sh - 4;
                    ctx.fillStyle = '#381c0f'; ctx.beginPath(); ctx.roundRect(sx - 3, sy - 2, sw + 6, sh + 4, 8); ctx.fill();
                    ctx.strokeStyle = isSelected ? '#fff2c2' : isHovered ? '#e6c27a' : 'rgba(230,194,122,0.5)';
                    ctx.lineWidth = isSelected ? 2.5 : 1.2; ctx.stroke();
                    const ov = overlayColor(seat, opts.overlayMode);
                    ctx.fillStyle = ov || (seat.booked ? 'rgba(72,62,56,0.72)' : isSelected ? '#e6c27a' : '#f4ead2');
                    ctx.beginPath(); ctx.roundRect(sx + 2, sy + 5, sw - 4, sh - 10, 6); ctx.fill();
                    ctx.fillStyle = seat.booked ? '#3d332d' : '#1f6258';
                    ctx.beginPath(); ctx.roundRect(sx + 6, sy + 9, 18, sh - 18, 4); ctx.fill();
                } else if (seat.cabin === 'business') {
                    const idx = seat.row - 6;
                    sx = ox + bz.start + 14 + idx * 96;
                    sw = 58; sh = 28;
                    const gap = innerH - 122;
                    const colMap = { A: 4, C: 36, H: innerH - 64, K: innerH - 32 };
                    sy = innerY + (colMap[seat.col] || 0);
                    ctx.fillStyle = isSelected ? '#fff2c2' : isHovered ? '#6bb6f5' : '#8d6d43';
                    ctx.beginPath(); ctx.roundRect(sx - 2, sy - 2, sw + 4, sh + 4, 7); ctx.fill();
                    const ov = overlayColor(seat, opts.overlayMode);
                    ctx.fillStyle = ov || (seat.booked ? '#36414f' : isSelected ? '#e6c27a' : '#1f6d61');
                    ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, 6); ctx.fill();
                    ctx.fillStyle = seat.booked ? '#495566' : (isSelected ? '#fff4cf' : '#3ea091');
                    ctx.beginPath(); ctx.roundRect(sx + 4, sy + 3, 12, sh - 6, 4); ctx.fill();
                } else {
                    const idx = seat.row - 12;
                    sx = ox + ez.start + 14 + idx * 71;
                    sw = 42; sh = 19;
                    const colMap = { A: 3, B: 24, C: 45, D: innerH - 64, E: innerH - 43, F: innerH - 22 };
                    sy = innerY + (colMap[seat.col] || 0);
                    const ov = overlayColor(seat, opts.overlayMode);
                    ctx.fillStyle = ov || (seat.booked ? '#324256' : isSelected ? '#e6c27a' : '#d5e4f3');
                    ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, 5); ctx.fill();
                    ctx.fillStyle = seat.booked ? '#41536a' : (isSelected ? '#fff3cf' : '#ffffff');
                    ctx.beginPath(); ctx.roundRect(sx + 3, sy + 2, 8, sh - 4, 3); ctx.fill();
                    if (isSelected || isHovered) {
                        ctx.strokeStyle = isSelected ? '#fff3cf' : '#6bb6f5'; ctx.lineWidth = 2;
                        ctx.strokeRect(sx - 1, sy - 1, sw + 2, sh + 2);
                    }
                }

                ctx.fillStyle = seat.booked
                    ? 'rgba(255,255,255,0.38)'
                    : (opts.overlayMode !== 'seats' ? '#071426' : (seat.cabin === 'business' ? '#e8f8f5' : '#0f2035'));
                ctx.font = `700 ${seat.cabin === 'suite' ? 11 : seat.cabin === 'business' ? 10 : 8.5}px "JetBrains Mono", monospace`;
                ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                ctx.fillText(seat.booked ? '×' : seat.id, sx + sw * 0.56, sy + sh * 0.52);

                seatHitBoxes.push({ seat, x: sx, y: sy, w: sw, h: sh });
            });
        }

        function updateFloatCard(box) {
            const el = opts.floatCardEl;
            if (!el) return;
            if (!box) { el.classList.remove('visible'); return; }
            const s = box.seat;
            const rect = canvas.getBoundingClientRect();
            const scaleX = rect.width / width, scaleY = rect.height / height;
            const sx = width * 0.5 + (box.x + box.w / 2) * viewScale;
            const sy = height * 0.5 + lastBob + box.y * viewScale;
            el.style.left = `${Math.max(92, Math.min(rect.width - 92, sx * scaleX))}px`;
            el.style.top = `${Math.max(98, sy * scaleY)}px`;
            const tierName = global.SkyData ? global.SkyData.CABIN_TIERS[s.cabin].label : s.cabin;
            const priceText = global.SkyData ? global.SkyData.formatINR(s.price) : `₹${s.price}`;
            el.innerHTML = `
                <div class="sf-pos">${s.position}</div>
                <div class="sf-id">${s.id}</div>
                <div class="sf-meta">${s.booked ? (s.userBooked ? 'Booked by You' : 'Occupied') : `${tierName} · ${priceText} · ${s.comfort}/100`}</div>
            `;
            el.classList.add('visible');
        }

        function render(now) {
            const timeSec = (now - startTime) * 0.001;
            cameraX += (targetCameraX - cameraX) * 0.09;
            ctx.save(); ctx.scale(dpr, dpr);
            drawSkyBackdrop(ctx, width, height, cameraX, timeSec, opts.skyMood);
            const bob = opts.autoCruise ? Math.sin(timeSec * 1.1) * 3.5 : 0;
            lastBob = bob;
            ctx.save();
            ctx.translate(width * 0.5, height * 0.5 + bob);
            ctx.scale(viewScale, viewScale);
            const ox = -cameraX;
            const oy = -layoutMeta.fuseH * 0.5;
            drawRealisticAircraft(ox, oy, timeSec);
            drawCabinFloorsAndSeats(ox, oy);
            ctx.restore();
            ctx.restore();
            animId = requestAnimationFrame(render);
        }
        animId = requestAnimationFrame(render);

        function getCanvasPoint(e) {
            const rect = canvas.getBoundingClientRect();
            return { x: e.clientX - rect.left, y: e.clientY - rect.top };
        }
        function hitTest(px, py) {
            const wx = (px - width * 0.5) / viewScale;
            const wy = (py - height * 0.5 - lastBob) / viewScale;
            for (let i = seatHitBoxes.length - 1; i >= 0; i--) {
                const b = seatHitBoxes[i];
                if (wx >= b.x && wx <= b.x + b.w && wy >= b.y && wy <= b.y + b.h) return b;
            }
            return null;
        }

        if (opts.interactive) {
            canvas.addEventListener('pointerdown', e => {
                if (e.pointerType === 'mouse' && e.button !== 0) return;
                isDragging = true; didDragMove = false; dragStartX = e.clientX; dragCamStart = targetCameraX;
            });
            window.addEventListener('pointermove', e => {
                if (isDragging) {
                    const dx = e.clientX - dragStartX;
                    if (Math.abs(dx) > 6) didDragMove = true;
                    targetCameraX = Math.max(220, Math.min(layoutMeta.fuseEnd - 120, dragCamStart - (dx / viewScale) * 1.05));
                    return;
                }
                if (e.pointerType === 'touch') return;
                const pt = getCanvasPoint(e);
                const box = hitTest(pt.x, pt.y);
                hoveredSeat = box ? box.seat : null;
                canvas.style.cursor = box ? (box.seat.booked ? 'not-allowed' : 'pointer') : 'grab';
                updateFloatCard(box);
                if (opts.onHoverSeat && box) opts.onHoverSeat(box.seat);
            });
            window.addEventListener('pointerup', e => {
                if (!isDragging) return;
                isDragging = false;
                if (!didDragMove) {
                    const pt = getCanvasPoint(e);
                    const box = hitTest(pt.x, pt.y);
                    if (box && opts.onSelectSeat) opts.onSelectSeat(box.seat);
                } else {
                    let bestCabin = 'business', bestDist = Infinity;
                    Object.entries(layoutMeta.zones).forEach(([id, z]) => {
                        const d = Math.abs(targetCameraX - z.center);
                        if (d < bestDist) { bestDist = d; bestCabin = id; }
                    });
                    if (bestCabin !== opts.activeCabin) {
                        opts.activeCabin = bestCabin;
                        if (opts.onCabinChange) opts.onCabinChange(bestCabin, layoutMeta.zones[bestCabin]);
                    }
                }
            });
        }

        return {
            focusCabin,
            setOverlayMode(mode) { opts.overlayMode = mode; },
            setSelectedSeats(ids) { opts.selectedSeats = ids.slice(); },
            setSeats(list) { opts.seats = list; },
            setSkyMood(mood) { opts.skyMood = mood; },
            setAircraft(aircraftId, newSeats) {
                opts.aircraftId = aircraftId;
                if (newSeats) opts.seats = newSeats;
                computeLayout();
                focusCabin(opts.activeCabin, false);
            },
            destroy() { if (animId) cancelAnimationFrame(animId); window.removeEventListener('resize', resize); }
        };
    }

    // ------------------------------------------------------------------------
    // FIRST-PERSON CABIN WINDOW POV (Sky-matched!)
    // ------------------------------------------------------------------------
    function drawSkyWindow(ctx, x, y, w, h, r, timeSec, mood, showWing) {
        const pal = SKY_PALETTES[mood] || SKY_PALETTES.day;
        ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.clip();
        const sky = ctx.createLinearGradient(0, y, 0, y + h);
        sky.addColorStop(0, pal.winTop); sky.addColorStop(0.55, pal.winMid); sky.addColorStop(0.84, pal.winHorizon); sky.addColorStop(1, pal.winGround);
        ctx.fillStyle = sky; ctx.fillRect(x, y, w, h);

        if (pal.stars) {
            ctx.fillStyle = 'rgba(240,248,255,0.85)';
            for (let i = 0; i < 30; i++) ctx.fillRect(x + ((i * 73) % w), y + ((i * 39) % (h * 0.6)), 2, 2);
        } else {
            const sg = ctx.createRadialGradient(x + w * 0.65, y + h * 0.56, 8, x + w * 0.65, y + h * 0.56, w * 0.36);
            sg.addColorStop(0, 'rgba(255,250,224,0.95)'); sg.addColorStop(0.28, 'rgba(255,220,160,0.45)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = sg; ctx.fillRect(x, y, w, h);
        }

        // Cloud sea scrolling past window
        const shift = (timeSec * 22) % 120;
        ctx.fillStyle = pal.ridge1;
        ctx.beginPath(); ctx.moveTo(x - 40, y + h);
        for (let cx = -40; cx <= w + 60; cx += 52) {
            ctx.quadraticCurveTo(x + cx + 24 - shift * 0.5, y + h * 0.68 + Math.sin(cx * 0.04) * 14, x + cx + 52 - shift * 0.5, y + h * 0.78);
        }
        ctx.lineTo(x + w + 40, y + h); ctx.closePath(); ctx.fill();

        ctx.fillStyle = pal.ridge2;
        ctx.beginPath(); ctx.moveTo(x - 40, y + h);
        for (let cx = -40; cx <= w + 60; cx += 62) {
            ctx.quadraticCurveTo(x + cx + 30 - shift, y + h * 0.79 + Math.cos(cx * 0.03) * 12, x + cx + 62 - shift, y + h * 0.87);
        }
        ctx.lineTo(x + w + 40, y + h); ctx.closePath(); ctx.fill();

        // Swept silver airplane wing & wingtip strobe outside!
        if (showWing) {
            ctx.fillStyle = mood === 'night' ? '#4f647d' : '#eef4fa';
            ctx.beginPath();
            ctx.moveTo(x + w * 0.42, y + h * 0.88); ctx.lineTo(x + w * 1.02, y + h * 0.78);
            ctx.lineTo(x + w * 1.02, y + h * 0.85); ctx.lineTo(x + w * 0.34, y + h * 0.96);
            ctx.closePath(); ctx.fill();
            // Red nav beacon on wingtip
            if (Math.sin(timeSec * 4) > 0.4) {
                ctx.fillStyle = '#ff5260'; ctx.beginPath(); ctx.arc(x + w * 0.96, y + h * 0.8, 5, 0, Math.PI * 2); ctx.fill();
            }
        }
        ctx.restore();
    }

    function createCabinPOVController(canvas) {
        const ctx = canvas.getContext('2d');
        let animId = null, currentSeat = null, skyMood = 'day';
        let lookX = 0, lookY = 0, targetLookX = 0, targetLookY = 0;
        let dragging = false, lastX = 0, lastY = 0, t0 = performance.now(), dpr = 1, w = 1280, h = 720;

        function resize() {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = window.innerWidth; h = window.innerHeight;
            canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
        }

        function drawEconomyPOV(t, px, py) {
            const wall = ctx.createLinearGradient(0, 0, w, h);
            wall.addColorStop(0, '#c2d3e6'); wall.addColorStop(0.5, '#e8f0f8'); wall.addColorStop(1, '#8ea6c2');
            ctx.fillStyle = wall; ctx.fillRect(0, 0, w, h);
            // Boeing Sky Interior blue LED ceiling cove!
            const cove = ctx.createLinearGradient(0, 0, 0, h * 0.28);
            cove.addColorStop(0, '#124a8a'); cove.addColorStop(0.65, '#4b9be4'); cove.addColorStop(1, '#dcebfa');
            ctx.fillStyle = cove;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, 0);
            ctx.lineTo(w, h * 0.2 + py * 0.3); ctx.quadraticCurveTo(w * 0.5, h * 0.28 + py * 0.4, 0, h * 0.2 + py * 0.3); ctx.closePath(); ctx.fill();

            const compact = w < 640;
            const wx = (compact ? w * 0.14 : w * 0.42) + px * 0.5, wy = h * 0.22 + py * 0.4, ww = compact ? w * 0.72 : w * 0.46, wh = compact ? h * 0.36 : h * 0.48;
            drawSkyWindow(ctx, wx, wy, ww, wh, 54, t, skyMood, true);
            ctx.lineWidth = 14; ctx.strokeStyle = '#cbd8e6'; ctx.beginPath(); ctx.roundRect(wx, wy, ww, wh, 54); ctx.stroke();

            // Aviation seats receding in perspective
            const rows = compact
                ? [{ x: w * 0.12 + px * 0.85, y: h * 0.58 + py * 0.7, s: 0.76 }, { x: w * 0.42 + px * 0.65, y: h * 0.56 + py * 0.5, s: 0.62 }]
                : [{ x: w * 0.08 + px * 0.9, y: h * 0.52 + py * 0.8, s: 1.08 }, { x: w * 0.22 + px * 0.7, y: h * 0.48 + py * 0.6, s: 0.84 }, { x: w * 0.34 + px * 0.5, y: h * 0.46 + py * 0.45, s: 0.66 }];
            rows.forEach(r => {
                const bw = 136 * r.s, bh = 250 * r.s;
                const sg = ctx.createLinearGradient(r.x, r.y, r.x + bw, r.y + bh);
                sg.addColorStop(0, '#275182'); sg.addColorStop(1, '#132c4d');
                ctx.fillStyle = sg; ctx.beginPath(); ctx.roundRect(r.x, r.y, bw, bh, 18 * r.s); ctx.fill();
                ctx.fillStyle = '#f8f5ef'; ctx.beginPath(); ctx.roundRect(r.x + 12 * r.s, r.y - 6 * r.s, bw - 24 * r.s, 72 * r.s, 10 * r.s); ctx.fill();
            });
        }

        function drawBusinessPOV(t, px, py) {
            const wood = ctx.createLinearGradient(0, 0, 0, h);
            wood.addColorStop(0, '#102136'); wood.addColorStop(0.32, '#1f364d'); wood.addColorStop(0.75, '#152230'); wood.addColorStop(1, '#09111c');
            ctx.fillStyle = wood; ctx.fillRect(0, 0, w, h);

            for (let i = 0; i < 4; i++) {
                const lx = w * (0.28 + i * 0.14) + px * (0.25 + i * 0.08), ly = h * 0.11 + i * 16 + py * 0.3, rad = 52 - i * 8;
                const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, rad * 2.4);
                glow.addColorStop(0, 'rgba(255,244,214,0.92)'); glow.addColorStop(0.3, 'rgba(130,192,248,0.35)'); glow.addColorStop(1, 'rgba(0,0,0,0)');
                ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(lx, ly, rad * 2.4, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#fff8e8'; ctx.beginPath(); ctx.ellipse(lx, ly, rad, rad * 0.3, 0, 0, Math.PI * 2); ctx.fill();
            }

            const compact = w < 640;
            const wx = (compact ? w * 0.08 : w * 0.04) + px * 0.4, wy = h * 0.23 + py * 0.4, ww = compact ? w * 0.84 : w * 0.46, wh = compact ? h * 0.36 : h * 0.5;
            drawSkyWindow(ctx, wx, wy, ww, wh, 32, t, skyMood, true);
            ctx.lineWidth = 10; ctx.strokeStyle = '#c89d58'; ctx.beginPath(); ctx.roundRect(wx, wy, ww, wh, 32); ctx.stroke();
            ctx.fillStyle = '#12423c'; ctx.beginPath(); ctx.roundRect(wx - 28, wy - 8, 56, wh + 32, 12); ctx.fill(); ctx.beginPath(); ctx.roundRect(wx + ww - 24, wy - 8, 56, wh + 32, 12); ctx.fill();

            const chairs = compact
                ? [{ x: w * 0.14 + px * 0.85, y: h * 0.59 + py * 0.7, s: 0.82 }, { x: w * 0.54 + px * 0.65, y: h * 0.57 + py * 0.55, s: 0.7 }]
                : [{ x: w * 0.18 + px * 0.95, y: h * 0.49 + py * 0.85, s: 1.15 }, { x: w * 0.36 + px * 0.72, y: h * 0.46 + py * 0.65, s: 0.9 }, { x: w * 0.66 + px * 0.75, y: h * 0.47 + py * 0.65, s: 0.9 }];
            chairs.forEach(c => {
                const bw = 150 * c.s, bh = 250 * c.s;
                const cg = ctx.createLinearGradient(c.x, c.y, c.x + bw, c.y + bh);
                cg.addColorStop(0, '#2a7b6f'); cg.addColorStop(0.55, '#194f47'); cg.addColorStop(1, '#0f332e');
                ctx.fillStyle = cg; ctx.beginPath(); ctx.roundRect(c.x, c.y, bw, bh, 20 * c.s); ctx.fill();
                ctx.fillStyle = '#328f81'; ctx.beginPath(); ctx.roundRect(c.x + 16 * c.s, c.y - 24 * c.s, bw - 32 * c.s, 48 * c.s, 14 * c.s); ctx.fill();
                ctx.strokeStyle = 'rgba(230,194,122,0.58)'; ctx.lineWidth = 2; ctx.strokeRect(c.x + 8 * c.s, c.y + 26 * c.s, bw - 16 * c.s, bh * 0.52);
            });
        }

        function drawRoyalSuitePOV(t, px, py) {
            const wall = ctx.createLinearGradient(0, 0, w, h);
            wall.addColorStop(0, '#3e1c0e'); wall.addColorStop(0.4, '#6e371c'); wall.addColorStop(0.75, '#4d2412'); wall.addColorStop(1, '#221007');
            ctx.fillStyle = wall; ctx.fillRect(0, 0, w, h);

            [[w * 0.56, h * 0.36, 74], [w * 0.74, h * 0.42, 56], [w * 0.9, h * 0.36, 74]].forEach(([cx, cy, s]) => {
                ctx.strokeStyle = 'rgba(235,198,126,0.82)'; ctx.lineWidth = 2.2;
                ctx.beginPath(); ctx.moveTo(cx + px * 0.55, cy + py * 0.45 - s); ctx.lineTo(cx + px * 0.55 + s, cy + py * 0.45);
                ctx.lineTo(cx + px * 0.55, cy + py * 0.45 + s); ctx.lineTo(cx + px * 0.55 - s, cy + py * 0.45); ctx.closePath(); ctx.stroke();
            });

            const compact = w < 640;
            const wx = (compact ? w * 0.1 : w * 0.03) + px * 0.4, wy = h * 0.21 + py * 0.35, ww = compact ? w * 0.8 : w * 0.34, wh = compact ? h * 0.38 : h * 0.58;
            drawSkyWindow(ctx, wx, wy, ww, wh, 26, t, skyMood, false);
            ctx.lineWidth = 8; ctx.strokeStyle = '#d4aa60'; ctx.beginPath(); ctx.roundRect(wx, wy, ww, wh, 26); ctx.stroke();

            const bx = (compact ? w * 0.08 : w * 0.25) + px * 0.8, by = (compact ? h * 0.65 : h * 0.61) + py * 0.7;
            const bwSuite = compact ? w * 0.84 : w * 0.56;
            ctx.fillStyle = '#1f4f46'; ctx.beginPath(); ctx.roundRect(bx + 12, by - 42, bwSuite - 24, 88, 16); ctx.fill();
            ctx.strokeStyle = '#e6c27a'; ctx.lineWidth = 2; ctx.stroke();
            ctx.fillStyle = '#faf5ea'; ctx.beginPath(); ctx.roundRect(bx + 26, by + 2, bwSuite * 0.38, 60, 12); ctx.fill();
            ctx.beginPath(); ctx.roundRect(bx + bwSuite * 0.52, by + 2, bwSuite * 0.38, 60, 12); ctx.fill();
            ctx.fillStyle = '#ede2cd'; ctx.beginPath(); ctx.roundRect(bx, by + 54, bwSuite, h * 0.34, 20); ctx.fill();
            ctx.fillStyle = '#1c5da0'; ctx.beginPath(); ctx.roundRect(bx + bwSuite * 0.28, by + 122, bwSuite * 0.44, 90, 12); ctx.fill();
        }

        function render(now) {
            if (!currentSeat) return;
            const t = (now - t0) * 0.001;
            lookX += (targetLookX - lookX) * 0.08; lookY += (targetLookY - lookY) * 0.08;
            ctx.save(); ctx.scale(dpr, dpr);
            if (currentSeat.cabin === 'suite') drawRoyalSuitePOV(t, lookX, lookY);
            else if (currentSeat.cabin === 'business') drawBusinessPOV(t, lookX, lookY);
            else drawEconomyPOV(t, lookX, lookY);
            ctx.restore();
            animId = requestAnimationFrame(render);
        }

        canvas.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; lastY = e.clientY; });
        window.addEventListener('pointermove', e => {
            if (dragging) {
                targetLookX = Math.max(-65, Math.min(65, targetLookX + (e.clientX - lastX) * 0.28));
                targetLookY = Math.max(-32, Math.min(32, targetLookY + (e.clientY - lastY) * 0.22));
                lastX = e.clientX; lastY = e.clientY;
            } else if (currentSeat) {
                targetLookX = ((e.clientX / window.innerWidth) - 0.5) * -36;
                targetLookY = ((e.clientY / window.innerHeight) - 0.5) * -18;
            }
        });
        window.addEventListener('pointerup', () => { dragging = false; });
        window.addEventListener('resize', resize);

        return {
            open(seat, mood) {
                currentSeat = seat;
                if (mood) skyMood = mood;
                lookX = 0; lookY = 0; targetLookX = 0; targetLookY = 0;
                resize();
                if (!animId) animId = requestAnimationFrame(render);
            },
            setSkyMood(mood) { skyMood = mood; },
            close() { currentSeat = null; if (animId) { cancelAnimationFrame(animId); animId = null; } }
        };
    }

    function drawDestinationThumb(canvas, seedText) {
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const w = canvas.width = 320, h = canvas.height = 280;
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#124a8a'); g.addColorStop(0.55, '#59a6e8'); g.addColorStop(1, '#dceefe');
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(255,250,224,0.9)'; ctx.beginPath(); ctx.arc(w * 0.68, h * 0.3, 30, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath(); ctx.ellipse(90, 200, 95, 38, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(220, 214, 110, 42, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(18,54,96,0.7)'; ctx.lineWidth = 2; ctx.setLineDash([5, 5]);
        ctx.beginPath(); ctx.moveTo(28, h * 0.68); ctx.quadraticCurveTo(w * 0.5, h * 0.18, w - 26, h * 0.56); ctx.stroke();
        ctx.fillStyle = '#0e2847'; ctx.font = '700 18px "JetBrains Mono", monospace';
        ctx.fillText(String(seedText || 'SKY').slice(0, 3).toUpperCase(), 20, 36);
    }

    function buildBarcodeSVG(code) {
        const seed = global.SkyData ? global.SkyData.hashString(code || 'SKYBOOK') : 42;
        const rng = global.SkyData ? global.SkyData.mulberry32(seed) : Math.random;
        let x = 2; const bars = [];
        while (x < 98) {
            const bw = rng() > 0.65 ? 3.2 : rng() > 0.3 ? 1.8 : 1.0;
            if (rng() > 0.28) bars.push(`<rect x="${x.toFixed(1)}" y="0" width="${bw.toFixed(1)}" height="46" fill="#0e1e33"/>`);
            x += bw + (rng() > 0.5 ? 1.8 : 1.1);
        }
        return `<svg viewBox="0 0 100 46" preserveAspectRatio="none" class="bp-barcode-svg">${bars.join('')}</svg>`;
    }

    function drawCabinPreviewCard(canvas, cabinId) {
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const w = canvas.width = 520, h = canvas.height = 280;
        if (cabinId === 'suite') {
            const g = ctx.createLinearGradient(0, 0, w, h);
            g.addColorStop(0, '#3a1b0e'); g.addColorStop(0.55, '#6e371c'); g.addColorStop(1, '#221007');
            ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
            drawSkyWindow(ctx, 22, 28, 175, 195, 20, 1, 'sunset', false);
            ctx.strokeStyle = 'rgba(235,198,126,0.85)'; ctx.lineWidth = 2;
            [295, 420].forEach(cx => { ctx.beginPath(); ctx.moveTo(cx, 54); ctx.lineTo(cx+40, 94); ctx.lineTo(cx, 134); ctx.lineTo(cx-40, 94); ctx.closePath(); ctx.stroke(); });
            ctx.fillStyle = '#1f4f46'; ctx.beginPath(); ctx.roundRect(206, 162, 282, 48, 10); ctx.fill();
            ctx.fillStyle = '#f8f0df'; ctx.beginPath(); ctx.roundRect(220, 186, 114, 42, 8); ctx.fill(); ctx.beginPath(); ctx.roundRect(352, 186, 114, 42, 8); ctx.fill();
            ctx.fillStyle = '#e8d7b8'; ctx.beginPath(); ctx.roundRect(200, 218, 294, 62, 10); ctx.fill();
        } else if (cabinId === 'business') {
            const g = ctx.createLinearGradient(0, 0, 0, h);
            g.addColorStop(0, '#0f2035'); g.addColorStop(0.5, '#1d364d'); g.addColorStop(1, '#0b1624');
            ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
            drawSkyWindow(ctx, 18, 34, 214, 178, 22, 2, 'day', true);
            ctx.fillStyle = '#12423c'; ctx.fillRect(10, 32, 24, 185); ctx.fillRect(218, 32, 24, 185);
            [274, 378].forEach((cx, i) => {
                ctx.fillStyle = i === 0 ? '#247165' : '#1b554c'; ctx.beginPath(); ctx.roundRect(cx, 106, 86, 148, 14); ctx.fill();
                ctx.fillStyle = '#338f80'; ctx.beginPath(); ctx.roundRect(cx + 8, 86, 70, 32, 10); ctx.fill();
            });
        } else {
            const g = ctx.createLinearGradient(0, 0, w, h);
            g.addColorStop(0, '#124a8a'); g.addColorStop(0.42, '#b8d4ee'); g.addColorStop(1, '#84a5c7');
            ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
            drawSkyWindow(ctx, 256, 32, 234, 170, 36, 3, 'day', true);
            ctx.lineWidth = 8; ctx.strokeStyle = '#d3e1ef'; ctx.beginPath(); ctx.roundRect(256, 32, 234, 170, 36); ctx.stroke();
            [42, 148].forEach(cx => {
                ctx.fillStyle = '#244e80'; ctx.beginPath(); ctx.roundRect(cx, 118, 84, 138, 12); ctx.fill();
                ctx.fillStyle = '#faf5ea'; ctx.beginPath(); ctx.roundRect(cx + 10, 110, 64, 38, 8); ctx.fill();
            });
        }
    }

    global.SkySpatial = { createFuselageExplorer, createCabinPOVController, drawDestinationThumb, buildBarcodeSVG, drawCabinPreviewCard };
})(window);
