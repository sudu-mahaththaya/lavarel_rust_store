// Mobile drawer: tapping a chapter link closes the drawer.
// (Open/close button handling lives in the focus-mode IIFE below.)
(function () {
    var side = document.getElementById('sidebar');
    if (side) {
        side.addEventListener('click', function (e) {
            if (e.target.closest('a')) {
                side.classList.remove('open');
                var bd = document.querySelector('.sidebar-backdrop');
                if (bd) bd.classList.remove('show');
            }
        });
    }
})();

// Reading progress bar
(function () {
    var bar = document.getElementById('progress');
    if (!bar) return;
    function update() {
        var h = document.documentElement;
        var max = h.scrollHeight - h.clientHeight;
        bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
    }
    document.addEventListener('scroll', update, { passive: true });
    update();
})();

// Copy buttons on code blocks
(function () {
    document.querySelectorAll('.codeblock').forEach(function (block) {
        var pre = block.querySelector('pre');
        if (!pre) return;
        var btn = document.createElement('button');
        btn.className = 'copy-btn';
        btn.type = 'button';
        btn.textContent = 'Copy code';
        btn.setAttribute('aria-label', 'Copy code block');
        btn.addEventListener('click', function () {
            var text = pre.innerText;
            function done() {
                btn.textContent = 'Copied ✓';
                btn.classList.add('copied');
                setTimeout(function () { btn.textContent = 'Copy code'; btn.classList.remove('copied'); }, 1800);
            }
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).then(done).catch(function () { fallback(); });
            } else { fallback(); }
            function fallback() {
                var ta = document.createElement('textarea');
                ta.value = text; document.body.appendChild(ta); ta.select();
                try { document.execCommand('copy'); done(); } catch (e) { /* noop */ }
                ta.remove();
            }
        });
        block.appendChild(btn);
    });
})();

// Sidebar chapter search (press "/" to focus)
(function () {
    var side = document.getElementById('sidebar');
    if (!side) return;
    var input = document.createElement('input');
    input.className = 'nav-search';
    input.type = 'search';
    input.placeholder = 'Filter chapters…  ( / )';
    input.setAttribute('aria-label', 'Filter chapter links');
    var firstNav = side.querySelector('h4');
    side.insertBefore(input, firstNav);
    input.addEventListener('input', function () {
        var q = input.value.trim().toLowerCase();
        side.querySelectorAll('nav a').forEach(function (a) {
            a.style.display = (!q || a.textContent.toLowerCase().includes(q)) ? '' : 'none';
        });
    });
    document.addEventListener('keydown', function (e) {
        if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
            e.preventDefault(); input.focus();
        }
    });
})();

// Dark mode toggle (persisted)
(function () {
    var saved = null;
    try { saved = localStorage.getItem('zt-theme'); } catch (e) {}
    if (saved === 'dark') document.documentElement.dataset.theme = 'dark';
    var side = document.getElementById('sidebar');
    if (!side) return;
    var wrap = document.createElement('div');
    wrap.className = 'side-tools';
    var btn = document.createElement('button');
    btn.type = 'button';
    function label() { btn.textContent = document.documentElement.dataset.theme === 'dark' ? '☀️ Light mode' : '🌙 Dark mode'; }
    label();
    btn.addEventListener('click', function () {
        var dark = document.documentElement.dataset.theme !== 'dark';
        if (dark) document.documentElement.dataset.theme = 'dark'; else delete document.documentElement.dataset.theme;
        try { localStorage.setItem('zt-theme', dark ? 'dark' : 'light'); } catch (e) {}
        label();
    });
    wrap.appendChild(btn);
    var searchInput = side.querySelector('.nav-search');
    if (searchInput && searchInput.nextSibling) side.insertBefore(wrap, searchInput.nextSibling);
    else side.appendChild(wrap);
})();

// Chapter completion (persisted): "Mark complete" button + ✓ in sidebar/cards
(function () {
    var KEY = 'zt-complete';
    function load() { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } }
    function save(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {} }
    var file = location.pathname.split('/').pop() || 'index.html';

    function paint() {
        var done = load();
        document.querySelectorAll('.sidebar nav a, .card').forEach(function (a) {
            var href = (a.getAttribute('href') || '').split('/').pop();
            var existing = a.querySelector('.done-check');
            if (done.includes(href)) {
                if (!existing) { var s = document.createElement('span'); s.className = 'done-check'; s.textContent = '✓'; a.appendChild(s); }
            } else if (existing) { existing.remove(); }
        });
        var label = document.getElementById('progressLabel');
        if (label) {
            var total = Array.prototype.filter.call(document.querySelectorAll('.sidebar nav a'), function (a) { return /^ch\d/.test(a.getAttribute('href') || ''); }).length;
            label.textContent = done.filter(function (f) { return f.startsWith('ch'); }).length + ' / ' + total + ' chapters complete';
        }
        var btn = document.getElementById('completeBtn');
        if (btn) {
            var isDone = done.includes(file);
            btn.classList.toggle('is-done', isDone);
            btn.textContent = isDone ? '✓ Chapter complete — tap to undo' : 'Mark chapter complete';
        }
    }

    var side = document.getElementById('sidebar');
    if (side) {
        var lab = document.createElement('p');
        lab.className = 'progress-label';
        lab.id = 'progressLabel';
        var anchor = side.querySelector('.side-tools') || side.querySelector('.nav-search');
        if (anchor && anchor.nextSibling) side.insertBefore(lab, anchor.nextSibling);
        else side.appendChild(lab);
    }

    if (/^ch\d/.test(file)) {
        var pager = document.querySelector('.pager');
        if (pager) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.id = 'completeBtn';
            btn.className = 'complete-btn';
            pager.parentNode.insertBefore(btn, pager);
            btn.addEventListener('click', function () {
                var done = load();
                if (done.includes(file)) save(done.filter(function (f) { return f !== file; }));
                else { done.push(file); save(done); }
                paint();
            });
        }
    }
    paint();
})();

// Sidebar close / focus-reading mode (desktop collapse + mobile drawer close)
(function () {
    var layout = document.querySelector('.layout');
    var side = document.getElementById('sidebar');
    var menuBtn = document.getElementById('menuBtn');
    if (!layout || !side) return;

    var backdrop = document.createElement('div');
    backdrop.className = 'sidebar-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.appendChild(backdrop);

    function isDesktop() { return window.innerWidth > 920; }
    function collapsed() { return layout.classList.contains('sidebar-collapsed'); }

    function setCollapsed(v, persist) {
        layout.classList.toggle('sidebar-collapsed', v);
        if (menuBtn) menuBtn.setAttribute('aria-label', v ? 'Open chapter list' : 'Close chapter list');
        if (persist !== false) {
            try { localStorage.setItem('zt-sidebar', v ? 'closed' : 'open'); } catch (e) {}
        }
    }
    function closeMobile() { side.classList.remove('open'); backdrop.classList.remove('show'); }
    function openMobile() { side.classList.add('open'); backdrop.classList.add('show'); }
    function toggleMobile() { side.classList.contains('open') ? closeMobile() : openMobile(); }

    // Close button inside the sidebar
    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'side-close-btn';
    closeBtn.textContent = '«  Close chapters — focus reading';
    closeBtn.setAttribute('aria-label', 'Close sidebar for focus reading');
    var anchor = side.querySelector('.nav-home') || side.querySelector('h4');
    if (anchor) side.insertBefore(closeBtn, anchor); else side.appendChild(closeBtn);
    closeBtn.addEventListener('click', function () {
        if (isDesktop()) setCollapsed(true); else closeMobile();
    });

    // Topbar button: mobile toggles the drawer, desktop re-opens a collapsed sidebar
    if (menuBtn) {
        menuBtn.addEventListener('click', function () {
            if (isDesktop()) { if (collapsed()) setCollapsed(false); }
            else toggleMobile();
        });
    }

    backdrop.addEventListener('click', closeMobile);

    document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape') return;
        if (side.classList.contains('open')) closeMobile();
        else if (isDesktop() && !collapsed()) setCollapsed(true);
    });

    // Restore saved state on desktop
    try {
        if (localStorage.getItem('zt-sidebar') === 'closed' && isDesktop()) setCollapsed(true, false);
    } catch (e) {}

    window.addEventListener('resize', function () {
        if (isDesktop()) closeMobile();
    });
})();
