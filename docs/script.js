// Mobile sidebar toggle
(function () {
    var btn = document.getElementById('menuBtn');
    var side = document.getElementById('sidebar');
    if (btn && side) {
        btn.addEventListener('click', function () { side.classList.toggle('open'); });
        side.addEventListener('click', function (e) {
            if (e.target.closest('a')) side.classList.remove('open');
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
