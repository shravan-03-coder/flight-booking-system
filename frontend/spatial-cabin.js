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
            top: '#0f4c8a', mid: '#3282cf', bot: '#9cd2fa', horizonGlow: 'rgba(235, 248, 255, 0.55)',
            cloudCrown: 'rgba(255, 255, 255, 0.94)', cloudBody: 'rgba(228, 241, 253, 0.80)', cloudBase: 'rgba(136, 174, 214, 0.52)',
            cirrus: 'rgba(255, 255, 255, 0.24)',
            sunColor: 'rgba(255, 252, 232, 0.88)', sunRim: 'rgba(255, 238, 190, 0.32)', contrail: 'rgba(255, 255, 255, 0.48)',
            shadow: 'rgba(10, 44, 84, 0.26)', stars: false, moon: false,
            winTop: '#165fae', winMid: '#4c9ee8', winHorizon: '#e4f3ff', winGround: '#bfd9f0',
            ridge1: 'rgba(255,255,255,0.88)', ridge1Shadow: 'rgba(166,204,238,0.65)',
            ridge2: 'rgba(228,242,254,0.92)', ridge2Shadow: 'rgba(132,174,218,0.58)',
            wingTint: '#f2f6fb', wingEdge: '#c8d6e6',
            shaft: 'rgba(255, 251, 232, 0.20)', mote: 'rgba(255, 253, 240, 0.72)'
        },
        sunset: {
            top: '#181e48', mid: '#5f3b68', bot: '#ed9e72', horizonGlow: 'rgba(255, 198, 134, 0.62)',
            cloudCrown: 'rgba(255, 224, 192, 0.90)', cloudBody: 'rgba(224, 146, 132, 0.72)', cloudBase: 'rgba(72, 48, 86, 0.58)',
            cirrus: 'rgba(255, 204, 174, 0.28)',
            sunColor: 'rgba(255, 218, 146, 0.84)', sunRim: 'rgba(248, 136, 98, 0.38)', contrail: 'rgba(255, 224, 200, 0.42)',
            shadow: 'rgba(26, 14, 42, 0.38)', stars: false, moon: false,
            winTop: '#1e2554', winMid: '#a95c7d', winHorizon: '#ffc58c', winGround: '#5d394c',
            ridge1: 'rgba(255,204,166,0.84)', ridge1Shadow: 'rgba(116,66,102,0.72)',
            ridge2: 'rgba(196,120,126,0.86)', ridge2Shadow: 'rgba(64,42,74,0.80)',
            wingTint: '#f4d8c4', wingEdge: '#9e7076',
            shaft: 'rgba(255, 186, 118, 0.26)', mote: 'rgba(255, 220, 168, 0.78)'
        },
        night: {
            top: '#02060e', mid: '#071730', bot: '#122f56', horizonGlow: 'rgba(98, 152, 220, 0.22)',
            cloudCrown: 'rgba(156, 192, 232, 0.30)', cloudBody: 'rgba(54, 86, 132, 0.36)', cloudBase: 'rgba(10, 22, 44, 0.52)',
            cirrus: 'rgba(160, 198, 240, 0.08)',
            sunColor: 'rgba(222, 238, 255, 0.58)', sunRim: 'rgba(130, 178, 238, 0.22)', contrail: 'rgba(190, 218, 255, 0.20)',
            shadow: 'rgba(0, 0, 0, 0.52)', stars: true, moon: true,
            winTop: '#030815', winMid: '#091f3e', winHorizon: '#1d4675', winGround: '#050e1c',
            ridge1: 'rgba(84,120,168,0.48)', ridge1Shadow: 'rgba(16,32,58,0.78)',
            ridge2: 'rgba(34,58,96,0.72)', ridge2Shadow: 'rgba(8,18,36,0.92)',
            wingTint: '#5b718c', wingEdge: '#27384f',
            shaft: 'rgba(148, 196, 255, 0.08)', mote: 'rgba(220, 238, 255, 0.45)'
        }
    };

    const REDUCED_MOTION = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function createSkySeed() {
        const rng = global.SkyData ? global.SkyData.mulberry32(36000) : Math.random;
        const clouds = [];
        for (let i = 0; i < 30; i++) {
            const layer = i < 9 ? 0 : i < 20 ? 1 : 2;
            const puffs = [];
            const cnt = layer === 0 ? 3 + Math.floor(rng() * 3) : 5 + Math.floor(rng() * 4);
            for (let p = 0; p < cnt; p++) {
                const t = p / Math.max(1, cnt - 1) - 0.5;
                const arch = 1 - Math.abs(t) * 1.15;
                puffs.push({
                    dx: t * (layer === 0 ? 220 : 190) + (rng() - 0.5) * 28,
                    dy: (layer === 0 ? 0 : -arch * 22) + (rng() - 0.5) * 14,
                    rx: (layer === 0 ? 74 : 44 + arch * 36) + rng() * 30,
                    ry: (layer === 0 ? 11 : 22 + arch * 20) + rng() * 14
                });
            }
            clouds.push({
                x: rng(), y: rng(),
                speed: layer === 0 ? 0.008 + rng() * 0.008 : layer === 1 ? 0.016 + rng() * 0.016 : 0.032 + rng() * 0.024,
                scale: layer === 0 ? 0.85 + rng() * 0.55 : layer === 1 ? 0.72 + rng() * 0.6 : 0.88 + rng() * 0.75,
                layer, puffs
            });
        }
        const starColors = ['rgba(255,255,255,', 'rgba(202,226,255,', 'rgba(255,240,210,', 'rgba(182,216,255,'];
        const stars = [];
        for (let i = 0; i < 120; i++) {
            stars.push({
                x: rng(), y: rng(), r: 0.6 + rng() * 1.6,
                phase: rng() * Math.PI * 2, spd: 1.2 + rng() * 2.2,
                color: starColors[Math.floor(rng() * starColors.length)]
            });
        }
        const cityLights = [];
        for (let i = 0; i < 42; i++) {
            cityLights.push({ x: rng(), y: 0.14 + rng() * 0.78, r: 0.9 + rng() * 1.5, phase: rng() * 6.28, warm: rng() > 0.3 });
        }
        const motes = [];
        for (let i = 0; i < 24; i++) {
            motes.push({ x: rng(), y: rng(), r: 0.9 + rng() * 1.7, spd: 0.01 + rng() * 0.025, phase: rng() * 6.28 });
        }
        return { clouds, stars, cityLights, motes };
    }
    const SKY = createSkySeed();

    function drawVolumetricCloud(ctx, cx, cy, c, pal, layer) {
        if (layer === 0) {
            ctx.fillStyle = pal.cirrus;
            c.puffs.forEach(p => {
                ctx.beginPath();
                ctx.ellipse(cx + p.dx * c.scale, cy + p.dy * c.scale, p.rx * c.scale, p.ry * c.scale, -0.06, 0, Math.PI * 2);
                ctx.fill();
            });
            return;
        }
        // Pass 1: cool underbelly shadow
        c.puffs.forEach(p => {
            const px = cx + p.dx * c.scale, py = cy + p.dy * c.scale + 10 * c.scale;
            const rx = p.rx * c.scale * 1.02, ry = p.ry * c.scale * 0.92;
            const sg = ctx.createRadialGradient(px, py + ry * 0.2, rx * 0.1, px, py, rx);
            sg.addColorStop(0, pal.cloudBase);
            sg.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = sg;
            ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
        });
        // Pass 2: volumetric mid body
        c.puffs.forEach(p => {
            const px = cx + p.dx * c.scale, py = cy + p.dy * c.scale;
            const rx = p.rx * c.scale, ry = p.ry * c.scale;
            const bg = ctx.createRadialGradient(px, py - ry * 0.22, rx * 0.1, px, py, rx);
            bg.addColorStop(0, pal.cloudBody);
            bg.addColorStop(0.68, pal.cloudBody.replace(/[\d.]+\)$/, '0.28)'));
            bg.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = bg;
            ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
        });
        // Pass 3: sunlit top crown highlight
        c.puffs.forEach(p => {
            const px = cx + (p.dx + 4) * c.scale, py = cy + (p.dy - 9) * c.scale;
            const rx = p.rx * c.scale * 0.78, ry = p.ry * c.scale * 0.66;
            const hg = ctx.createRadialGradient(px, py - ry * 0.25, rx * 0.08, px, py, rx);
            hg.addColorStop(0, pal.cloudCrown);
            hg.addColorStop(0.7, pal.cloudCrown.replace(/[\d.]+\)$/, '0.22)'));
            hg.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = hg;
            ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
        });
    }

    function drawSkyBackdrop(ctx, w, h, scrollX, timeSec, mood) {
        const pal = SKY_PALETTES[mood] || SKY_PALETTES.day;
        const t = REDUCED_MOTION ? 0 : timeSec;
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, pal.top);
        bg.addColorStop(0.54, pal.mid);
        bg.addColorStop(1, pal.bot);
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Soft horizon haze sheen
        const hor = ctx.createLinearGradient(0, h * 0.55, 0, h);
        hor.addColorStop(0, 'rgba(255,255,255,0)');
        hor.addColorStop(1, pal.horizonGlow);
        ctx.fillStyle = hor;
        ctx.fillRect(0, h * 0.55, w, h * 0.45);

        // Stars, city-light bokeh & occasional shooting star (night mode)
        if (pal.stars) {
            SKY.stars.forEach(s => {
                const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.spd + s.phase));
                ctx.fillStyle = `${s.color}${tw * 0.9})`;
                ctx.beginPath(); ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2); ctx.fill();
            });
            // Distant sparkling warm city clusters below the cloud deck
            SKY.cityLights.forEach(cl => {
                const lx = ((cl.x * (w + 180) + t * 14) % (w + 180)) - 90;
                const ly = cl.y * h;
                const pulse = 0.22 + 0.16 * Math.sin(t * 2.4 + cl.phase);
                ctx.fillStyle = cl.warm ? `rgba(255, 214, 146, ${pulse})` : `rgba(176, 216, 255, ${pulse})`;
                ctx.beginPath(); ctx.arc(lx, ly, cl.r, 0, Math.PI * 2); ctx.fill();
            });
            // Shooting star gliding once every ~9 seconds
            if (!REDUCED_MOTION) {
                const cycle = t % 9;
                if (cycle < 1.1) {
                    const prog = cycle / 1.1;
                    const sx = w * (0.18 + prog * 0.45), sy = h * (0.06 + prog * 0.24);
                    const mg = ctx.createLinearGradient(sx, sy, sx - 90, sy - 46);
                    mg.addColorStop(0, `rgba(235, 246, 255, ${1 - prog})`);
                    mg.addColorStop(1, 'rgba(235, 246, 255, 0)');
                    ctx.strokeStyle = mg; ctx.lineWidth = 2;
                    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - 90, sy - 46); ctx.stroke();
                }
            }
        }

        // Sun / Crescent Moon atmospheric halo
        const sunX = mood === 'sunset' ? w * 0.78 : w * 0.75;
        const sunY = mood === 'sunset' ? h * 0.28 : h * 0.18;
        const sun = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, Math.max(w, h) * 0.56);
        sun.addColorStop(0, pal.sunColor);
        sun.addColorStop(0.18, pal.sunRim);
        sun.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = sun;
        ctx.fillRect(0, 0, w, h);

        if (pal.moon) {
            ctx.save();
            ctx.fillStyle = '#eef5ff';
            ctx.beginPath(); ctx.arc(sunX, sunY, 22, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = pal.top;
            ctx.beginPath(); ctx.arc(sunX + 9, sunY - 5, 19, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
        } else {
            ctx.fillStyle = mood === 'sunset' ? 'rgba(255,232,174,0.88)' : 'rgba(255,253,238,0.82)';
            ctx.beginPath(); ctx.arc(sunX, sunY, mood === 'sunset' ? 28 : 20, 0, Math.PI * 2); ctx.fill();
        }

        // Tiny distant high-altitude passing aircraft far below clouds
        if (!REDUCED_MOTION) {
            const dx = w - (((t * 16) % (w + 300)) - 150);
            const dy = h * 0.78;
            const dcg = ctx.createLinearGradient(dx, dy, dx - 110, dy);
            dcg.addColorStop(0, pal.contrail);
            dcg.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.strokeStyle = dcg; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(dx, dy); ctx.lineTo(dx - 110, dy); ctx.stroke();
            ctx.fillStyle = mood === 'night' ? '#cde2ff' : 'rgba(255,255,255,0.8)';
            ctx.beginPath(); ctx.arc(dx, dy, 1.8, 0, Math.PI * 2); ctx.fill();
        }

        // 3-layer realistic volumetric cloud banks (moving left-to-right => jet flies left!)
        [0, 1, 2].forEach(layer => {
            const parallax = layer === 0 ? 0.04 : layer === 1 ? 0.10 : 0.20;
            const spdMult = layer === 0 ? 22 : layer === 1 ? 48 : 88;
            SKY.clouds.filter(c => c.layer === layer).forEach(c => {
                const drift = t * spdMult * (c.speed * 16) + scrollX * parallax;
                const spanW = w + 560;
                const cx = ((c.x * spanW + drift) % spanW) - 280;
                const cy = c.y * h;
                drawVolumetricCloud(ctx, cx, cy, c, pal, layer);
            });
        });

        // Subtle atmospheric edge vignette
        const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.32, w * 0.5, h * 0.5, Math.max(w, h) * 0.80);
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(1, mood === 'night' ? 'rgba(1, 5, 14, 0.48)' : 'rgba(6, 20, 44, 0.28)');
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
            width = Math.max(280, rect.width || canvas.parentElement?.clientWidth || 1200);
            height = Math.max(240, rect.height || canvas.parentElement?.clientHeight || 560);
            const sx = width < 820 ? width / 740 : 1;
            const sy = height < 440 ? height / 460 : 1;
            viewScale = Math.max(0.50, Math.min(1, sx, sy));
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

            enginePositions.forEach((ep, ei) => {
                const trailLen = 840;
                const cg = ctx.createLinearGradient(ep.x + 88, ep.y, ep.x + 88 + trailLen, ep.y);
                cg.addColorStop(0, pal.contrail);
                cg.addColorStop(0.55, pal.contrail.replace(/[\d.]+\)$/, '0.18)'));
                cg.addColorStop(1, 'rgba(255,255,255,0)');
                ctx.fillStyle = cg;
                ctx.beginPath();
                ctx.moveTo(ep.x + 86, ep.y + 8);
                ctx.lineTo(ep.x + 86 + trailLen, ep.y - 16);
                ctx.lineTo(ep.x + 86 + trailLen, ep.y + 46);
                ctx.lineTo(ep.x + 86, ep.y + 24);
                ctx.closePath();
                ctx.fill();

                // Billowing wispy contrail puffs dissipating downstream
                if (!REDUCED_MOTION) {
                    for (let p = 0; p < 5; p++) {
                        const phase = ((timeSec * 0.75 + p * 0.2 + ei * 0.13) % 1);
                        const px = ep.x + 104 + phase * 320;
                        const py = ep.y + 16 + Math.sin(timeSec * 2 + p + ei) * (4 + phase * 10);
                        const pr = 9 + phase * 22;
                        ctx.fillStyle = pal.contrail.replace(/[\d.]+\)$/, `${(1 - phase) * 0.26})`);
                        ctx.beginPath(); ctx.ellipse(px, py, pr * 1.6, pr * 0.72, 0, 0, Math.PI * 2); ctx.fill();
                    }
                    // Subtle exhaust heat ripple shimmer
                    const heat = 0.16 + 0.08 * Math.sin(timeSec * 14 + ei);
                    ctx.fillStyle = opts.skyMood === 'sunset' ? `rgba(255,212,162,${heat})` : `rgba(220,240,255,${heat})`;
                    ctx.beginPath(); ctx.ellipse(ep.x + 114, ep.y + 16, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
                }
            });

            // Dynamic sun-angle cloud drop-shadow (shifts realistically by Day / Sunset / Night!)
            const shOffX = opts.skyMood === 'sunset' ? -38 : opts.skyMood === 'night' ? 14 : 6;
            const shOffY = opts.skyMood === 'sunset' ? 58 : opts.skyMood === 'night' ? 46 : 40;
            const shGrad = ctx.createRadialGradient(
                ox + fuseEnd * 0.52 + shOffX, oy + fuseH * 0.5 + shOffY, fuseH * 0.15,
                ox + fuseEnd * 0.52 + shOffX, oy + fuseH * 0.5 + shOffY, fuseEnd * 0.52
            );
            shGrad.addColorStop(0, pal.shadow);
            shGrad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = shGrad;
            ctx.beginPath();
            ctx.ellipse(ox + fuseEnd * 0.52 + shOffX, oy + fuseH * 0.5 + shOffY, fuseEnd * 0.52, fuseH * 0.72, 0, 0, Math.PI * 2);
            ctx.fill();

            // Aerodynamic 3D Swept Wings (Camber shading + chrome slats + flap-track pods + winglets)
            const drawWing = (isTop) => {
                const dir = isTop ? -1 : 1;
                const rootY = isTop ? oy + 14 : oy + fuseH - 14;
                const tipY = rootY + dir * span;

                // Soft wing underside cast shadow on clouds
                ctx.fillStyle = pal.shadow.replace(/[\d.]+\)$/, '0.16)');
                ctx.beginPath();
                ctx.moveTo(wingX - 30 + shOffX, rootY + shOffY * 0.85);
                ctx.lineTo(wingX + sweep + 10 + shOffX, tipY + shOffY * 0.85);
                ctx.lineTo(wingX + sweep + 95 + shOffX, tipY + shOffY * 0.85);
                ctx.lineTo(wingX + 215 + shOffX, rootY + shOffY * 0.85);
                ctx.closePath(); ctx.fill();

                // Main airfoil surface with 3D camber gradient
                const wg = ctx.createLinearGradient(wingX - 20, rootY, wingX + 210, rootY + dir * span * 0.25);
                if (opts.skyMood === 'night') {
                    wg.addColorStop(0, '#51657e'); wg.addColorStop(0.28, '#93a9c4'); wg.addColorStop(0.7, '#647991'); wg.addColorStop(1, '#394b61');
                } else if (opts.skyMood === 'sunset') {
                    wg.addColorStop(0, '#c8b4be'); wg.addColorStop(0.28, '#fff0e0'); wg.addColorStop(0.68, '#d9b5b2'); wg.addColorStop(1, '#8c6d7a');
                } else {
                    wg.addColorStop(0, '#d2dfee'); wg.addColorStop(0.24, '#ffffff'); wg.addColorStop(0.66, '#e3edf8'); wg.addColorStop(1, '#aec2d8');
                }
                ctx.fillStyle = wg;
                ctx.strokeStyle = 'rgba(20, 42, 70, 0.48)';
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.moveTo(wingX - 42, rootY);
                ctx.lineTo(wingX + sweep, tipY);
                ctx.lineTo(wingX + sweep + 88, tipY);
                ctx.lineTo(wingX + 206, rootY);
                ctx.closePath();
                ctx.fill(); ctx.stroke();

                // Polished chrome leading-edge de-icing slat highlight
                ctx.strokeStyle = opts.skyMood === 'sunset' ? 'rgba(255,226,184,0.9)' : 'rgba(255,255,255,0.92)';
                ctx.lineWidth = 3.2;
                ctx.beginPath();
                ctx.moveTo(wingX - 38, rootY + dir * 2);
                ctx.lineTo(wingX + sweep + 2, tipY - dir * 1);
                ctx.stroke();

                // Teardrop flap-track fairing pods underneath real airliner wings!
                [0.24, 0.46, 0.68].forEach(f => {
                    const ptx = wingX + 185 + (sweep + 62 - 185) * f;
                    const pty = rootY + dir * (span * f);
                    ctx.fillStyle = '#9db1c7';
                    ctx.beginPath(); ctx.ellipse(ptx, pty, 18, 4.2, dir * 0.04, 0, Math.PI * 2); ctx.fill();
                    ctx.fillStyle = 'rgba(255,255,255,0.5)';
                    ctx.beginPath(); ctx.ellipse(ptx - 4, pty - 1, 9, 1.5, dir * 0.04, 0, Math.PI * 2); ctx.fill();
                });

                // 3D beveled upturned sharklet / winglet tip
                const wlg = ctx.createLinearGradient(wingX + sweep + 6, tipY, wingX + sweep + 96, tipY + dir * 12);
                wlg.addColorStop(0, '#0f3c70'); wlg.addColorStop(0.55, '#2b7cc8'); wlg.addColorStop(1, '#e6c27a');
                ctx.fillStyle = wlg;
                ctx.beginPath();
                ctx.moveTo(wingX + sweep + 6, tipY);
                ctx.lineTo(wingX + sweep + 88, tipY);
                ctx.lineTo(wingX + sweep + 98, tipY + dir * 12);
                ctx.lineTo(wingX + sweep + 26, tipY + dir * 12);
                ctx.closePath();
                ctx.fill();

                // Flap & aileron panel seams
                ctx.strokeStyle = 'rgba(30, 56, 86, 0.28)';
                ctx.lineWidth = 1;
                for (let f = 0.22; f <= 0.80; f += 0.19) {
                    const fx1 = wingX + 158 + (sweep + 54 - 158) * f;
                    const fy1 = rootY + dir * (span * f);
                    ctx.beginPath(); ctx.moveTo(fx1 - 24, fy1); ctx.lineTo(fx1 + 26, fy1); ctx.stroke();
                }

                // Wingtip Navigation Lights + realistic double-flash white strobe!
                const strobePhase = timeSec % 1.6;
                const doubleFlash = (strobePhase < 0.08) || (strobePhase > 0.16 && strobePhase < 0.24);
                const navColor = isTop ? '#ff4d5a' : '#2ee899';
                const navGlow = isTop ? 'rgba(255,77,90,0.34)' : 'rgba(46,232,153,0.34)';
                ctx.fillStyle = navGlow;
                ctx.beginPath(); ctx.arc(wingX + sweep + 78, tipY, 16, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = navColor;
                ctx.beginPath(); ctx.arc(wingX + sweep + 78, tipY, 4.4, 0, Math.PI * 2); ctx.fill();
                if (doubleFlash) {
                    ctx.fillStyle = 'rgba(255,255,255,0.48)';
                    ctx.beginPath(); ctx.arc(wingX + sweep + 84, tipY + dir * 2, 26, 0, Math.PI * 2); ctx.fill();
                    ctx.fillStyle = '#ffffff';
                    ctx.beginPath(); ctx.arc(wingX + sweep + 84, tipY + dir * 2, 5.5, 0, Math.PI * 2); ctx.fill();
                }
            };
            drawWing(true);
            drawWing(false);

            // 3D Turbofan Engines with chrome intake lip & spinning fan blades!
            enginePositions.forEach((ep, ei) => {
                // Soft nacelle pylon shadow on wing
                ctx.fillStyle = 'rgba(10, 24, 44, 0.28)';
                ctx.beginPath(); ctx.roundRect(ep.x + 12, ep.y + 7, 88, 30, 14); ctx.fill();

                // 3D cylindrical nacelle body
                const ng = ctx.createLinearGradient(0, ep.y, 0, ep.y + 32);
                ng.addColorStop(0, '#c8d6e6'); ng.addColorStop(0.28, '#ffffff'); ng.addColorStop(0.75, '#cad6e4'); ng.addColorStop(1, '#7e93ad');
                ctx.fillStyle = ng;
                ctx.strokeStyle = 'rgba(22, 44, 72, 0.5)';
                ctx.lineWidth = 1.4;
                ctx.beginPath(); ctx.roundRect(ep.x, ep.y, 92, 32, 14); ctx.fill(); ctx.stroke();

                // Chrome intake lip + spinning turbofan blades inside
                ctx.fillStyle = '#dbe6f2';
                ctx.beginPath(); ctx.roundRect(ep.x - 5, ep.y + 2, 13, 28, 6); ctx.fill();
                ctx.fillStyle = '#121c28';
                ctx.beginPath(); ctx.roundRect(ep.x - 2, ep.y + 4, 8, 24, 4); ctx.fill();
                // Spinning fan blade glint
                const spinShift = REDUCED_MOTION ? 0 : (timeSec * 42 + ei * 3) % 8;
                ctx.fillStyle = 'rgba(182, 214, 248, 0.65)';
                ctx.fillRect(ep.x, ep.y + 6 + spinShift * 0.5, 4, 3);
                ctx.fillRect(ep.x, ep.y + 18 + (8 - spinShift) * 0.5, 4, 3);

                // Sky-blue + gold livery stripe
                ctx.fillStyle = '#1c5da0'; ctx.fillRect(ep.x + 20, ep.y + 12, 50, 6);
                ctx.fillStyle = '#e6c27a'; ctx.fillRect(ep.x + 20, ep.y + 18, 50, 2.2);

                // Exhaust nozzle + subtle warm turbine core glow (vivid in Sunset/Night!)
                const exG = ctx.createLinearGradient(ep.x + 92, ep.y + 16, ep.x + 112, ep.y + 16);
                exG.addColorStop(0, opts.skyMood === 'day' ? '#475569' : '#6c493e');
                exG.addColorStop(1, opts.skyMood === 'day' ? '#94a3b8' : 'rgba(255,156,88,0.55)');
                ctx.fillStyle = exG;
                ctx.beginPath(); ctx.moveTo(ep.x + 92, ep.y + 8); ctx.lineTo(ep.x + 109, ep.y + 16); ctx.lineTo(ep.x + 92, ep.y + 24); ctx.closePath(); ctx.fill();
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

            // Main Fuselage Body (brushed 3D cylindrical pearlescent aluminum + horizon specular!)
            const shell = ctx.createLinearGradient(0, oy, 0, oy + fuseH);
            if (opts.skyMood === 'sunset') {
                shell.addColorStop(0, '#ffd8bc'); shell.addColorStop(0.14, '#c8b2bc'); shell.addColorStop(0.45, '#fff4ea'); shell.addColorStop(0.84, '#b89ba8'); shell.addColorStop(1, '#5e4c62');
            } else if (opts.skyMood === 'night') {
                shell.addColorStop(0, '#a6c2e2'); shell.addColorStop(0.14, '#4e637e'); shell.addColorStop(0.45, '#d2e2f5'); shell.addColorStop(0.84, '#41556e'); shell.addColorStop(1, '#1d2c42');
            } else {
                shell.addColorStop(0, '#eef5fc'); shell.addColorStop(0.14, '#c2d3e6'); shell.addColorStop(0.45, '#ffffff'); shell.addColorStop(0.84, '#bdd0e3'); shell.addColorStop(1, '#7c94b0');
            }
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
            ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(20, 42, 70, 0.55)'; ctx.stroke();

            // Subtle riveted fuselage ring seams on nose & tailcone
            ctx.strokeStyle = 'rgba(24, 46, 72, 0.16)'; ctx.lineWidth = 1;
            [68, 138, 195, fuseEnd + 28, fuseEnd + 78].forEach(rx => {
                ctx.beginPath();
                ctx.moveTo(ox + rx, oy + (rx < 100 ? 34 : 10));
                ctx.lineTo(ox + rx, oy + fuseH - (rx < 100 ? 34 : 10));
                ctx.stroke();
            });

            // Cockpit panoramic windshield + sweeping specular reflection glint
            ctx.fillStyle = '#0f2238';
            ctx.beginPath();
            ctx.moveTo(ox + 96, oy + fuseH * 0.5 - 35);
            ctx.quadraticCurveTo(ox + 64, oy + fuseH * 0.5, ox + 96, oy + fuseH * 0.5 + 35);
            ctx.lineTo(ox + 130, oy + fuseH * 0.5 + 26);
            ctx.quadraticCurveTo(ox + 110, oy + fuseH * 0.5, ox + 130, oy + fuseH * 0.5 - 26);
            ctx.closePath(); ctx.fill();
            const glintShift = REDUCED_MOTION ? 0 : Math.sin(timeSec * 0.9) * 14;
            ctx.strokeStyle = opts.skyMood === 'sunset' ? 'rgba(255,214,166,0.78)' : 'rgba(182,224,255,0.72)';
            ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(ox + 84, oy + fuseH * 0.5 - 22 + glintShift * 0.4); ctx.lineTo(ox + 116, oy + fuseH * 0.5 - 6 + glintShift * 0.4); ctx.stroke();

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

            // Deep-recessed cutaway interior + 3D inner ambient occlusion wall shadows
            ctx.fillStyle = '#0d1a2c';
            ctx.beginPath();
            ctx.roundRect(ox + 218, oy + 12, fuseEnd - 210, fuseH - 24, 16);
            ctx.fill();
            ctx.strokeStyle = 'rgba(230, 240, 252, 0.35)';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Glowing LED emergency floor-path strips along cutaway edges (vivid at Night!)
            const ledAlpha = opts.skyMood === 'night' ? 0.85 : 0.42;
            ctx.fillStyle = `rgba(110, 200, 255, ${ledAlpha})`;
            for (let lx = 248; lx < fuseEnd - 20; lx += 44) {
                ctx.fillRect(ox + lx, oy + fuseH * 0.5 - 24, 12, 2);
                ctx.fillRect(ox + lx, oy + fuseH * 0.5 + 22, 12, 2);
            }

            // Fuselage window ovals (larger on B787 Dreamliner!)
            const winW = spec.id === 'b787' ? 16 : 12;
            ctx.fillStyle = opts.skyMood === 'night' ? '#fde6b0' : '#dff1ff';
            for (let wx = 240; wx < fuseEnd - 12; wx += 28) {
                ctx.beginPath(); ctx.roundRect(ox + wx, oy + 3.5, winW, 5, 2.5); ctx.fill();
                ctx.beginPath(); ctx.roundRect(ox + wx, oy + fuseH - 8.5, winW, 5, 2.5); ctx.fill();
            }

            // Red anti-collision belly/top beacon pulse with soft bloom halo
            const beaconOn = (timeSec % 1.4) < 0.14;
            if (beaconOn) {
                const bx = ox + layoutMeta.zones.business.center, by = oy + 8;
                ctx.fillStyle = 'rgba(255, 68, 68, 0.35)';
                ctx.beginPath(); ctx.arc(bx, by, 18, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#ff5252';
                ctx.beginPath(); ctx.arc(bx, by, 4.5, 0, Math.PI * 2); ctx.fill();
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
            const bob = (opts.autoCruise && !REDUCED_MOTION) ? Math.sin(timeSec * 1.05) * 3.2 + Math.sin(timeSec * 2.15) * 1.1 : 0;
            const roll = (opts.autoCruise && !REDUCED_MOTION) ? Math.sin(timeSec * 0.55) * 0.008 : 0;
            lastBob = bob;
            ctx.save();
            ctx.translate(width * 0.5, height * 0.5 + bob);
            ctx.rotate(roll);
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
        const t = REDUCED_MOTION ? 0 : timeSec;
        ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.clip();
        const sky = ctx.createLinearGradient(0, y, 0, y + h);
        sky.addColorStop(0, pal.winTop); sky.addColorStop(0.55, pal.winMid); sky.addColorStop(0.84, pal.winHorizon); sky.addColorStop(1, pal.winGround);
        ctx.fillStyle = sky; ctx.fillRect(x, y, w, h);

        if (pal.stars) {
            SKY.stars.slice(0, 48).forEach(s => {
                const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.spd + s.phase));
                ctx.fillStyle = `${s.color}${tw * 0.9})`;
                ctx.beginPath(); ctx.arc(x + s.x * w, y + s.y * (h * 0.62), s.r * 0.9, 0, Math.PI * 2); ctx.fill();
            });
            // Crescent moon outside the window
            const mx = x + w * 0.72, my = y + h * 0.25;
            const mh = ctx.createRadialGradient(mx, my, 4, mx, my, Math.max(w, h) * 0.28);
            mh.addColorStop(0, 'rgba(220,238,255,0.42)'); mh.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = mh; ctx.fillRect(x, y, w, h);
            ctx.fillStyle = '#eef5ff';
            ctx.beginPath(); ctx.arc(mx, my, Math.min(w, h) * 0.065, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = pal.winTop;
            ctx.beginPath(); ctx.arc(mx + Math.min(w, h) * 0.028, my - Math.min(w, h) * 0.015, Math.min(w, h) * 0.058, 0, Math.PI * 2); ctx.fill();
        } else {
            const sx = x + w * (mood === 'sunset' ? 0.68 : 0.66);
            const sy = y + h * (mood === 'sunset' ? 0.64 : 0.42);
            const sg = ctx.createRadialGradient(sx, sy, 6, sx, sy, w * 0.48);
            sg.addColorStop(0, mood === 'sunset' ? 'rgba(255,232,168,0.98)' : 'rgba(255,252,232,0.96)');
            sg.addColorStop(0.22, mood === 'sunset' ? 'rgba(255,176,112,0.58)' : 'rgba(255,236,192,0.45)');
            sg.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = sg; ctx.fillRect(x, y, w, h);
            ctx.fillStyle = mood === 'sunset' ? '#ffe7b3' : '#fffdf0';
            ctx.beginPath(); ctx.arc(sx, sy, Math.min(w, h) * (mood === 'sunset' ? 0.085 : 0.06), 0, Math.PI * 2); ctx.fill();
        }

        // Far cirrus streaks scrolling gently past the window
        ctx.fillStyle = pal.cirrus;
        for (let i = 0; i < 4; i++) {
            const cx = x + (((i * w * 0.34 - t * 14) % (w + 160)) + (w + 160)) % (w + 160) - 80;
            const cy = y + h * (0.24 + i * 0.11);
            ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.22, 6 + (i % 2) * 3, -0.05, 0, Math.PI * 2); ctx.fill();
        }

        // Volumetric cloud sea scrolling past window (top highlight + shaded base!)
        const drawCloudSea = (yFrac, step, amp, driftRate, topCol, botCol) => {
            const shift = (t * driftRate) % (step * 2);
            ctx.fillStyle = botCol;
            ctx.beginPath(); ctx.moveTo(x - step, y + h);
            for (let cx = -step; cx <= w + step * 2; cx += step) {
                const px = x + cx - shift;
                ctx.quadraticCurveTo(px + step * 0.5, y + h * (yFrac + 0.03) + Math.sin(cx * 0.032) * amp, px + step, y + h * (yFrac + 0.09));
            }
            ctx.lineTo(x + w + step * 2, y + h); ctx.closePath(); ctx.fill();

            ctx.fillStyle = topCol;
            ctx.beginPath(); ctx.moveTo(x - step, y + h);
            for (let cx = -step; cx <= w + step * 2; cx += step) {
                const px = x + cx - shift;
                ctx.quadraticCurveTo(px + step * 0.5, y + h * yFrac + Math.sin(cx * 0.032) * amp - 4, px + step, y + h * (yFrac + 0.08));
            }
            ctx.lineTo(x + w + step * 2, y + h); ctx.closePath(); ctx.fill();
        };
        drawCloudSea(0.66, 56, 15, 13, pal.ridge1, pal.ridge1Shadow);
        drawCloudSea(0.79, 68, 13, 28, pal.ridge2, pal.ridge2Shadow);

        // Swept airplane wing with subtle flex & wingtip strobe outside!
        if (showWing) {
            const flex = REDUCED_MOTION ? 0 : Math.sin(t * 2.1) * 2.5;
            const wg = ctx.createLinearGradient(x + w * 0.35, y + h * 0.80, x + w, y + h * 0.96);
            wg.addColorStop(0, pal.wingTint); wg.addColorStop(1, pal.wingEdge);
            ctx.fillStyle = wg;
            ctx.beginPath();
            ctx.moveTo(x + w * 0.40, y + h * 0.89);
            ctx.lineTo(x + w * 1.02, y + h * 0.77 + flex);
            ctx.lineTo(x + w * 1.02, y + h * 0.84 + flex);
            ctx.lineTo(x + w * 0.32, y + h * 0.97);
            ctx.closePath(); ctx.fill();
            // Red nav beacon + white strobe flash on wingtip
            const flash = (t % 1.5) < 0.14;
            ctx.fillStyle = flash ? 'rgba(255,255,255,0.65)' : 'rgba(255,82,96,0.38)';
            ctx.beginPath(); ctx.arc(x + w * 0.96, y + h * 0.79 + flex, flash ? 14 : 9, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = flash ? '#ffffff' : '#ff5260';
            ctx.beginPath(); ctx.arc(x + w * 0.96, y + h * 0.79 + flex, 4.2, 0, Math.PI * 2); ctx.fill();
        }

        // Subtle curved glass sheen inside window frame
        const sheen = ctx.createLinearGradient(x, y, x + w * 0.7, y + h * 0.7);
        sheen.addColorStop(0, 'rgba(255,255,255,0.14)');
        sheen.addColorStop(0.35, 'rgba(255,255,255,0)');
        sheen.addColorStop(1, 'rgba(255,255,255,0.06)');
        ctx.fillStyle = sheen; ctx.fillRect(x, y, w, h);
        ctx.restore();
    }

    function drawCabinLightShaftAndMotes(ctx, wx, wy, ww, wh, mood, t, w, h) {
        const pal = SKY_PALETTES[mood] || SKY_PALETTES.day;
        // Diagonal volumetric light shaft pouring from the window across the cabin!
        ctx.save();
        const beam = ctx.createLinearGradient(wx + ww * 0.4, wy + wh * 0.4, wx + ww * 1.4, h);
        beam.addColorStop(0, pal.shaft);
        beam.addColorStop(0.65, pal.shaft.replace(/[\d.]+\)$/, '0.06)'));
        beam.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(wx + ww * 0.15, wy + wh * 0.1);
        ctx.lineTo(wx + ww * 0.98, wy + wh * 0.1);
        ctx.lineTo(Math.min(w, wx + ww * 1.9), h);
        ctx.lineTo(wx + ww * 0.1, h);
        ctx.closePath();
        ctx.fill();

        // Floating dust motes gently shimmering in the light beam
        const time = REDUCED_MOTION ? 0 : t;
        SKY.motes.forEach(m => {
            const mx = (wx + ww * 0.1) + ((m.x + time * m.spd * 0.25) % 1) * (w * 0.72);
            const my = wy + ((m.y + Math.sin(time * 0.7 + m.phase) * 0.04 + 1) % 1) * (h * 0.65);
            const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * 1.8 + m.phase));
            ctx.fillStyle = pal.mote.replace(/[\d.]+\)$/, `${a})`);
            ctx.beginPath(); ctx.arc(mx, my, m.r, 0, Math.PI * 2); ctx.fill();
        });
        ctx.restore();
    }

    function drawReadingLightCone(ctx, lx, ly, targetW, targetH, color) {
        const cone = ctx.createLinearGradient(lx, ly, lx, ly + targetH);
        cone.addColorStop(0, color);
        cone.addColorStop(1, 'rgba(255,220,160,0)');
        ctx.fillStyle = cone;
        ctx.beginPath();
        ctx.moveTo(lx - 10, ly);
        ctx.lineTo(lx + 10, ly);
        ctx.lineTo(lx + targetW * 0.5, ly + targetH);
        ctx.lineTo(lx - targetW * 0.5, ly + targetH);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fff3d4';
        ctx.beginPath(); ctx.arc(lx, ly, 5, 0, Math.PI * 2); ctx.fill();
    }

    /* Tiny glowing 3D seatback IFE entertainment display with live route arc! */
    function drawIFEScreen(ctx, x, y, sw, sh, mood, t) {
        const sc = ctx.createLinearGradient(x, y, x + sw, y + sh);
        sc.addColorStop(0, '#041226'); sc.addColorStop(1, '#0d2b52');
        ctx.save();
        ctx.fillStyle = '#090e16';
        ctx.beginPath(); ctx.roundRect(x - 3, y - 3, sw + 6, sh + 6, 6); ctx.fill();
        ctx.fillStyle = sc;
        ctx.beginPath(); ctx.roundRect(x, y, sw, sh, 4); ctx.fill();
        // Soft screen glow spilling around bezel (extra atmospheric at night!)
        if (mood === 'night') {
            ctx.strokeStyle = 'rgba(110, 186, 255, 0.35)'; ctx.lineWidth = 4;
            ctx.strokeRect(x - 2, y - 2, sw + 4, sh + 4);
        }
        // Moving route arc on map screen
        ctx.strokeStyle = 'rgba(107, 182, 245, 0.55)'; ctx.lineWidth = 1.4;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(x + sw * 0.14, y + sh * 0.72);
        ctx.quadraticCurveTo(x + sw * 0.5, y + sh * 0.16, x + sw * 0.86, y + sh * 0.58);
        ctx.stroke(); ctx.setLineDash([]);
        // Tiny blinking plane dot along arc
        const p = ((t * 0.18) % 1);
        const mx = (1-p)*(1-p)*(x + sw*0.14) + 2*(1-p)*p*(x + sw*0.5) + p*p*(x + sw*0.86);
        const my = (1-p)*(1-p)*(y + sh*0.72) + 2*(1-p)*p*(y + sh*0.16) + p*p*(y + sh*0.58);
        ctx.fillStyle = '#f0cf88';
        ctx.beginPath(); ctx.arc(mx, my, 2.4, 0, Math.PI * 2); ctx.fill();
        // Mini HUD readout text
        ctx.fillStyle = 'rgba(202, 228, 255, 0.85)';
        ctx.font = `600 ${Math.max(6, Math.round(sh * 0.16))}px "JetBrains Mono", monospace`;
        ctx.fillText('FL360 · 0.84M', x + 5, y + sh - 5);
        ctx.restore();
    }

    /* 3D beveled recessed cabin window frame (gives thick realistic fuselage wall depth!) */
    function drawWindowReveal3D(ctx, wx, wy, ww, wh, r, mood) {
        // Outer recessed bevel shadow
        ctx.save();
        ctx.strokeStyle = mood === 'night' ? 'rgba(0,0,0,0.68)' : mood === 'sunset' ? 'rgba(42,18,32,0.52)' : 'rgba(46,72,104,0.34)';
        ctx.lineWidth = 24;
        ctx.beginPath(); ctx.roundRect(wx - 2, wy - 2, ww + 4, wh + 4, r + 4); ctx.stroke();
        // Inner thick sculpted sidewall tunnel highlight
        const rim = ctx.createLinearGradient(wx, wy, wx + ww, wy + wh);
        if (mood === 'night') {
            rim.addColorStop(0, '#14243b'); rim.addColorStop(0.5, '#2b4363'); rim.addColorStop(1, '#0d192b');
        } else if (mood === 'sunset') {
            rim.addColorStop(0, '#734452'); rim.addColorStop(0.5, '#f2ba96'); rim.addColorStop(1, '#4c2c3c');
        } else {
            rim.addColorStop(0, '#b6cae0'); rim.addColorStop(0.5, '#ffffff'); rim.addColorStop(1, '#9ab4cf');
        }
        ctx.strokeStyle = rim; ctx.lineWidth = 11;
        ctx.beginPath(); ctx.roundRect(wx, wy, ww, wh, r); ctx.stroke();
        ctx.restore();
    }

    /* 3D Overhead ribbed luggage bins + aisle ceiling perspective converging toward vanishing point */
    function drawCabinPerspectiveTunnel(ctx, w, h, px, py, mood, accentHex) {
        const vx = w * 0.5 + px * 0.25, vy = h * 0.42 + py * 0.2;
        ctx.save();
        // Overhead bin seam lines converging in true 3D perspective
        ctx.strokeStyle = mood === 'night' ? 'rgba(130, 178, 232, 0.14)' : mood === 'sunset' ? 'rgba(255, 204, 166, 0.18)' : 'rgba(255, 255, 255, 0.28)';
        ctx.lineWidth = 1.4;
        [0.08, 0.22, 0.78, 0.92].forEach(xf => {
            ctx.beginPath(); ctx.moveTo(w * xf, 0); ctx.lineTo(vx, vy); ctx.stroke();
        });
        // Floor aisle perspective runner + glowing LED escape path dots
        const floorY = h * 0.78;
        ctx.fillStyle = mood === 'night' ? 'rgba(6, 16, 32, 0.72)' : 'rgba(18, 36, 62, 0.28)';
        ctx.beginPath();
        ctx.moveTo(w * 0.22, h); ctx.lineTo(vx - 34, vy + h * 0.22);
        ctx.lineTo(vx + 34, vy + h * 0.22); ctx.lineTo(w * 0.78, h);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = accentHex; ctx.globalAlpha = mood === 'night' ? 0.75 : 0.35;
        ctx.setLineDash([8, 12]); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(w * 0.28, h); ctx.lineTo(vx - 26, vy + h * 0.24); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(w * 0.72, h); ctx.lineTo(vx + 26, vy + h * 0.24); ctx.stroke();
        ctx.setLineDash([]); ctx.globalAlpha = 1;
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
            if (skyMood === 'night') {
                wall.addColorStop(0, '#0a1628'); wall.addColorStop(0.5, '#122644'); wall.addColorStop(1, '#071120');
            } else if (skyMood === 'sunset') {
                wall.addColorStop(0, '#46304e'); wall.addColorStop(0.5, '#8c616a'); wall.addColorStop(1, '#3a2234');
            } else {
                wall.addColorStop(0, '#bdd4ea'); wall.addColorStop(0.5, '#ebf3fb'); wall.addColorStop(1, '#8ba9c9');
            }
            ctx.fillStyle = wall; ctx.fillRect(0, 0, w, h);

            // Boeing Sky Interior LED ceiling cove synced to sky mood!
            const cove = ctx.createLinearGradient(0, 0, 0, h * 0.28);
            if (skyMood === 'night') { cove.addColorStop(0, '#071a38'); cove.addColorStop(0.65, '#1a4278'); cove.addColorStop(1, '#26538f'); }
            else if (skyMood === 'sunset') { cove.addColorStop(0, '#3e2354'); cove.addColorStop(0.65, '#c46c62'); cove.addColorStop(1, '#f4b68c'); }
            else { cove.addColorStop(0, '#104c8f'); cove.addColorStop(0.65, '#4da0eb'); cove.addColorStop(1, '#e1f0fc'); }
            ctx.fillStyle = cove;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, 0);
            ctx.lineTo(w, h * 0.2 + py * 0.3); ctx.quadraticCurveTo(w * 0.5, h * 0.28 + py * 0.4, 0, h * 0.2 + py * 0.3); ctx.closePath(); ctx.fill();

            const compact = w < 640;
            // True 3D overhead luggage bin ribs & floor aisle LED strip perspective
            drawCabinPerspectiveTunnel(ctx, w, h, px, py, skyMood, skyMood === 'sunset' ? '#ffc58c' : '#74c0fc');

            const wx = (compact ? w * 0.14 : w * 0.42) + px * 0.5, wy = h * 0.22 + py * 0.4, ww = compact ? w * 0.72 : w * 0.46, wh = compact ? h * 0.36 : h * 0.48;
            drawSkyWindow(ctx, wx, wy, ww, wh, 54, t, skyMood, true);
            drawWindowReveal3D(ctx, wx, wy, ww, wh, 54, skyMood);

            // Volumetric light shaft + floating motes from window into cabin
            drawCabinLightShaftAndMotes(ctx, wx, wy, ww, wh, skyMood, t, w, h);

            // Overhead warm personal reading light in night mode
            if (skyMood === 'night') {
                drawReadingLightCone(ctx, w * (compact ? 0.32 : 0.2), h * 0.18, 220, h * 0.6, 'rgba(255,224,166,0.22)');
            }

            // 3D Sculpted aviation seats receding in perspective + live seatback IFE screens!
            const rows = compact
                ? [{ x: w * 0.12 + px * 0.85, y: h * 0.58 + py * 0.7, s: 0.76 }, { x: w * 0.42 + px * 0.65, y: h * 0.56 + py * 0.5, s: 0.62 }]
                : [{ x: w * 0.08 + px * 0.9, y: h * 0.52 + py * 0.8, s: 1.08 }, { x: w * 0.22 + px * 0.7, y: h * 0.48 + py * 0.6, s: 0.84 }, { x: w * 0.34 + px * 0.5, y: h * 0.46 + py * 0.45, s: 0.66 }];
            rows.forEach((r, idx) => {
                const bw = 136 * r.s, bh = 250 * r.s;
                // Soft 3D seat cast shadow
                ctx.fillStyle = 'rgba(0,0,0,0.34)';
                ctx.beginPath(); ctx.roundRect(r.x + 12 * r.s, r.y + 10 * r.s, bw, bh, 18 * r.s); ctx.fill();
                // Main sculpted backrest shell
                const sg = ctx.createLinearGradient(r.x, r.y, r.x + bw, r.y + bh);
                if (skyMood === 'night') { sg.addColorStop(0, '#1e3f6b'); sg.addColorStop(0.5, '#132847'); sg.addColorStop(1, '#081424'); }
                else if (skyMood === 'sunset') { sg.addColorStop(0, '#5a4e76'); sg.addColorStop(0.5, '#3b3759'); sg.addColorStop(1, '#1a1a30'); }
                else { sg.addColorStop(0, '#366da8'); sg.addColorStop(0.5, '#224b7c'); sg.addColorStop(1, '#122a49'); }
                ctx.fillStyle = sg; ctx.beginPath(); ctx.roundRect(r.x, r.y, bw, bh, 18 * r.s); ctx.fill();
                // Crisp antimacassar linen headrest with shadow lip
                ctx.fillStyle = 'rgba(0,0,0,0.22)';
                ctx.beginPath(); ctx.roundRect(r.x + 12 * r.s, r.y + 4 * r.s, bw - 24 * r.s, 72 * r.s, 10 * r.s); ctx.fill();
                ctx.fillStyle = skyMood === 'night' ? '#a6bad2' : skyMood === 'sunset' ? '#fae0cf' : '#fcf8f2';
                ctx.beginPath(); ctx.roundRect(r.x + 12 * r.s, r.y - 6 * r.s, bw - 24 * r.s, 72 * r.s, 10 * r.s); ctx.fill();
                // Glowing IFE display screen on seatback!
                if (idx === 0 || !compact) {
                    drawIFEScreen(ctx, r.x + 20 * r.s, r.y + 84 * r.s, bw - 40 * r.s, 68 * r.s, skyMood, t);
                }
            });
        }

        function drawBusinessPOV(t, px, py) {
            const wood = ctx.createLinearGradient(0, 0, 0, h);
            if (skyMood === 'night') {
                wood.addColorStop(0, '#040b16'); wood.addColorStop(0.35, '#0c1c30'); wood.addColorStop(0.75, '#091524'); wood.addColorStop(1, '#030811');
            } else if (skyMood === 'sunset') {
                wood.addColorStop(0, '#241836'); wood.addColorStop(0.35, '#4c2c44'); wood.addColorStop(0.75, '#331d2d'); wood.addColorStop(1, '#140c18');
            } else {
                wood.addColorStop(0, '#18375a'); wood.addColorStop(0.35, '#2b5073'); wood.addColorStop(0.75, '#1d3247'); wood.addColorStop(1, '#0e1b2b');
            }
            ctx.fillStyle = wood; ctx.fillRect(0, 0, w, h);

            for (let i = 0; i < 4; i++) {
                const lx = w * (0.28 + i * 0.14) + px * (0.25 + i * 0.08), ly = h * 0.11 + i * 16 + py * 0.3, rad = 52 - i * 8;
                const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, rad * 2.6);
                const gCol = skyMood === 'sunset' ? 'rgba(255,200,136,0.92)' : skyMood === 'night' ? 'rgba(255,222,162,0.72)' : 'rgba(255,248,228,0.94)';
                const aCol = skyMood === 'sunset' ? 'rgba(232,126,102,0.34)' : skyMood === 'night' ? 'rgba(92,152,232,0.22)' : 'rgba(130,192,248,0.38)';
                glow.addColorStop(0, gCol); glow.addColorStop(0.3, aCol); glow.addColorStop(1, 'rgba(0,0,0,0)');
                ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(lx, ly, rad * 2.6, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = skyMood === 'night' ? '#ffecc2' : '#fff8e8';
                ctx.beginPath(); ctx.ellipse(lx, ly, rad, rad * 0.3, 0, 0, Math.PI * 2); ctx.fill();
            }

            drawCabinPerspectiveTunnel(ctx, w, h, px, py, skyMood, '#e6c27a');

            const compact = w < 640;
            const wx = (compact ? w * 0.08 : w * 0.04) + px * 0.4, wy = h * 0.23 + py * 0.4, ww = compact ? w * 0.84 : w * 0.46, wh = compact ? h * 0.36 : h * 0.5;
            drawSkyWindow(ctx, wx, wy, ww, wh, 32, t, skyMood, true);
            drawWindowReveal3D(ctx, wx, wy, ww, wh, 32, skyMood);
            ctx.lineWidth = 4; ctx.strokeStyle = skyMood === 'sunset' ? '#ffcf88' : skyMood === 'night' ? '#9c7c48' : '#e0b970';
            ctx.beginPath(); ctx.roundRect(wx, wy, ww, wh, 32); ctx.stroke();
            ctx.fillStyle = skyMood === 'night' ? '#0b2624' : '#12423c';
            ctx.beginPath(); ctx.roundRect(wx - 28, wy - 8, 56, wh + 32, 12); ctx.fill();
            ctx.beginPath(); ctx.roundRect(wx + ww - 24, wy - 8, 56, wh + 32, 12); ctx.fill();

            drawCabinLightShaftAndMotes(ctx, wx, wy, ww, wh, skyMood, t, w, h);

            if (skyMood === 'night') {
                drawReadingLightCone(ctx, wx + ww + (compact ? -60 : 90), h * 0.16, 260, h * 0.65, 'rgba(255,220,152,0.20)');
            }

            const chairs = compact
                ? [{ x: w * 0.14 + px * 0.85, y: h * 0.59 + py * 0.7, s: 0.82 }, { x: w * 0.54 + px * 0.65, y: h * 0.57 + py * 0.55, s: 0.7 }]
                : [{ x: w * 0.18 + px * 0.95, y: h * 0.49 + py * 0.85, s: 1.15 }, { x: w * 0.36 + px * 0.72, y: h * 0.46 + py * 0.65, s: 0.9 }, { x: w * 0.66 + px * 0.75, y: h * 0.47 + py * 0.65, s: 0.9 }];
            chairs.forEach((c, idx) => {
                const bw = 150 * c.s, bh = 250 * c.s;
                ctx.fillStyle = 'rgba(0,0,0,0.42)';
                ctx.beginPath(); ctx.roundRect(c.x + 12 * c.s, c.y + 12 * c.s, bw, bh, 20 * c.s); ctx.fill();
                const cg = ctx.createLinearGradient(c.x, c.y, c.x + bw, c.y + bh);
                if (skyMood === 'night') { cg.addColorStop(0, '#22665c'); cg.addColorStop(0.55, '#103933'); cg.addColorStop(1, '#061a17'); }
                else if (skyMood === 'sunset') { cg.addColorStop(0, '#3e9987'); cg.addColorStop(0.55, '#1f5950'); cg.addColorStop(1, '#0e2b27'); }
                else { cg.addColorStop(0, '#339485'); cg.addColorStop(0.55, '#1c5c52'); cg.addColorStop(1, '#0e332e'); }
                ctx.fillStyle = cg; ctx.beginPath(); ctx.roundRect(c.x, c.y, bw, bh, 20 * c.s); ctx.fill();
                // Sculpted velvet headrest & metallic gold piping
                ctx.fillStyle = skyMood === 'night' ? '#2c7c70' : '#3ca897';
                ctx.beginPath(); ctx.roundRect(c.x + 16 * c.s, c.y - 24 * c.s, bw - 32 * c.s, 48 * c.s, 14 * c.s); ctx.fill();
                ctx.strokeStyle = skyMood === 'sunset' ? 'rgba(255,212,140,0.78)' : 'rgba(230,194,122,0.62)';
                ctx.lineWidth = 2; ctx.strokeRect(c.x + 8 * c.s, c.y + 26 * c.s, bw - 16 * c.s, bh * 0.52);
                if (idx === 0) drawIFEScreen(ctx, c.x + 26 * c.s, c.y + 44 * c.s, bw - 52 * c.s, 72 * c.s, skyMood, t);
            });
        }

        function drawRoyalSuitePOV(t, px, py) {
            const wall = ctx.createLinearGradient(0, 0, w, h);
            if (skyMood === 'night') {
                wall.addColorStop(0, '#1b0d07'); wall.addColorStop(0.45, '#3b1c0e'); wall.addColorStop(0.78, '#261209'); wall.addColorStop(1, '#100703');
            } else if (skyMood === 'sunset') {
                wall.addColorStop(0, '#4f2014'); wall.addColorStop(0.4, '#8d4323'); wall.addColorStop(0.75, '#622b18'); wall.addColorStop(1, '#261008');
            } else {
                wall.addColorStop(0, '#4c2614'); wall.addColorStop(0.4, '#7d4426'); wall.addColorStop(0.75, '#592e18'); wall.addColorStop(1, '#2a150b');
            }
            ctx.fillStyle = wall; ctx.fillRect(0, 0, w, h);

            [[w * 0.56, h * 0.36, 74], [w * 0.74, h * 0.42, 56], [w * 0.9, h * 0.36, 74]].forEach(([cx, cy, s]) => {
                ctx.strokeStyle = skyMood === 'sunset' ? 'rgba(255,216,144,0.9)' : skyMood === 'night' ? 'rgba(218,178,104,0.56)' : 'rgba(235,198,126,0.82)';
                ctx.lineWidth = 2.2;
                ctx.beginPath(); ctx.moveTo(cx + px * 0.55, cy + py * 0.45 - s); ctx.lineTo(cx + px * 0.55 + s, cy + py * 0.45);
                ctx.lineTo(cx + px * 0.55, cy + py * 0.45 + s); ctx.lineTo(cx + px * 0.55 - s, cy + py * 0.45); ctx.closePath(); ctx.stroke();
            });

            // Warm luxury brass sconce lamp glow (especially cozy in Sunset & Night!)
            const scX = w * 0.64 + px * 0.45, scY = h * 0.34 + py * 0.4;
            const sconce = ctx.createRadialGradient(scX, scY, 4, scX, scY, skyMood === 'night' ? 190 : 120);
            sconce.addColorStop(0, skyMood === 'night' ? 'rgba(255,218,142,0.55)' : 'rgba(255,228,172,0.28)');
            sconce.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = sconce; ctx.beginPath(); ctx.arc(scX, scY, 190, 0, Math.PI * 2); ctx.fill();

            const compact = w < 640;
            const wx = (compact ? w * 0.1 : w * 0.03) + px * 0.4, wy = h * 0.21 + py * 0.35, ww = compact ? w * 0.8 : w * 0.34, wh = compact ? h * 0.38 : h * 0.58;
            drawSkyWindow(ctx, wx, wy, ww, wh, 26, t, skyMood, false);
            drawWindowReveal3D(ctx, wx, wy, ww, wh, 26, skyMood);
            ctx.lineWidth = 4; ctx.strokeStyle = '#e0b86c'; ctx.beginPath(); ctx.roundRect(wx, wy, ww, wh, 26); ctx.stroke();

            // Personal wide 3D cinema suite display on the walnut wall
            if (!compact) {
                drawIFEScreen(ctx, w * 0.56 + px * 0.6, h * 0.22 + py * 0.45, Math.min(240, w * 0.2), 118, skyMood, t);
            }

            drawCabinLightShaftAndMotes(ctx, wx, wy, ww, wh, skyMood, t, w, h);

            const bx = (compact ? w * 0.08 : w * 0.25) + px * 0.8, by = (compact ? h * 0.65 : h * 0.61) + py * 0.7;
            const bwSuite = compact ? w * 0.84 : w * 0.56;
            // Suite bed base shadow
            ctx.fillStyle = 'rgba(0,0,0,0.45)';
            ctx.beginPath(); ctx.roundRect(bx + 8, by + 64, bwSuite, h * 0.34, 22); ctx.fill();
            ctx.fillStyle = skyMood === 'night' ? '#13332d' : '#1f4f46';
            ctx.beginPath(); ctx.roundRect(bx + 12, by - 42, bwSuite - 24, 88, 16); ctx.fill();
            ctx.strokeStyle = '#e6c27a'; ctx.lineWidth = 2; ctx.stroke();
            // Plump pillows with soft shaded undersides
            ctx.fillStyle = 'rgba(0,0,0,0.18)';
            ctx.beginPath(); ctx.roundRect(bx + 26, by + 12, bwSuite * 0.38, 60, 12); ctx.fill();
            ctx.beginPath(); ctx.roundRect(bx + bwSuite * 0.52, by + 12, bwSuite * 0.38, 60, 12); ctx.fill();
            ctx.fillStyle = skyMood === 'night' ? '#cfc4b2' : skyMood === 'sunset' ? '#fff0e0' : '#fcf8f0';
            ctx.beginPath(); ctx.roundRect(bx + 26, by + 2, bwSuite * 0.38, 60, 12); ctx.fill();
            ctx.beginPath(); ctx.roundRect(bx + bwSuite * 0.52, by + 2, bwSuite * 0.38, 60, 12); ctx.fill();
            // Quilted duvet with 3D sheen gradient
            const dv = ctx.createLinearGradient(bx, by + 54, bx + bwSuite, by + 54 + h * 0.3);
            if (skyMood === 'night') { dv.addColorStop(0, '#c0b19b'); dv.addColorStop(1, '#8d7d68'); }
            else if (skyMood === 'sunset') { dv.addColorStop(0, '#fae2cc'); dv.addColorStop(1, '#d6b092'); }
            else { dv.addColorStop(0, '#f5eee0'); dv.addColorStop(1, '#d8ccb4'); }
            ctx.fillStyle = dv; ctx.beginPath(); ctx.roundRect(bx, by + 54, bwSuite, h * 0.34, 20); ctx.fill();
            // Folded cobalt cashmere throw blanket
            ctx.fillStyle = skyMood === 'night' ? '#143c68' : '#1c5da0';
            ctx.beginPath(); ctx.roundRect(bx + bwSuite * 0.24, by + 118, bwSuite * 0.52, 92, 14); ctx.fill();
            ctx.strokeStyle = 'rgba(230,194,122,0.5)'; ctx.lineWidth = 1.5; ctx.stroke();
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
            g.addColorStop(0, '#3a1b0e'); g.addColorStop(0.55, '#7a3e20'); g.addColorStop(1, '#1e0e06');
            ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
            drawSkyWindow(ctx, 22, 26, 178, 198, 22, 1, 'sunset', false);
            drawWindowReveal3D(ctx, 22, 26, 178, 198, 22, 'sunset');
            ctx.strokeStyle = 'rgba(245,208,136,0.88)'; ctx.lineWidth = 2;
            [305, 432].forEach(cx => { ctx.beginPath(); ctx.moveTo(cx, 48); ctx.lineTo(cx+38, 86); ctx.lineTo(cx, 124); ctx.lineTo(cx-38, 86); ctx.closePath(); ctx.stroke(); });
            drawCabinLightShaftAndMotes(ctx, 22, 26, 178, 198, 'sunset', 1.2, w, h);
            drawIFEScreen(ctx, 262, 54, 108, 62, 'sunset', 2.4);
            ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.beginPath(); ctx.roundRect(208, 168, 286, 52, 12); ctx.fill();
            ctx.fillStyle = '#1f4f46'; ctx.beginPath(); ctx.roundRect(206, 160, 282, 48, 10); ctx.fill();
            ctx.strokeStyle = '#e6c27a'; ctx.lineWidth = 1.5; ctx.stroke();
            ctx.fillStyle = '#fff3e2'; ctx.beginPath(); ctx.roundRect(220, 184, 114, 42, 8); ctx.fill(); ctx.beginPath(); ctx.roundRect(352, 184, 114, 42, 8); ctx.fill();
            ctx.fillStyle = '#e8d7b8'; ctx.beginPath(); ctx.roundRect(200, 216, 294, 64, 10); ctx.fill();
            ctx.fillStyle = '#1c5da0'; ctx.beginPath(); ctx.roundRect(272, 232, 152, 48, 8); ctx.fill();
        } else if (cabinId === 'business') {
            const g = ctx.createLinearGradient(0, 0, 0, h);
            g.addColorStop(0, '#0f2035'); g.addColorStop(0.5, '#24425c'); g.addColorStop(1, '#091422');
            ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
            drawSkyWindow(ctx, 18, 30, 214, 184, 24, 2, 'day', true);
            drawWindowReveal3D(ctx, 18, 30, 214, 184, 24, 'day');
            drawCabinLightShaftAndMotes(ctx, 18, 30, 214, 184, 'day', 2.0, w, h);
            ctx.fillStyle = '#12423c'; ctx.fillRect(10, 28, 22, 190); ctx.fillRect(222, 28, 22, 190);
            [274, 382].forEach((cx, i) => {
                ctx.fillStyle = 'rgba(0,0,0,0.42)'; ctx.beginPath(); ctx.roundRect(cx + 8, 112, 88, 148, 14); ctx.fill();
                const sg = ctx.createLinearGradient(cx, 104, cx + 88, 254);
                sg.addColorStop(0, i === 0 ? '#2f9182' : '#247165'); sg.addColorStop(1, '#0e332d');
                ctx.fillStyle = sg; ctx.beginPath(); ctx.roundRect(cx, 104, 88, 148, 14); ctx.fill();
                ctx.fillStyle = '#3ea897'; ctx.beginPath(); ctx.roundRect(cx + 8, 82, 72, 34, 10); ctx.fill();
                ctx.strokeStyle = 'rgba(230,194,122,0.58)'; ctx.lineWidth = 1.5; ctx.strokeRect(cx + 6, 116, 76, 98);
                if (i === 0) drawIFEScreen(ctx, cx + 14, 128, 60, 38, 'day', 3.1);
            });
        } else {
            const g = ctx.createLinearGradient(0, 0, w, h);
            g.addColorStop(0, '#0f4c8f'); g.addColorStop(0.42, '#c8dff5'); g.addColorStop(1, '#7a9ec2');
            ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
            drawSkyWindow(ctx, 256, 30, 234, 174, 38, 3, 'day', true);
            drawWindowReveal3D(ctx, 256, 30, 234, 174, 38, 'day');
            drawCabinLightShaftAndMotes(ctx, 256, 30, 234, 174, 'day', 0.8, w, h);
            [38, 144].forEach((cx, i) => {
                ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.beginPath(); ctx.roundRect(cx + 7, 122, 86, 138, 12); ctx.fill();
                const sg = ctx.createLinearGradient(cx, 114, cx + 86, 256);
                sg.addColorStop(0, '#3266a1'); sg.addColorStop(1, '#142f54');
                ctx.fillStyle = sg; ctx.beginPath(); ctx.roundRect(cx, 114, 86, 138, 12); ctx.fill();
                ctx.fillStyle = '#fcf8f2'; ctx.beginPath(); ctx.roundRect(cx + 10, 106, 66, 38, 8); ctx.fill();
                if (i === 0) drawIFEScreen(ctx, cx + 14, 152, 58, 36, 'day', 1.5);
            });
        }
    }

    global.SkySpatial = { createFuselageExplorer, createCabinPOVController, drawDestinationThumb, buildBarcodeSVG, drawCabinPreviewCard };
})(window);
