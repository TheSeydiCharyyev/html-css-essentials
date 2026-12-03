/**
 * Слайды лекций — курс HTML & CSS Essentials.
 *
 * Листать:  →  ↓  PageDown  пробел   — дальше
 *           ←  ↑  PageUp              — назад
 *           Home / End                — в начало / в конец
 *           F                         — полный экран (панель сверху прячется)
 *
 * Элементы с классом .step появляются по одному, прежде чем откроется следующий слайд.
 * Код в <pre data-lang="html|css|js"> подсвечивается сам; data-marks="3:a,6-8:b" выделяет строки.
 */
(function () {
    'use strict';

    var W = 1280, H = 720;

    /* ---------- подсветка кода ---------- */
    function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

    function hlHtml(src) {
        var out = '', last = 0, m, re = /<!--[\s\S]*?-->|<\/?[A-Za-z!][^>]*>/g;
        while ((m = re.exec(src))) {
            out += esc(src.slice(last, m.index));
            var tok = m[0];
            if (tok.indexOf('<!--') === 0) {
                out += '<span class="c">' + esc(tok) + '</span>';
            } else {
                var p = /^(<\/?)([A-Za-z!][\w-]*)([\s\S]*?)(\/?>)$/.exec(tok);
                var attrs = esc(p[3]).replace(/([\w-]+)(=)("[^"]*")/g, '<span class="a">$1</span>$2<span class="v">$3</span>');
                out += '<span class="p">' + esc(p[1]) + '</span><span class="t">' + p[2] + '</span>' +
                    attrs + '<span class="p">' + esc(p[4]) + '</span>';
            }
            last = re.lastIndex;
        }
        return out + esc(src.slice(last));
    }

    function hlCss(src) {
        return src.split('\n').map(function (line) {
            var cm = '', i = line.indexOf('/*'), m;
            if (i >= 0) { cm = '<span class="c">' + esc(line.slice(i)) + '</span>'; line = line.slice(0, i); }
            if ((m = /^(\s*)([^{}:]+?)(\s*\{\s*)([\w-]+)(\s*:\s*)([^;]*)(;?\s*\}\s*)$/.exec(line))) {
                line = m[1] + '<span class="s">' + esc(m[2]) + '</span>' + m[3] + '<span class="k">' + m[4] + '</span>' +
                    m[5] + '<span class="v">' + esc(m[6]) + '</span>' + m[7];
            } else if ((m = /^(\s*)([^{}]+?)(\s*\{\s*)$/.exec(line))) {
                line = m[1] + '<span class="s">' + esc(m[2]) + '</span>' + m[3];
            } else if ((m = /^(\s*)([\w-]+)(\s*:\s*)([^;]*)(;?)(\s*)$/.exec(line))) {
                line = m[1] + '<span class="k">' + m[2] + '</span>' + m[3] + '<span class="v">' + esc(m[4]) + '</span>' + m[5] + m[6];
            } else {
                line = esc(line);
            }
            return line + cm;
        }).join('\n');
    }

    function hlJs(src) {
        return src.split('\n').map(function (line) {
            if (/^\s*\/\//.test(line)) return '<span class="c">' + esc(line) + '</span>';
            return esc(line).replace(/'[^']*'|"[^"]*"/g, '<span class="v">$&</span>');
        }).join('\n');
    }

    function marksOf(pre) {
        var res = {}, spec = pre.getAttribute('data-marks');
        if (!spec) return res;
        spec.split(/[\s,]+/).forEach(function (part) {
            var m = /^(\d+)(?:-(\d+))?:(\w+)$/.exec(part);
            if (!m) return;
            for (var n = +m[1]; n <= +(m[2] || m[1]); n++) res[n] = m[3];
        });
        return res;
    }

    Array.prototype.forEach.call(document.querySelectorAll('pre[data-lang]'), function (pre) {
        var src = pre.textContent.replace(/^\n/, '').replace(/\s+$/, '');
        var lang = pre.getAttribute('data-lang');
        var html = lang === 'html' ? hlHtml(src) : lang === 'css' ? hlCss(src) : lang === 'js' ? hlJs(src) : esc(src);
        var marks = marksOf(pre);
        pre.innerHTML = html.split('\n').map(function (l, i) {
            return '<span class="ln' + (marks[i + 1] ? ' mk-' + marks[i + 1] : '') + '">' + (l || ' ') + '</span>';
        }).join('');
    });

    /* ---------- слайды ---------- */
    var deck = document.querySelector('.deck');
    if (!deck) return;
    var viewport = document.querySelector('.viewport');
    var slides = Array.prototype.slice.call(deck.querySelectorAll('.slide'));
    var cur = 0;

    var bar = document.createElement('div');
    bar.className = 'progress';
    var foot = document.createElement('div');
    foot.className = 'deck-foot';
    foot.innerHTML = '<span class="lbl"></span>' +
        '<button type="button" class="prev" title="Назад (←)">◀</button>' +
        '<button type="button" class="next" title="Дальше (→)">▶</button>' +
        '<span class="count"></span>';
    foot.querySelector('.lbl').textContent = deck.getAttribute('data-label') || '';
    deck.appendChild(bar);
    deck.appendChild(foot);
    var count = foot.querySelector('.count');
    var nextBtn = foot.querySelector('.next');

    function fit() {
        var w = viewport.clientWidth, h = viewport.clientHeight;
        var s = Math.min(w / W, h / H);
        deck.style.transform = 'scale(' + s + ')';
        deck.style.left = Math.max(0, (w - W * s) / 2) + 'px';
        deck.style.top = Math.max(0, (h - H * s) / 2) + 'px';
    }

    function steps(i) { return Array.prototype.slice.call(slides[i].querySelectorAll('.step')); }
    function hidden() { return steps(cur).filter(function (e) { return !e.classList.contains('shown'); }); }

    function update() {
        count.textContent = (cur + 1) + ' / ' + slides.length;
        bar.style.width = ((cur + 1) / slides.length * 100) + '%';
        nextBtn.classList.toggle('more', hidden().length > 0);
    }

    function show(i, revealAll) {
        if (i < 0 || i >= slides.length) return;
        slides[cur].classList.remove('active');
        cur = i;
        slides[cur].classList.add('active');
        steps(cur).forEach(function (e) { e.classList.toggle('shown', !!revealAll); });
        if (history.replaceState) history.replaceState(null, '', '#' + (cur + 1));
        update();
    }

    function next() {
        var h = hidden();
        if (h.length) { h[0].classList.add('shown'); update(); }
        else show(cur + 1, false);
    }
    function prev() { show(cur - 1, true); }

    function toggleFullscreen() {
        if (!document.fullscreenElement) {
            if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
        } else if (document.exitFullscreen) {
            document.exitFullscreen();
        }
    }

    foot.querySelector('.prev').addEventListener('click', function () { prev(); this.blur(); });
    nextBtn.addEventListener('click', function () { next(); this.blur(); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-action="fullscreen"]'), function (b) {
        b.addEventListener('click', function () { toggleFullscreen(); this.blur(); });
    });

    document.addEventListener('keydown', function (e) {
        if (e.ctrlKey || e.altKey || e.metaKey) return;
        var k = e.key;
        if ((k === ' ' || k === 'Enter') && e.target.closest && e.target.closest('a, button')) return;
        if (k === 'ArrowRight' || k === 'ArrowDown' || k === 'PageDown' || k === ' ' || k === 'Enter') { e.preventDefault(); next(); }
        else if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'PageUp' || k === 'Backspace') { e.preventDefault(); prev(); }
        else if (k === 'Home') { e.preventDefault(); show(0, false); }
        else if (k === 'End') { e.preventDefault(); show(slides.length - 1, false); }
        else if (k === 'f' || k === 'F' || k === 'а' || k === 'А') { toggleFullscreen(); }
    });

    document.addEventListener('fullscreenchange', function () {
        document.body.classList.toggle('fs', !!document.fullscreenElement);
        fit();
    });
    window.addEventListener('resize', fit);

    var start = parseInt(location.hash.slice(1), 10);
    fit();
    show(isNaN(start) ? 0 : Math.min(Math.max(start - 1, 0), slides.length - 1), false);

    window.__deck = { count: slides.length, show: show };
})();
