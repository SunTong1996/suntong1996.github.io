'use strict';

document.addEventListener('DOMContentLoaded', function () {
    var htmlEl = document.documentElement;
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- 年份 ---------- */
    var yearEl = document.getElementById('current-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    /* ---------- 主题（默认深色） ---------- */
    var themeToggle = document.getElementById('theme-toggle');
    var savedTheme = null;
    try { savedTheme = localStorage.getItem('theme'); } catch (e) { /* ignore */ }
    var initialTheme = savedTheme === 'light' ? 'light' : 'dark';
    htmlEl.setAttribute('data-theme', initialTheme);
    if (themeToggle) themeToggle.checked = initialTheme === 'dark';
    if (themeToggle) {
        themeToggle.addEventListener('change', function () {
            var theme = this.checked ? 'dark' : 'light';
            htmlEl.setAttribute('data-theme', theme);
            try { localStorage.setItem('theme', theme); } catch (e) { /* ignore */ }
        });
    }

    /* ---------- 平滑滚动 ---------- */
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener('click', function (e) {
            var id = this.getAttribute('href');
            if (!id || id === '#') return;
            var target = document.querySelector(id);
            if (!target) return;
            e.preventDefault();
            var nav = document.getElementById('top-nav');
            var offset = (nav ? nav.offsetHeight : 60) + 14;
            window.scrollTo({ top: target.offsetTop - offset, behavior: reduceMotion ? 'auto' : 'smooth' });
            try { history.replaceState(null, null, id); } catch (err) { /* ignore */ }
        });
    });

    /* ---------- 滚动进度 / 导航 / 回顶 / 高亮 ---------- */
    var progressBar = document.getElementById('scroll-progress');
    var nav = document.getElementById('top-nav');
    var backTop = document.getElementById('back-to-top');
    var sections = Array.prototype.slice.call(document.querySelectorAll('section[id]'));
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-links a'));

    function onScroll() {
        var doc = document.documentElement;
        var max = doc.scrollHeight - window.innerHeight;
        var ratio = max > 0 ? (window.scrollY / max) : 0;
        if (progressBar) progressBar.style.width = (ratio * 100).toFixed(2) + '%';
        if (nav) nav.classList.toggle('scrolled', window.scrollY > 24);
        if (backTop) backTop.classList.toggle('show', window.scrollY > 480);
        var pos = window.scrollY + 140;
        var current = '';
        sections.forEach(function (s) {
            if (pos >= s.offsetTop && pos < s.offsetTop + s.offsetHeight) current = s.id;
        });
        navLinks.forEach(function (l) {
            l.classList.toggle('active', l.getAttribute('href') === '#' + current);
        });
        updateTimeline();
    }
    window.addEventListener('scroll', onScroll, { passive: true });

    if (backTop) {
        backTop.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        });
    }

    /* ---------- 时间线进度 ---------- */
    var timeline = document.getElementById('timeline');
    var tlProgress = document.getElementById('tl-progress');
    function updateTimeline() {
        if (!timeline || !tlProgress) return;
        var rect = timeline.getBoundingClientRect();
        var vh = window.innerHeight;
        var total = rect.height;
        var visible = Math.min(Math.max(vh * 0.72 - rect.top, 0), total);
        tlProgress.style.height = (total > 0 ? (visible / total) * 100 : 0).toFixed(2) + '%';
    }

    /* ---------- 角色轮播 ---------- */
    var roles = ['AI 原生超级个体', 'AI 全栈开发者', 'AI Native Super Teacher', '创业者'];
    var roleEl = document.getElementById('role-rotator');
    if (roleEl && !reduceMotion) {
        var roleIdx = 0;
        setInterval(function () {
            roleEl.classList.add('swap');
            setTimeout(function () {
                roleIdx = (roleIdx + 1) % roles.length;
                roleEl.textContent = roles[roleIdx];
                roleEl.classList.remove('swap');
            }, 360);
        }, 3000);
    }

    /* ---------- 粒子星座 ---------- */
    var canvas = document.getElementById('mesh-canvas');
    if (canvas && canvas.getContext) {
        var ctx = canvas.getContext('2d');
        var hero = canvas.parentElement;
        var points = [];
        var rafId = null;
        var running = false;
        var DPR = Math.min(window.devicePixelRatio || 1, 2);

        function sizeCanvas() {
            var r = hero.getBoundingClientRect();
            canvas.width = Math.floor(r.width * DPR);
            canvas.height = Math.floor(r.height * DPR);
        }
        function seedPoints() {
            var count = window.innerWidth < 720 ? 34 : 64;
            points = [];
            for (var i = 0; i < count; i++) {
                points.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    vx: (Math.random() - 0.5) * 0.24 * DPR,
                    vy: (Math.random() - 0.5) * 0.24 * DPR,
                    r: (Math.random() * 1.6 + 0.7) * DPR
                });
            }
        }
        function themeColors() {
            var dark = htmlEl.getAttribute('data-theme') !== 'light';
            return dark
                ? { node: 'rgba(120,220,255,', line: 'rgba(120,170,255,', accent: 'rgba(60,235,196,' }
                : { node: 'rgba(30,90,160,', line: 'rgba(60,90,170,', accent: 'rgba(10,150,120,' };
        }
        function draw() {
            if (!running) return;
            var c = themeColors();
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            var linkDist = 150 * DPR;
            for (var i = 0; i < points.length; i++) {
                var p = points[i];
                p.x += p.vx; p.y += p.vy;
                if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
                if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = (i % 7 === 0 ? c.accent : c.node) + '0.55)';
                ctx.fill();
                for (var j = i + 1; j < points.length; j++) {
                    var q = points[j];
                    var dx = p.x - q.x, dy = p.y - q.y;
                    var d = Math.sqrt(dx * dx + dy * dy);
                    if (d < linkDist) {
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(q.x, q.y);
                        ctx.strokeStyle = c.line + (0.16 * (1 - d / linkDist)).toFixed(3) + ')';
                        ctx.lineWidth = DPR * 0.7;
                        ctx.stroke();
                    }
                }
            }
            rafId = requestAnimationFrame(draw);
        }
        function start() { if (!running) { running = true; draw(); } }
        function stop() { running = false; if (rafId) cancelAnimationFrame(rafId); }

        sizeCanvas();
        seedPoints();
        if (reduceMotion) {
            running = true; draw(); stop(); /* 只画一帧 */
            running = false;
        } else if ('IntersectionObserver' in window) {
            var heroIO = new IntersectionObserver(function (es) {
                es.forEach(function (en) { en.isIntersecting ? start() : stop(); });
            }, { threshold: 0.05 });
            heroIO.observe(hero);
        } else {
            start();
        }
        window.addEventListener('resize', function () {
            sizeCanvas(); seedPoints();
        }, { passive: true });
    }

    /* ---------- 入场动画 ---------- */
    var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
    if ('IntersectionObserver' in window && !reduceMotion) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
            });
        }, { threshold: 0.12 });
        reveals.forEach(function (el) { io.observe(el); });
    } else {
        reveals.forEach(function (el) { el.classList.add('in'); });
    }

    /* ---------- 数字滚动 ---------- */
    function countUp(el) {
        var target = parseInt(el.getAttribute('data-count'), 10);
        var suffix = el.getAttribute('data-suffix') || '';
        if (isNaN(target)) return;
        if (reduceMotion) { el.textContent = target + suffix; return; }
        var t0 = performance.now();
        var dur = 1500;
        function tick(t) {
            var k = Math.min((t - t0) / dur, 1);
            var ease = 1 - Math.pow(1 - k, 3);
            el.textContent = Math.round(target * ease) + suffix;
            if (k < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
    }
    var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
    if ('IntersectionObserver' in window && counters.length) {
        var cio = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) { countUp(en.target); cio.unobserve(en.target); }
            });
        }, { threshold: 0.5 });
        counters.forEach(function (el) { cio.observe(el); });
    } else {
        counters.forEach(countUp);
    }

    /* ---------- 卡片光斑跟随 ---------- */
    document.querySelectorAll('.project-card').forEach(function (card) {
        card.addEventListener('mousemove', function (e) {
            var r = card.getBoundingClientRect();
            card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
            card.style.setProperty('--my', (e.clientY - r.top) + 'px');
        });
    });

    /* ---------- 外链安全属性 ---------- */
    document.querySelectorAll('a[target="_blank"]').forEach(function (link) {
        link.setAttribute('rel', 'noopener noreferrer');
    });

    onScroll();

    /* 深链打开时立即定位（避免慢速平滑滚动） */
    if (location.hash) {
        var deep = document.querySelector(location.hash);
        if (deep) {
            var navEl = document.getElementById('top-nav');
            var gap = (navEl ? navEl.offsetHeight : 60) + 14;
            document.documentElement.scrollTop = Math.max(deep.offsetTop - gap, 0);
            onScroll();
        }
    }

    /* ============ 预约 ============ */
    var WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    var availGrid = document.getElementById('availability-grid');
    var updatedEl = document.getElementById('availability-updated');
    var modal = document.getElementById('booking-modal');
    var modalTitleSlot = document.getElementById('slot-label');
    var nameInput = document.getElementById('booking-name');
    var contactInput = document.getElementById('booking-contact');
    var topicInput = document.getElementById('booking-topic');
    var textPreview = document.getElementById('booking-text');
    var copyBtn = document.getElementById('booking-copy');
    var mailBtn = document.getElementById('booking-mail');
    var closeBtn = document.getElementById('booking-close');
    var currentSlot = null;
    var slotMinutes = 60;
    var lastFocused = null;

    function pad2(n) { return (n < 10 ? '0' : '') + n; }
    function dateObj(dateStr) { return new Date(dateStr + 'T00:00:00+08:00'); }
    function weekdayOf(dateStr) { return WEEKDAYS[dateObj(dateStr).getDay()]; }
    function shortDate(dateStr) {
        var d = dateObj(dateStr);
        return pad2(d.getMonth() + 1) + '/' + pad2(d.getDate());
    }
    function endOf(start) {
        var parts = start.split(':');
        var total = parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10) + slotMinutes;
        return pad2(Math.floor(total / 60)) + ':' + pad2(total % 60);
    }
    function isPastSlot(dateStr, start) {
        var begin = new Date(dateStr + 'T' + start + ':00+08:00');
        var end = new Date(begin.getTime() + slotMinutes * 60000);
        return end.getTime() <= Date.now();
    }
    function safeDate(d) { return typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : null; }
    function safeStart(s) { return typeof s === 'string' && /^\d{2}:\d{2}$/.test(s) ? s : null; }

    function fetchAvailability() {
        if (!availGrid || !window.fetch) return;
        function load(url, isRetry) {
            fetch(url, { cache: 'no-store' })
                .then(function (r) {
                    if (!r.ok) throw new Error('HTTP ' + r.status);
                    return r.json();
                })
                .then(renderAvailability)
                .catch(function () {
                    if (!isRetry) { load('data/availability.json?v=' + Date.now(), true); return; }
                    availGrid.innerHTML = '<p class="avail-loading">预约日历暂时无法载入，请直接邮件 <a href="mailto:SunTong@outlook.com">SunTong@outlook.com</a> 预约。</p>';
                    if (updatedEl) updatedEl.textContent = '';
                });
        }
        load('data/availability.json', false);
    }

    function renderAvailability(data) {
        if (!availGrid) return;
        var win = data.window || { start_hour: 9, end_hour: 21, slot_minutes: 60 };
        slotMinutes = win.slot_minutes || 60;
        var days = (data.days || []).filter(function (d) { return safeDate(d.date); });
        if (!days.length) return;

        var html = '<div class="avail-cell avail-corner">时段</div>';
        days.forEach(function (d) {
            html += '<div class="avail-cell avail-day"><span>' + weekdayOf(d.date) + '</span><em>' + shortDate(d.date) + '</em></div>';
        });
        var slotCount = days[0].slots.length;
        for (var i = 0; i < slotCount; i++) {
            var hour = win.start_hour + i * (slotMinutes / 60);
            html += '<div class="avail-cell avail-time">' + pad2(hour) + ':00</div>';
            days.forEach(function (d) {
                var s = d.slots[i];
                if (!s || !safeStart(s.start)) { html += '<div class="avail-cell slot past">—</div>'; return; }
                if (isPastSlot(d.date, s.start)) {
                    html += '<div class="avail-cell slot past">—</div>';
                } else if (s.status === 'free') {
                    html += '<button type="button" class="avail-cell slot free" data-date="' + d.date + '" data-start="' + s.start + '">可预约</button>';
                } else {
                    html += '<div class="avail-cell slot busy">不可用</div>';
                }
            });
        }
        availGrid.innerHTML = html;
        availGrid.style.gridTemplateColumns = '56px repeat(' + days.length + ', minmax(84px, 1fr))';

        availGrid.addEventListener('click', function (e) {
            var btn = e.target.closest ? e.target.closest('button.slot.free') : null;
            if (btn) openBooking(btn.getAttribute('data-date'), btn.getAttribute('data-start'));
        });

        if (updatedEl) {
            var gen = data.generated_at ? new Date(data.generated_at) : null;
            updatedEl.textContent = gen
                ? '数据更新时间：' + gen.toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false }) + '（北京时间）'
                : '';
        }
    }

    function buildBookingText() {
        if (!currentSlot) return '';
        var name = nameInput ? nameInput.value.trim() : '';
        var contact = contactInput ? contactInput.value.trim() : '';
        var topic = topicInput ? topicInput.value.trim() : '';
        return '预约：孙桐\n'
            + '时间：' + currentSlot.date + '（' + weekdayOf(currentSlot.date) + '）' + currentSlot.start + '–' + endOf(currentSlot.start) + '（北京时间）\n'
            + '称呼：' + (name || '（未填）') + '\n'
            + '联系方式：' + (contact || '（未填）') + '\n'
            + '事由：' + (topic || '（未填）');
    }

    function refreshPreview() {
        if (!currentSlot) return;
        var text = buildBookingText();
        if (textPreview) textPreview.textContent = text;
        if (mailBtn) {
            var subject = '预约：' + currentSlot.date + ' ' + currentSlot.start + '–' + endOf(currentSlot.start);
            mailBtn.setAttribute('href', 'mailto:SunTong@outlook.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text));
        }
    }

    function openBooking(date, start) {
        if (!modal) return;
        currentSlot = { date: date, start: start };
        if (modalTitleSlot) {
            modalTitleSlot.textContent = date + '（' + weekdayOf(date) + '）' + start + '–' + endOf(start) + ' · 北京时间';
        }
        refreshPreview();
        modal.classList.add('open');
        lastFocused = document.activeElement;
        if (nameInput) nameInput.focus();
    }

    function closeBooking() {
        if (!modal) return;
        modal.classList.remove('open');
        if (lastFocused && lastFocused.focus) lastFocused.focus();
    }

    if (modal) {
        if (closeBtn) closeBtn.addEventListener('click', closeBooking);
        modal.addEventListener('click', function (e) { if (e.target === modal) closeBooking(); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal.classList.contains('open')) closeBooking(); });
        [nameInput, contactInput, topicInput].forEach(function (input) {
            if (input) input.addEventListener('input', refreshPreview);
        });
        if (copyBtn) {
            copyBtn.addEventListener('click', function () {
                var text = buildBookingText();
                function done(ok) {
                    copyBtn.innerHTML = ok ? '<i class="fas fa-check"></i> 已复制' : '<i class="fas fa-times"></i> 请手动复制';
                    setTimeout(function () { copyBtn.innerHTML = '<i class="fas fa-copy"></i> 复制预约信息'; }, 1800);
                }
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
                } else {
                    var ta = document.createElement('textarea');
                    ta.value = text;
                    document.body.appendChild(ta);
                    ta.select();
                    var ok = false;
                    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
                    document.body.removeChild(ta);
                    done(ok);
                }
            });
        }
    }

    fetchAvailability();
});
