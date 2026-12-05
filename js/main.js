'use strict';

document.addEventListener('DOMContentLoaded', function () {
    var htmlEl = document.documentElement;

    // 当前年份
    var yearEl = document.getElementById('current-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // 主题切换
    var themeToggle = document.getElementById('theme-toggle');
    var savedTheme = null;
    try { savedTheme = localStorage.getItem('theme'); } catch (e) { /* ignore */ }
    if (savedTheme === 'dark') {
        htmlEl.setAttribute('data-theme', 'dark');
        if (themeToggle) themeToggle.checked = true;
    }
    if (themeToggle) {
        themeToggle.addEventListener('change', function () {
            var theme = this.checked ? 'dark' : 'light';
            htmlEl.setAttribute('data-theme', theme);
            try { localStorage.setItem('theme', theme); } catch (e) { /* ignore */ }
        });
    }

    // 平滑滚动（导航、页脚、页内锚点）
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener('click', function (e) {
            var targetId = this.getAttribute('href');
            if (!targetId || targetId === '#') return;
            var targetEl = document.querySelector(targetId);
            if (!targetEl) return;
            e.preventDefault();
            var navH = document.querySelector('nav');
            var offset = (navH ? navH.offsetHeight : 60) + 10;
            window.scrollTo({ top: targetEl.offsetTop - offset, behavior: 'smooth' });
            try { history.replaceState(null, null, targetId); } catch (err) { /* file:// 等场景忽略 */ }
        });
    });

    // 导航阴影 + 返回顶部 + 当前区块高亮
    var nav = document.querySelector('nav');
    var backTop = document.getElementById('back-to-top');
    var sections = document.querySelectorAll('section[id]');
    var navLinks = document.querySelectorAll('nav a[href^="#"]');

    function onScroll() {
        if (nav) nav.classList.toggle('scrolled', window.scrollY > 100);
        if (backTop) backTop.classList.toggle('show', window.scrollY > 300);
        var pos = window.scrollY + 130;
        var current = '';
        sections.forEach(function (s) {
            if (pos >= s.offsetTop && pos < s.offsetTop + s.offsetHeight) current = s.id;
        });
        navLinks.forEach(function (link) {
            link.classList.toggle('active', link.getAttribute('href') === '#' + current);
        });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (backTop) {
        backTop.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // 打字机标题
    var typingEl = document.getElementById('typing-text');
    if (typingEl) {
        var fullText = typingEl.textContent;
        typingEl.textContent = '';
        var ti = 0;
        (function type() {
            if (ti < fullText.length) {
                typingEl.textContent += fullText.charAt(ti++);
                setTimeout(type, 160);
            }
        })();
    }

    // 滚动入场动画
    var animatedSelectors = '.core-value-item, .honor-item, .edu-card, .dual-item, .project-card, .research-card, .stat-cell, .content-card, .stack-group';
    var animatedEls = Array.prototype.slice.call(document.querySelectorAll(animatedSelectors));
    if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('fade-in');
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });
        animatedEls.forEach(function (el) { io.observe(el); });
    } else {
        animatedEls.forEach(function (el) { el.classList.add('fade-in'); });
    }

    // 外链安全属性
    document.querySelectorAll('a[target="_blank"]').forEach(function (link) {
        link.setAttribute('rel', 'noopener noreferrer');
    });

    // 微信二维码悬停显示
    document.querySelectorAll('.contact-item').forEach(function (item) {
        var qr = item.querySelector('.wechat-qr');
        if (!qr) return;
        item.addEventListener('mouseenter', function () { qr.style.display = 'block'; });
        item.addEventListener('mouseleave', function () { qr.style.display = 'none'; });
    });

    // ============ 预约 ============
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

    function safeDate(d) { return typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : null; }
    function safeStart(s) { return typeof s === 'string' && /^\d{2}:\d{2}$/.test(s) ? s : null; }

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
