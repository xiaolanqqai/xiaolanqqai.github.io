/**
 * Engine Logo Component - 首页搜索指向图示（Bootstrap 6 Carousel）。
 *
 * 交互：长按图示 → 两侧淡入半透明的相邻引擎图示；点击两侧图示或左右拖拽切换搜索指向，
 * 点击中间图示 / 页面其他位置 / Esc 收起。切换结果写回 window.oMoreB 与 localStorage.oMoreB，
 * 与 index/More.html 的引擎顺序、js/search_ajx.js 的 SEARCH_ENGINES（0-12）保持一致。
 */
(function() {
    'use strict';

    // 与 index/More.html 的 engineNames / engines 下标一一对应；9-12 无单独配图，沿用原站兜底图
    const ENGINE_LOGOS = [
        'https://pic.imgdb.cn/item/659e4f5a871b83018ae315f6.jpg', // 0 192.168.1.x
        'https://pic.imgdb.cn/item/659e4f5a871b83018ae315f6.jpg', // 1 192.168.2.x
        'https://pic.imgdb.cn/item/659e4f5a871b83018ae315f6.jpg', // 2 192.168.x.x
        'https://pic.imgdb.cn/item/659e4f5a871b83018ae316a3.gif', // 3 Baidu
        'https://pic.imgdb.cn/item/659e4f5a871b83018ae31849.webp', // 4 Bing
        'https://pic.imgdb.cn/item/659e4f59871b83018ae31580.gif', // 5 Google.hk
        'https://pic.imgdb.cn/item/659e501d871b83018ae61acb.webp', // 6 Yandex
        'https://pic.imgdb.cn/item/659e4f5a871b83018ae317c6.gif', // 7 BiliBili
        'https://pic.imgdb.cn/item/659e501d871b83018ae61a59.png', // 8 快递100
        'https://pic.imgdb.cn/item/659e4f5a871b83018ae316a3.gif', // 9 Alleba
        'https://pic.imgdb.cn/item/659e4f5a871b83018ae316a3.gif', // 10 Daum
        'https://pic.imgdb.cn/item/659e4f5a871b83018ae316a3.gif', // 11 goo
        'https://pic.imgdb.cn/item/659e4f5a871b83018ae316a3.gif'  // 12 DuckDuckGo
    ];
    const ENGINE_NAMES = ['1.', '2.', '192168', 'Baidu', 'Bing', 'Google.hk', 'Yandex', 'BiliBili', '快递100', 'Alleba', 'Daum', 'goo', 'DuckDuckGo'];
    const ENGINE_COUNT = ENGINE_LOGOS.length;
    const DEFAULT_ENGINE = 3;
    const LONG_PRESS_MS = 450;
    const MOVE_TOLERANCE = 8;
    const SWIPE_THRESHOLD = 40;

    const root = document.getElementById('engineLogo');
    const inner = root ? root.querySelector('.carousel-inner') : null;
    if (!root || !inner) return;

    const esc = (value) => (window.escapeHtml ? window.escapeHtml(value) : String(value));
    const wrapIndex = (i) => ((i % ENGINE_COUNT) + ENGINE_COUNT) % ENGINE_COUNT;
    const clampEngine = (value) => {
        const n = parseInt(value, 10);
        return Number.isNaN(n) ? DEFAULT_ENGINE : Math.min(ENGINE_COUNT - 1, Math.max(0, n));
    };
    const readEngine = () => {
        const raw = window.oMoreB != null ? window.oMoreB : localStorage.getItem('oMoreB');
        return raw == null ? DEFAULT_ENGINE : clampEngine(raw);
    };

    let engine = readEngine();

    // 渲染 13 张图示；除当前引擎外先不写 src，避免首屏一次性加载全部远程图片
    inner.innerHTML = ENGINE_LOGOS.map((src, i) =>
        `<div class="carousel-item${i === engine ? ' active' : ''}" role="group" aria-roledescription="slide" aria-label="${esc(ENGINE_NAMES[i])}">` +
        `<img class="p-1 engine-logo-img" width="250" data-src="${esc(src)}"${i === engine ? ` src="${esc(src)}"` : ''}` +
        ` alt="搜索指向：${esc(ENGINE_NAMES[i])}" draggable="false">` +
        `</div>`
    ).join('');

    // 两侧切换图：复用 Bootstrap Carousel 的 data API（data-bs-slide="prev|next" + data-bs-target）
    root.insertAdjacentHTML('beforeend',
        `<button type="button" class="engine-logo-peek engine-logo-peek-prev" data-bs-target="#engineLogo" data-bs-slide="prev" aria-label="上一个搜索指向">` +
        `<img alt="" draggable="false"></button>` +
        `<button type="button" class="engine-logo-peek engine-logo-peek-next" data-bs-target="#engineLogo" data-bs-slide="next" aria-label="下一个搜索指向">` +
        `<img alt="" draggable="false"></button>`
    );

    const items = Array.from(inner.querySelectorAll('.carousel-item'));
    const prevButton = root.querySelector('.engine-logo-peek-prev');
    const nextButton = root.querySelector('.engine-logo-peek-next');

    function loadItem(index) {
        const img = items[wrapIndex(index)].querySelector('img');
        if (img && !img.getAttribute('src')) img.src = img.dataset.src;
        return img;
    }

    items.forEach((item) => {
        const img = item.querySelector('img');
        img.addEventListener('load', () => {
            if (item.classList.contains('active')) syncHeight();
        });
    });

    function updatePeek() {
        const prev = wrapIndex(engine - 1);
        const next = wrapIndex(engine + 1);
        prevButton.querySelector('img').src = loadItem(prev).src;
        nextButton.querySelector('img').src = loadItem(next).src;
        prevButton.setAttribute('aria-label', '切换到 ' + ENGINE_NAMES[prev]);
        nextButton.setAttribute('aria-label', '切换到 ' + ENGINE_NAMES[next]);
    }

    function loadWindow() {
        loadItem(engine - 1);
        loadItem(engine);
        loadItem(engine + 1);
    }

    // 让 .carousel-inner 高度贴合当前图示（各引擎配图比例不同），保持与改造前一致的占位
    function syncHeight() {
        const img = items[engine].querySelector('img');
        if (!img || !img.complete || !img.naturalWidth || !root.offsetWidth) return;
        const zoom = root.getBoundingClientRect().width / root.offsetWidth || 1;
        const height = img.getBoundingClientRect().height / zoom;
        if (height > 0) inner.style.height = height + 'px';
    }

    // 直接定位到当前引擎（跳过 v6 .carousel-inner 的 scroll-behavior: smooth）
    function jumpToEngine(index) {
        inner.style.scrollBehavior = 'auto';
        inner.scrollLeft = items[wrapIndex(index)].offsetLeft;
        inner.style.scrollBehavior = '';
    }

    function applyEngine(index) {
        engine = clampEngine(index);
        window.oMoreB = engine;
        try { localStorage.setItem('oMoreB', String(engine)); } catch (_) { /* 隐私模式忽略 */ }
        loadWindow();
        updatePeek();
        syncHeight();
    }

    loadWindow();
    updatePeek();

    let carousel = null;

    function handleSlid(event) {
        const index = clampEngine(event.to);
        if (index === engine) return;
        applyEngine(index);
    }

    function init() {
        if (!window.bootstrap || !window.bootstrap.Carousel) return;
        jumpToEngine(engine);
        carousel = new window.bootstrap.Carousel(root, { ends: 'loop' });
        root.addEventListener('slid.bs.carousel', handleSlid);
        jumpToEngine(engine);
        syncHeight();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // --- 长按展开 / 拖拽与点击切换 ---
    let isOpen = false;
    let gesture = null;
    let pressTimer = null;
    let clickGuardTimer = null;
    let suppressClick = false;

    function suppressNextClick() {
        suppressClick = true;
        clearTimeout(clickGuardTimer);
        clickGuardTimer = setTimeout(() => { suppressClick = false; }, 700);
    }

    function openSwitcher() {
        if (isOpen) return;
        isOpen = true;
        root.classList.add('is-switching');
        updatePeek();
    }

    function closeSwitcher() {
        if (!isOpen) return;
        isOpen = false;
        root.classList.remove('is-switching');
    }

    function step(direction) {
        if (!carousel) return;
        suppressNextClick();
        if (direction > 0) carousel.next(); else carousel.prev();
    }

    root.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        if (e.target.closest('[data-bs-slide]')) return; // 两侧切换图交给 Bootstrap data API
        gesture = { id: e.pointerId, x: e.clientX, y: e.clientY, stepped: false };
        if (e.pointerType === 'mouse') {
            try { root.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
        }
        if (!isOpen) {
            clearTimeout(pressTimer);
            pressTimer = setTimeout(() => {
                pressTimer = null;
                if (!gesture) return;
                suppressNextClick();
                openSwitcher();
            }, LONG_PRESS_MS);
        }
    });

    root.addEventListener('pointermove', (e) => {
        if (!gesture || e.pointerId !== gesture.id) return;
        const dx = e.clientX - gesture.x;
        const dy = e.clientY - gesture.y;
        if (!isOpen) {
            if (Math.abs(dx) > MOVE_TOLERANCE || Math.abs(dy) > MOVE_TOLERANCE) {
                clearTimeout(pressTimer);
                pressTimer = null;
                gesture = null;
            }
            return;
        }
        if (!gesture.stepped && Math.abs(dx) >= SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy)) {
            gesture.stepped = true;
            step(dx < 0 ? 1 : -1);
        }
    });

    const endGesture = (e) => {
        if (e && gesture && e.pointerId !== undefined && e.pointerId !== gesture.id) return;
        clearTimeout(pressTimer);
        pressTimer = null;
        gesture = null;
    };
    root.addEventListener('pointerup', endGesture);
    root.addEventListener('pointercancel', endGesture);

    root.addEventListener('click', (e) => {
        if (suppressClick) {
            suppressClick = false;
            clearTimeout(clickGuardTimer);
            e.preventDefault();
            e.stopPropagation();
            return;
        }
        if (!isOpen) return;
        if (e.target.closest('[data-bs-slide]')) return; // 点击切换图后保持展开
        closeSwitcher();
    });

    root.addEventListener('contextmenu', (e) => e.preventDefault());
    root.addEventListener('dragstart', (e) => e.preventDefault());

    document.addEventListener('pointerdown', (e) => {
        if (isOpen && e.target instanceof Node && !root.contains(e.target)) closeSwitcher();
    }, true);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && isOpen) closeSwitcher();
    });
})();
