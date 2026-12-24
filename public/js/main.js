/* ============================================================================
   KOMRON://OS — Interactive Shell, Network/AI Canvas, Command Palette & FX
   ============================================================================ */

(function () {
    'use strict';

    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isEn = (document.documentElement.lang || 'ru') === 'en';
    let shellDataCache = null;

    // ------------------------------------------------------------------------
    // Helpers
    // ------------------------------------------------------------------------
    function showToast(msg) {
        let el = document.getElementById('osToast');
        if (!el) return;
        el.textContent = msg;
        el.classList.add('is-visible');
        clearTimeout(el._timer);
        el._timer = setTimeout(() => el.classList.remove('is-visible'), 2200);
    }

    function setTheme(mode) {
        const next = mode === 'light' ? 'light' : 'dark';
        document.documentElement.dataset.theme = next;
        localStorage.setItem('theme', next);
        const btn = document.getElementById('themeToggle');
        if (btn) {
            btn.textContent = next === 'light' ? '\u2600' : '\u263E';
            btn.title = next === 'light'
                ? (isEn ? 'Switch to dark mode' : 'Тёмная тема')
                : (isEn ? 'Switch to light mode' : 'Светлая тема');
        }
    }

    function toggleMatrix(force) {
        const currentlyOn = document.documentElement.dataset.fx === 'matrix';
        const next = typeof force === 'boolean' ? force : !currentlyOn;
        if (next) {
            document.documentElement.dataset.fx = 'matrix';
            localStorage.setItem('os_fx', 'matrix');
            showToast(isEn ? 'MATRIX MODE :: ENGAGED' : 'РЕЖИМ MATRIX :: АКТИВЕН');
        } else {
            delete document.documentElement.dataset.fx;
            localStorage.removeItem('os_fx');
            showToast(isEn ? 'NEURAL CYAN :: RESTORED' : 'РЕЖИМ CYAN :: ВОССТАНОВЛЕН');
        }
        return next;
    }

    async function getShellData() {
        if (shellDataCache) return shellDataCache;
        try {
            const res = await fetch('/api/shell', { headers: { Accept: 'application/json' } });
            if (!res.ok) throw new Error('HTTP ' + res.status);
            shellDataCache = await res.json();
            return shellDataCache;
        } catch (err) {
            return { lang: isEn ? 'en' : 'ru', about: null, projects: [], certificates: [], posts: [] };
        }
    }

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    // ------------------------------------------------------------------------
    // Boot Theme & FX immediately
    // ------------------------------------------------------------------------
    setTheme(localStorage.getItem('theme') || 'dark');
    if (localStorage.getItem('os_fx') === 'matrix') {
        document.documentElement.dataset.fx = 'matrix';
    }

    // ------------------------------------------------------------------------
    // Interactive Network / AI Topology Canvas
    // ------------------------------------------------------------------------
    function initNetworkCanvas() {
        const canvas = document.getElementById('netCanvas');
        if (!canvas || reduceMotion) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const labels = ['FW-01', 'CORE', 'AI-N1', 'SOC', 'BGP', 'DNS', 'VPN', 'IDS', 'API', 'K8S', 'SSH', 'ML-OPS'];
        let width = 0;
        let height = 0;
        let nodes = [];
        let packets = [];
        let ripples = [];
        const mouse = { x: -9999, y: -9999, active: false };

        function palette() {
            const light = document.documentElement.dataset.theme === 'light';
            const matrix = document.documentElement.dataset.fx === 'matrix';
            if (matrix) return { c1: '0,255,102', c2: '102,255,170', txt: 'rgba(130,255,180,0.55)' };
            if (light) return { c1: '0,104,201', c2: '0,140,90', txt: 'rgba(11,19,34,0.45)' };
            return { c1: '0,229,255', c2: '0,255,157', txt: 'rgba(142,160,184,0.5)' };
        }

        function resize() {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            canvas.style.width = width + 'px';
            canvas.style.height = height + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            const count = Math.max(18, Math.min(44, Math.floor((width * height) / 36000)));
            nodes = Array.from({ length: count }, (_, i) => ({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.34,
                vy: (Math.random() - 0.5) * 0.34,
                r: i < labels.length ? 3.2 : 2.1,
                label: i < labels.length ? labels[i] : null
            }));
            packets = [];
        }

        function spawnPacket(a, b) {
            if (packets.length > 26) return;
            packets.push({ from: a, to: b, t: 0, speed: 0.008 + Math.random() * 0.014 });
        }

        window.addEventListener('resize', resize);
        window.addEventListener('mousemove', (e) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
            mouse.active = true;
        }, { passive: true });
        window.addEventListener('mouseleave', () => { mouse.active = false; });
        window.addEventListener('click', (e) => {
            if (e.target.closest('a, button, input, textarea, .palette-box, .os-modal-box')) return;
            ripples.push({ x: e.clientX, y: e.clientY, r: 4, maxR: 220, a: 0.8 });
        });

        resize();
        let frame = 0;

        function tick() {
            if (document.hidden) {
                requestAnimationFrame(tick);
                return;
            }
            frame++;
            const pal = palette();
            ctx.clearRect(0, 0, width, height);

            const maxDist = Math.min(185, Math.max(120, width * 0.14));

            for (const n of nodes) {
                n.x += n.vx;
                n.y += n.vy;
                if (n.x < 10 || n.x > width - 10) n.vx *= -1;
                if (n.y < 10 || n.y > height - 10) n.vy *= -1;
            }

            // Edges
            for (let i = 0; i < nodes.length; i++) {
                for (let j = i + 1; j < nodes.length; j++) {
                    const a = nodes[i];
                    const b = nodes[j];
                    const dx = a.x - b.x;
                    const dy = a.y - b.y;
                    const d = Math.hypot(dx, dy);
                    if (d < maxDist) {
                        const alpha = (1 - d / maxDist) * 0.22;
                        ctx.strokeStyle = `rgba(${pal.c1},${alpha.toFixed(3)})`;
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.stroke();

                        if (frame % 48 === 0 && Math.random() < 0.06) {
                            spawnPacket(a, b);
                        }
                    }
                }
                if (mouse.active) {
                    const md = Math.hypot(nodes[i].x - mouse.x, nodes[i].y - mouse.y);
                    if (md < 180) {
                        ctx.strokeStyle = `rgba(${pal.c2},${((1 - md / 180) * 0.45).toFixed(3)})`;
                        ctx.lineWidth = 1.1;
                        ctx.beginPath();
                        ctx.moveTo(nodes[i].x, nodes[i].y);
                        ctx.lineTo(mouse.x, mouse.y);
                        ctx.stroke();
                    }
                }
            }

            // Packets
            for (let i = packets.length - 1; i >= 0; i--) {
                const p = packets[i];
                p.t += p.speed;
                if (p.t >= 1) {
                    packets.splice(i, 1);
                    continue;
                }
                const px = p.from.x + (p.to.x - p.from.x) * p.t;
                const py = p.from.y + (p.to.y - p.from.y) * p.t;
                ctx.fillStyle = `rgba(${pal.c2},0.92)`;
                ctx.beginPath();
                ctx.arc(px, py, 2.3, 0, Math.PI * 2);
                ctx.fill();
            }

            // Ripples
            for (let i = ripples.length - 1; i >= 0; i--) {
                const r = ripples[i];
                r.r += 4.5;
                r.a *= 0.94;
                if (r.r > r.maxR || r.a < 0.02) {
                    ripples.splice(i, 1);
                    continue;
                }
                ctx.strokeStyle = `rgba(${pal.c2},${r.a.toFixed(3)})`;
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
                ctx.stroke();
            }

            // Nodes & labels
            ctx.font = '10px "JetBrains Mono", monospace';
            for (const n of nodes) {
                ctx.fillStyle = `rgba(${n.label ? pal.c2 : pal.c1},0.85)`;
                ctx.beginPath();
                ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
                ctx.fill();
                if (n.label) {
                    ctx.fillStyle = pal.txt;
                    ctx.fillText(n.label, n.x + 7, n.y + 3);
                }
            }

            requestAnimationFrame(tick);
        }

        requestAnimationFrame(tick);
    }

    // ------------------------------------------------------------------------
    // Spotlight Cursor Borders
    // ------------------------------------------------------------------------
    function initSpotlight() {
        document.querySelectorAll('.spotlight').forEach((card) => {
            card.addEventListener('pointermove', (e) => {
                const rect = card.getBoundingClientRect();
                card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
                card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
            }, { passive: true });
        });
    }

    // ------------------------------------------------------------------------
    // Cipher-Scramble Decode Hover Effect
    // ------------------------------------------------------------------------
    function initScramble() {
        if (reduceMotion) return;
        const chars = '01ABCDEF#$%&/*<>';
        document.querySelectorAll('[data-scramble]').forEach((el) => {
            const orig = el.textContent;
            el.addEventListener('mouseenter', () => {
                if (el._scrambling) return;
                el._scrambling = true;
                let iter = 0;
                const timer = setInterval(() => {
                    el.textContent = orig
                        .split('')
                        .map((c, idx) => {
                            if (c === ' ') return ' ';
                            if (idx < iter) return orig[idx];
                            return chars[Math.floor(Math.random() * chars.length)];
                        })
                        .join('');
                    iter += 0.65;
                    if (iter >= orig.length) {
                        clearInterval(timer);
                        el.textContent = orig;
                        el._scrambling = false;
                    }
                }, 28);
            });
        });
    }

    // ------------------------------------------------------------------------
    // Live Clock & Telemetry in Bottom Dock
    // ------------------------------------------------------------------------
    function initDockTelemetry() {
        const clockEl = document.getElementById('osClock');
        const pingEl = document.getElementById('osPing');

        function updateClock() {
            if (!clockEl) return;
            const now = new Date();
            clockEl.textContent = now.toLocaleTimeString('ru-RU', { hour12: false });
        }
        updateClock();
        setInterval(updateClock, 1000);

        if (pingEl) {
            setInterval(() => {
                const ms = 8 + Math.floor(Math.random() * 11);
                pingEl.textContent = ms + 'ms';
            }, 2600);
        }
    }

    // ------------------------------------------------------------------------
    // Interactive Web Terminal (Home)
    // ------------------------------------------------------------------------
    function initShell() {
        const output = document.getElementById('shellOutput');
        const input = document.getElementById('shellInput');
        if (!output || !input) return;

        const history = [];
        let historyIdx = 0;
        const commands = [
            'help', 'whoami', 'neofetch', 'nmap skills', 'ls projects',
            'ls certs', 'ls blog', 'ping komron', 'ai', 'open about',
            'open projects', 'open certs', 'open blog', 'open contact',
            'theme dark', 'theme light', 'lang ru', 'lang en', 'matrix', 'clear'
        ];

        const promptEl = document.querySelector('.shell-prompt');
        const promptText = promptEl ? promptEl.textContent : 'komron@sec-core:~$';

        function appendLine(text, cls, isHtml) {
            const div = document.createElement('div');
            div.className = 'shell-line ' + (cls || 'shell-line--muted');
            if (isHtml) {
                div.innerHTML = text;
            } else {
                div.textContent = text;
            }
            output.appendChild(div);
            output.scrollTop = output.scrollHeight;
        }

        function boot() {
            const lines = isEn
                ? [
                    ['[OK] Kernel KOMRON://OS v4.2 initialized (TLS 1.3 / CSP-nonce)', 'shell-line--ok'],
                    ['[OK] Neural topology mesh connected :: 12 core nodes active', 'shell-line--ok'],
                    ['[OK] PostgreSQL vault mounted :: live index ready', 'shell-line--ok'],
                    ['Type `help` or click a quick command below. Press Ctrl+K anywhere.', 'shell-line--accent']
                ]
                : [
                    ['[OK] Ядро KOMRON://OS v4.2 запущено (TLS 1.3 / CSP-nonce)', 'shell-line--ok'],
                    ['[OK] Сетевая нейро-топология активна :: 12 узлов в строю', 'shell-line--ok'],
                    ['[OK] База PostgreSQL подключена :: живой индекс готов', 'shell-line--ok'],
                    ['Введи `help` или нажми быструю команду ниже. Ctrl+K работает везде.', 'shell-line--accent']
                ];
            lines.forEach(([txt, cls], i) => {
                setTimeout(() => appendLine(txt, cls), reduceMotion ? 0 : i * 160);
            });
        }

        async function runCommand(raw) {
            const cmd = raw.trim();
            if (!cmd) return;
            history.push(cmd);
            historyIdx = history.length;
            appendLine(`<span class="shell-prompt">${escapeHtml(promptText)}</span> ${escapeHtml(cmd)}`, 'shell-line--cmd', true);

            const lower = cmd.toLowerCase();
            const parts = lower.split(/\s+/);

            if (lower === 'clear') {
                output.innerHTML = '';
                return;
            }

            if (lower === 'help') {
                appendLine(isEn ? 'Available commands:' : 'Доступные команды:', 'shell-line--accent');
                [
                    '  whoami          — profile summary',
                    '  neofetch        — OS specs & stack',
                    '  nmap skills     — scan skills & technologies',
                    '  ls projects     — list projects from DB',
                    '  ls certs        — list certificates from DB',
                    '  ls blog         — list published blog posts',
                    '  ping komron     — ICMP trace to komron.sys',
                    '  ai <question>   — ask the local sysadmin AI',
                    '  open <page>     — about | projects | certs | blog | contact | admin',
                    '  theme <mode>    — dark | light',
                    '  lang <code >    — ru | en',
                    '  matrix          — toggle Matrix FX mode',
                    '  clear           — clear terminal'
                ].forEach(l => appendLine(l, 'shell-line--muted'));
                return;
            }

            if (lower === 'matrix') {
                toggleMatrix();
                appendLine(':: FX palette toggled.', 'shell-line--ok');
                return;
            }

            if (parts[0] === 'theme' && (parts[1] === 'dark' || parts[1] === 'light')) {
                setTheme(parts[1]);
                appendLine(`[OK] theme -> ${parts[1]}`, 'shell-line--ok');
                return;
            }

            if (parts[0] === 'lang' && (parts[1] === 'ru' || parts[1] === 'en')) {
                window.location.href = `/?lang=${parts[1]}`;
                return;
            }

            if (parts[0] === 'open') {
                const map = {
                    home: '/', about: '/about', projects: '/projects',
                    certs: '/certificates', certificates: '/certificates',
                    blog: '/blog', contact: '/contact', admin: '/auth/admin/login'
                };
                const target = map[parts[1]];
                if (target) {
                    appendLine(`[>>] Navigating to ${target} ...`, 'shell-line--ok');
                    setTimeout(() => { window.location.href = target; }, 220);
                } else {
                    appendLine(`open: unknown target "${parts[1] || ''}"`, 'shell-line--err');
                }
                return;
            }

            if (lower === 'ping komron' || lower === 'ping') {
                appendLine('PING komron.sys (10.0.42.1) 56(84) bytes of data.', 'shell-line--accent');
                const times = [1.42, 1.18, 0.94, 1.07];
                times.forEach((ms, i) => {
                    setTimeout(() => {
                        appendLine(`64 bytes from komron.sys: icmp_seq=${i + 1} ttl=64 time=${ms} ms`, 'shell-line--ok');
                        if (i === times.length - 1) {
                            appendLine('--- 4 packets transmitted, 4 received, 0% packet loss ---', 'shell-line--muted');
                        }
                    }, reduceMotion ? 0 : (i + 1) * 240);
                });
                return;
            }

            if (parts[0] === 'ai') {
                const q = cmd.slice(2).trim();
                const data = await getShellData();
                const skillsCount = data.about ? data.about.skills.length : 0;
                const resp = q
                    ? (isEn
                        ? `[AI] Query "${q}" analyzed: ${data.projects.length} projects, ${skillsCount} skills online. Try \`nmap skills\` or \`open contact\`.`
                        : `[AI] Запрос «${q}» обработан: в базе ${data.projects.length} проектов и ${skillsCount} навыков. Попробуй \`nmap skills\` или \`open contact\`.`)
                    : (isEn
                        ? '[AI] Ask anything: `ai security` or `ai stack`.'
                        : '[AI] Спроси что угодно, например: `ai безопасность` или `ai стек`.');
                appendLine(resp, 'shell-line--accent');
                return;
            }

            const data = await getShellData();

            if (lower === 'whoami') {
                const name = data.about ? data.about.title : 'Komron Juraev';
                const role = (data.profile && data.profile.role) || (data.about ? data.about.content : 'System Administrator & Security Enthusiast');
                const focus = (data.profile && data.profile.focus) || 'Cybersecurity · Networking · AI · Automation';
                const email = (data.contact && data.contact.email) || '';
                appendLine(`user:  ${name}`, 'shell-line--ok');
                appendLine(`role:  ${role}`, 'shell-line--muted');
                appendLine(`focus: ${focus}`, 'shell-line--accent');
                if (email) appendLine(`mail:  ${email}`, 'shell-line--muted');
                return;
            }

            if (lower === 'neofetch') {
                const host = (data.profile && data.profile.host) || 'komron.sys';
                const role = (data.profile && data.profile.role) || 'SysAdmin / SecOps';
                const lines = [
                    `  ╭──────────╮   ${host}`,
                    '  │ ⌘  OS 4  │   ----------------',
                    `  │  ╔══╗    │   Role:    ${role}`,
                    '  │  ╚══╝    │   Shield:  Helmet · CSP Nonce · CSRF',
                    `  ╰──────────╯   Index:   ${data.projects.length} proj · ${data.certificates.length} certs · ${data.posts.length} posts`
                ];
                lines.forEach(l => appendLine(l, 'shell-line--accent'));
                return;
            }

            if (lower === 'nmap skills' || lower === 'skills') {
                const skills = data.about && data.about.skills.length
                    ? data.about.skills
                    : ['Networking', 'Linux', 'Windows Server', 'Security', 'Python', 'Automation'];
                appendLine(`Starting Nmap scan on komron.sys (${skills.length} services)...`, 'shell-line--accent');
                skills.forEach((s, idx) => {
                    const port = 1000 + idx * 137;
                    appendLine(`${String(port).padEnd(6)} open   ${s}`, 'shell-line--ok');
                });
                return;
            }

            if (lower === 'ls projects' || lower === 'projects') {
                if (!data.projects.length) {
                    appendLine(isEn ? '(empty) No projects yet. Add via /admin.' : '(пусто) Проектов пока нет. Добавь через /admin.', 'shell-line--warn');
                    return;
                }
                data.projects.forEach((p, idx) => {
                    appendLine(`  [${idx + 1}] ${escapeHtml(p.title)} <span class="shell-line--muted">(${escapeHtml(p.technologies || 'stack')})</span>`, 'shell-line--ok', true);
                });
                appendLine('<a class="shell-link" href="/projects">-> open /projects</a>', 'shell-line--accent', true);
                return;
            }

            if (lower === 'ls certs' || lower === 'certs') {
                if (!data.certificates.length) {
                    appendLine(isEn ? '(empty) No certificates yet.' : '(пусто) Сертификаты пока не добавлены.', 'shell-line--warn');
                    return;
                }
                data.certificates.forEach((c, idx) => {
                    appendLine(`  [${idx + 1}] ${escapeHtml(c.title)}`, 'shell-line--ok', true);
                });
                appendLine('<a class="shell-link" href="/certificates">-> open /certificates</a>', 'shell-line--accent', true);
                return;
            }

            if (lower === 'ls blog' || lower === 'blog') {
                if (!data.posts.length) {
                    appendLine(isEn ? '(empty) No published posts yet.' : '(пусто) Опубликованных статей пока нет.', 'shell-line--warn');
                    return;
                }
                data.posts.forEach((p) => {
                    appendLine(`  • <a class="shell-link" href="/blog/${encodeURIComponent(p.slug)}">${escapeHtml(p.title)}</a>`, 'shell-line--ok', true);
                });
                return;
            }

            appendLine(`command not found: ${cmd}. Try \`help\`.`, 'shell-line--err');
        }

        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const val = input.value;
                input.value = '';
                runCommand(val);
            } else if (e.key === 'ArrowUp') {
                if (historyIdx > 0) {
                    historyIdx--;
                    input.value = history[historyIdx];
                }
                e.preventDefault();
            } else if (e.key === 'ArrowDown') {
                if (historyIdx < history.length - 1) {
                    historyIdx++;
                    input.value = history[historyIdx];
                } else {
                    historyIdx = history.length;
                    input.value = '';
                }
                e.preventDefault();
            } else if (e.key === 'Tab') {
                const cur = input.value.trim().toLowerCase();
                const match = commands.find(c => c.startsWith(cur));
                if (match) {
                    input.value = match;
                }
                e.preventDefault();
            }
        });

        document.querySelectorAll('[data-shell-cmd]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const cmd = btn.getAttribute('data-shell-cmd') || '';
                runCommand(cmd);
                input.focus();
            });
        });

        boot();
    }

    // ------------------------------------------------------------------------
    // Live Cipher / Hash Inspector (Home Micro-Widget)
    // ------------------------------------------------------------------------
    function initCipherWidget() {
        const input = document.getElementById('cipherInput');
        if (!input) return;
        const outB64 = document.getElementById('cipherB64');
        const outHex = document.getElementById('cipherHex');
        const outRot = document.getElementById('cipherRot');
        const outSha = document.getElementById('cipherSha');

        function rot13(s) {
            return s.replace(/[a-zA-Z]/g, (c) => {
                const base = c <= 'Z' ? 65 : 97;
                return String.fromCharCode(((c.charCodeAt(0) - base + 13) % 26) + base);
            });
        }

        async function update() {
            const val = input.value || '';
            const bytes = new TextEncoder().encode(val);
            if (outB64) {
                let bin = '';
                bytes.forEach(b => { bin += String.fromCharCode(b); });
                outB64.textContent = btoa(bin) || '—';
            }
            if (outHex) {
                outHex.textContent = Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join(' ') || '—';
            }
            if (outRot) {
                outRot.textContent = rot13(val) || '—';
            }
            if (outSha) {
                if (window.crypto && crypto.subtle && val) {
                    const hash = await crypto.subtle.digest('SHA-256', bytes);
                    outSha.textContent = Array.from(new Uint8Array(hash))
                        .map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32) + '…';
                } else {
                    outSha.textContent = '—';
                }
            }
        }

        input.addEventListener('input', update);
        update();
    }

    // ------------------------------------------------------------------------
    // Global Command Palette (Ctrl+K)
    // ------------------------------------------------------------------------
    function initCommandPalette() {
        const backdrop = document.getElementById('cmdPalette');
        const input = document.getElementById('paletteInput');
        const list = document.getElementById('paletteList');
        if (!backdrop || !input || !list) return;

        let items = [];
        let filtered = [];
        let selectedIdx = 0;

        async function buildItems() {
            const data = await getShellData();
            const base = [
                { title: isEn ? 'Home · OS Shell' : 'Главная · OS Shell', sub: '/', tag: 'page', run: () => location.href = '/' },
                { title: isEn ? 'About · SYSINFO' : 'О себе · SYSINFO', sub: '/about', tag: 'page', run: () => location.href = '/about' },
                { title: isEn ? 'Projects · REPOS' : 'Проекты · REPOS', sub: '/projects', tag: 'page', run: () => location.href = '/projects' },
                { title: isEn ? 'Certificates · VAULT' : 'Сертификаты · VAULT', sub: '/certificates', tag: 'page', run: () => location.href = '/certificates' },
                { title: isEn ? 'Blog · LOGS' : 'Блог · LOGS', sub: '/blog', tag: 'page', run: () => location.href = '/blog' },
                { title: isEn ? 'Contact · UPLINK' : 'Контакты · UPLINK', sub: '/contact', tag: 'page', run: () => location.href = '/contact' },
                { title: isEn ? 'Toggle Theme (Dark/Light)' : 'Переключить тему (Тёмная/Светлая)', sub: 'theme', tag: 'action', run: () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark') },
                { title: isEn ? 'Toggle Matrix FX Mode' : 'Включить/выключить Matrix FX', sub: 'fx:matrix', tag: 'action', run: () => toggleMatrix() },
                { title: isEn ? 'Switch Language → EN' : 'Язык → English (EN)', sub: '?lang=en', tag: 'lang', run: () => location.href = location.pathname + '?lang=en' },
                { title: isEn ? 'Switch Language → RU' : 'Язык → Русский (RU)', sub: '?lang=ru', tag: 'lang', run: () => location.href = location.pathname + '?lang=ru' },
                { title: 'Admin Panel Login', sub: '/auth/admin/login', tag: 'auth', run: () => location.href = '/auth/admin/login' }
            ];
            data.projects.forEach(p => base.push({
                title: p.title, sub: p.technologies || 'Project', tag: 'proj', run: () => location.href = '/projects'
            }));
            data.certificates.forEach(c => base.push({
                title: c.title, sub: 'Certificate', tag: 'cert', run: () => location.href = '/certificates'
            }));
            data.posts.forEach(p => base.push({
                title: p.title, sub: '/blog/' + p.slug, tag: 'post', run: () => location.href = '/blog/' + encodeURIComponent(p.slug)
            }));
            items = base;
        }

        function render() {
            const q = input.value.trim().toLowerCase();
            filtered = items.filter(it =>
                !q || it.title.toLowerCase().includes(q) || it.sub.toLowerCase().includes(q) || it.tag.toLowerCase().includes(q)
            );
            selectedIdx = 0;
            list.innerHTML = '';
            if (!filtered.length) {
                const empty = document.createElement('div');
                empty.className = 'palette-item';
                empty.textContent = isEn ? 'No matching commands.' : 'Ничего не найдено.';
                list.appendChild(empty);
                return;
            }
            filtered.forEach((it, idx) => {
                const row = document.createElement('div');
                row.className = 'palette-item' + (idx === selectedIdx ? ' is-selected' : '');
                row.innerHTML = `<div class="palette-item-left"><span class="palette-item-title">${escapeHtml(it.title)}</span><span class="palette-item-sub">${escapeHtml(it.sub)}</span></div><span class="palette-item-tag">${escapeHtml(it.tag)}</span>`;
                row.addEventListener('click', () => { close(); it.run(); });
                row.addEventListener('mouseenter', () => {
                    selectedIdx = idx;
                    list.querySelectorAll('.palette-item').forEach((el, i) => el.classList.toggle('is-selected', i === idx));
                });
                list.appendChild(row);
            });
        }

        async function open() {
            backdrop.classList.add('is-open');
            input.value = '';
            await buildItems();
            render();
            input.focus();
        }

        function close() {
            backdrop.classList.remove('is-open');
        }

        document.querySelectorAll('[data-open-palette]').forEach(btn => btn.addEventListener('click', open));
        backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
        input.addEventListener('input', render);
        input.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowDown') {
                selectedIdx = Math.min(filtered.length - 1, selectedIdx + 1);
                list.querySelectorAll('.palette-item').forEach((el, i) => el.classList.toggle('is-selected', i === selectedIdx));
                e.preventDefault();
            } else if (e.key === 'ArrowUp') {
                selectedIdx = Math.max(0, selectedIdx - 1);
                list.querySelectorAll('.palette-item').forEach((el, i) => el.classList.toggle('is-selected', i === selectedIdx));
                e.preventDefault();
            } else if (e.key === 'Enter' && filtered[selectedIdx]) {
                const action = filtered[selectedIdx].run;
                close();
                action();
            } else if (e.key === 'Escape') {
                close();
            }
        });

        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                if (backdrop.classList.contains('is-open')) close();
                else open();
            } else if (e.key === 'Escape' && backdrop.classList.contains('is-open')) {
                close();
            }
        });
    }

    // ------------------------------------------------------------------------
    // Projects Filter Chips
    // ------------------------------------------------------------------------
    function initProjectFilters() {
        const btns = document.querySelectorAll('[data-filter]');
        const cards = document.querySelectorAll('[data-tags]');
        if (!btns.length || !cards.length) return;
        btns.forEach(btn => {
            btn.addEventListener('click', () => {
                const f = btn.getAttribute('data-filter');
                btns.forEach(b => b.classList.toggle('is-active', b === btn));
                cards.forEach(c => {
                    const tags = (c.getAttribute('data-tags') || '').split('|');
                    const show = f === 'all' || tags.includes(f);
                    c.classList.toggle('is-hidden', !show);
                });
            });
        });
    }

    // ------------------------------------------------------------------------
    // Certificate Modal
    // ------------------------------------------------------------------------
    function initCertModal() {
        const modal = document.getElementById('imageModal');
        const img = document.getElementById('modalImage');
        const titleEl = document.getElementById('modalCaption');
        if (!modal || !img) return;

        function close() {
            modal.classList.remove('is-open');
        }

        document.querySelectorAll('.js-open-cert-modal').forEach(card => {
            card.addEventListener('click', () => {
                img.src = card.getAttribute('data-image') || '';
                if (titleEl) titleEl.textContent = card.getAttribute('data-title') || '';
                modal.classList.add('is-open');
            });
        });

        modal.querySelectorAll('[data-close-modal]').forEach(btn => btn.addEventListener('click', close));
        modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    }

    // ------------------------------------------------------------------------
    // Copy buttons, Read progress bar, Reveal, Forms, Mobile nav
    // ------------------------------------------------------------------------
    function initExtras() {
        // Mobile nav
        const navToggle = document.getElementById('navToggle');
        const navMenu = document.getElementById('navMenu');
        if (navToggle && navMenu) {
            navToggle.addEventListener('click', () => {
                const isOpen = navMenu.classList.toggle('is-open');
                navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            });
            navMenu.querySelectorAll('a').forEach(link => {
                link.addEventListener('click', () => {
                    navMenu.classList.remove('is-open');
                    navToggle.setAttribute('aria-expanded', 'false');
                });
            });
        }

        // Theme toggle
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                const cur = document.documentElement.dataset.theme || 'dark';
                setTheme(cur === 'dark' ? 'light' : 'dark');
            });
        }

        // Copy buttons
        document.querySelectorAll('[data-copy]').forEach(btn => {
            btn.addEventListener('click', async () => {
                const text = btn.getAttribute('data-copy') || '';
                try {
                    await navigator.clipboard.writeText(text);
                    showToast((isEn ? 'Copied: ' : 'Скопировано: ') + text);
                } catch (_) {
                    showToast(text);
                }
            });
        });

        // Post read progress
        const progress = document.getElementById('readProgress');
        if (progress) {
            const onScroll = () => {
                const doc = document.documentElement;
                const max = Math.max(1, doc.scrollHeight - window.innerHeight);
                progress.style.width = Math.min(100, Math.max(0, (window.scrollY / max) * 100)) + '%';
            };
            window.addEventListener('scroll', onScroll, { passive: true });
            onScroll();
        }

        // Reveal on scroll
        const reveals = document.querySelectorAll('.reveal');
        if (reduceMotion || !('IntersectionObserver' in window)) {
            reveals.forEach(el => el.classList.add('is-in'));
        } else {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-in');
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.08 });
            reveals.forEach(el => observer.observe(el));
        }

        // Form validation
        document.querySelectorAll('form').forEach(form => {
            form.addEventListener('submit', (e) => {
                let valid = true;
                form.querySelectorAll('input[required], textarea[required]').forEach(inp => {
                    const empty = !inp.value.trim();
                    inp.classList.toggle('is-invalid', empty);
                    if (empty) valid = false;
                });
                if (!valid) {
                    e.preventDefault();
                    showToast(isEn ? 'Please fill in all required fields.' : 'Заполни все обязательные поля.');
                }
            });
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        initNetworkCanvas();
        initSpotlight();
        initScramble();
        initDockTelemetry();
        initShell();
        initCipherWidget();
        initCommandPalette();
        initProjectFilters();
        initCertModal();
        initExtras();
    });
})();
