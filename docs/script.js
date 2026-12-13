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
