// ==========================================
// 0. ГЛОБАЛЬНАЯ ФУНКЦИЯ ОТКРЫТИЯ ФОРМЫ
// ==========================================
function openContactForm() {
    const modal = document.getElementById('contactModal');
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
        document.body.classList.add('modal-open');
    }
}

// ==========================================
// 0.1. ЗАПРЕТ ВОССТАНОВЛЕНИЯ ПОЗИЦИИ СКРОЛЛА
// ==========================================
history.scrollRestoration = 'manual';

// ==========================================
// 0.5. НАЗВАНИЕ ПРОЕКТА В ПОТОКЕ (МОБИЛКА)
// ==========================================
(function() {
    if (window.innerWidth > 768) return;
    
    const titleInHeader = document.querySelector('.main-header .page-title');
    const heroText = document.querySelector('.project-hero-text');
    
    if (!titleInHeader || !heroText) return;
    
    const titleClone = titleInHeader.cloneNode(true);
    titleClone.style.display = 'block';
    titleClone.style.marginBottom = '16px';
    titleClone.style.fontSize = 'clamp(1.8rem, 6vw, 2.5rem)';
    titleClone.style.fontWeight = '600';
    titleClone.style.color = '#fff';
    titleClone.style.whiteSpace = 'normal';
    titleClone.style.lineHeight = '1.1';
    titleClone.style.letterSpacing = '-0.02em';
    
    heroText.insertBefore(titleClone, heroText.firstChild);
})();

// ==========================================
// ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ
// ==========================================
const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;

// ==========================================
// 1. ФОНОВЫЙ ОРБ
// ==========================================
if (!isTouchDevice) {
    const orb = document.querySelector('.background-orb');
    if (orb) {
        document.addEventListener('mousemove', (e) => {
            const moveX = -((e.clientX / window.innerWidth) - 0.5) * 80;
            const moveY = -((e.clientY / window.innerHeight) - 0.5) * 80;
            orb.style.transform = `translate(${moveX}px, ${moveY}px)`;
        });
    }
}

// ==========================================
// 2. ПЕРЕКЛЮЧАТЕЛЬ ЯЗЫКА
// ==========================================
(function() {
    const langSwitcher = document.getElementById('langSwitcher');
    if (!langSwitcher) return;
    let currentLang = localStorage.getItem('siteLang') || 'en';

    function applyLanguage(lang) {
        document.querySelectorAll('[data-en][data-ru]').forEach(el => {
            if (el.classList.contains('greeting-text')) {
                el.textContent = el.getAttribute(`data-${lang}`);
            } else {
                const newText = el.getAttribute(`data-${lang}`);
                if (newText) el.innerHTML = newText;
            }
        });
        
        document.querySelectorAll('[data-en-placeholder][data-ru-placeholder]').forEach(el => {
            el.placeholder = el.getAttribute(`data-${lang}-placeholder`);
        });
        
        langSwitcher.textContent = lang === 'en' ? 'RU' : 'EN';
        localStorage.setItem('siteLang', lang);
        currentLang = lang;
        document.documentElement.lang = lang;
        document.body.style.visibility = 'visible';
    }
    
    applyLanguage(currentLang);
    langSwitcher.addEventListener('click', () => applyLanguage(currentLang === 'en' ? 'ru' : 'en'));
})();

// ==========================================
// 3. УНИВЕРСАЛЬНАЯ ОВАЛЬНАЯ КАРУСЕЛЬ
// ==========================================
function getResponsiveRadii(scale = 1) {
    const w = window.innerWidth;
    let radiusX, radiusY;
    if (w <= 480)       { radiusX = w * 0.42; radiusY = 70; }
    else if (w <= 768)  { radiusX = w * 0.40; radiusY = 70; }
    else if (w <= 1024) { radiusX = w * 0.34; radiusY = 130; }
    else                { radiusX = 400;      radiusY = 160; }
    return { radiusX: radiusX * scale, radiusY: radiusY * scale };
}

function initOvalCarousel(carouselId, options = {}) {
    const carousel = document.getElementById(carouselId);
    if (!carousel) return null;
    const items = carousel.querySelectorAll(options.itemSelector || '.carousel-item');
    if (!items.length) return null;

    const cfg = { scale: 1, normalSpeed: 0.002, hoverSpeed: 0.15, scrollSensitivity: 0.003, touchSensitivity: 0.006, tiltAngle: -15, minScale: 0.65, scaleRange: 0.35, fade: false, offsetX: 0, offsetY: 0, ...options };
    let radii = getResponsiveRadii(cfg.scale);
    const angleStep = (Math.PI * 2) / items.length;
    const tiltRad = cfg.tiltAngle * Math.PI / 180;
    const cosTilt = Math.cos(tiltRad), sinTilt = Math.sin(tiltRad);
    let baseAngle = 0, targetAngle = 0, speedMultiplier = 1;

    function layout() {
        items.forEach((item, i) => {
            const angle = baseAngle + i * angleStep;
            const x0 = Math.cos(angle) * radii.radiusX;
            const y0 = Math.sin(angle) * radii.radiusY;
            const x = x0 * cosTilt - y0 * sinTilt;
            const y = x0 * sinTilt + y0 * cosTilt;
            const finalX = x + cfg.offsetX;
            const finalY = y + cfg.offsetY;
            const depth = ((finalY - cfg.offsetY) / radii.radiusY + 1) / 2;
            const d = Math.max(0.1, Math.min(0.95, depth));
            const scale = cfg.minScale + cfg.scaleRange * d;
            item._x = finalX; item._y = finalY;
            item.style.transform = `translate(${finalX - item.offsetWidth / 2}px, ${finalY - item.offsetHeight / 2}px) scale(${scale})`;
            if (cfg.fade) item.style.opacity = 0.5 + 0.5 * d;
            item.style.zIndex = Math.round(d * 20);
        });
        if (cfg.onLayout) cfg.onLayout(items);
    }

    (function animate() {
        baseAngle += (targetAngle - baseAngle) * 0.08 + cfg.normalSpeed * speedMultiplier;
        targetAngle = baseAngle;
        layout();
        requestAnimationFrame(animate);
    })();

    window.addEventListener('wheel', (e) => { targetAngle += e.deltaY * cfg.scrollSensitivity; }, { passive: true });
    let lastX = null;
    carousel.addEventListener('touchstart', (e) => { lastX = e.touches[0].clientX; }, { passive: true });
    carousel.addEventListener('touchmove', (e) => {
        if (lastX === null) return;
        targetAngle -= (e.touches[0].clientX - lastX) * cfg.touchSensitivity;
        lastX = e.touches[0].clientX;
    }, { passive: true });
    carousel.addEventListener('touchend', () => { lastX = null; }, { passive: true });
    carousel.addEventListener('mouseenter', () => { speedMultiplier = cfg.hoverSpeed; });
    carousel.addEventListener('mouseleave', () => { speedMultiplier = 1; });
    window.addEventListener('resize', () => { radii = getResponsiveRadii(cfg.scale); });
    carousel.classList.add('visible');
    return { carousel, items };
}

initOvalCarousel('ovalCarousel', { touchSensitivity: 0.012 });

// ==========================================
// 4. КАСТОМНЫЙ КУРСОР
// ==========================================
if (window.matchMedia('(pointer: fine)').matches) {
    const customCursor = document.getElementById('customCursor');
    if (customCursor) {
        document.body.classList.add('has-cursor');
        let cursorX = 0, cursorY = 0, targetX = 0, targetY = 0, isMouseMoved = false;
        document.addEventListener('mousemove', (e) => {
            targetX = e.clientX; targetY = e.clientY;
            if (!isMouseMoved) { customCursor.classList.add('active'); isMouseMoved = true; }
        });
        function animateCursor() {
            cursorX += (targetX - cursorX) * 0.25;
            cursorY += (targetY - cursorY) * 0.25;
            customCursor.style.left = cursorX + 'px';
            customCursor.style.top = cursorY + 'px';
            requestAnimationFrame(animateCursor);
        }
        animateCursor();
        document.querySelectorAll('a, button, .work-card, .shelf-card, .info-card, .archive-card, .lang-switcher, .carousel-item, .work-stack-card, .contact-modal-close, .category-btn, .form-submit-btn, .form-cancel-btn, input, textarea, select').forEach(el => {
            el.addEventListener('mouseenter', () => customCursor.classList.add('hover'));
            el.addEventListener('mouseleave', () => customCursor.classList.remove('hover'));
        });
    }
}

// ==========================================
// 5. АНИМАЦИЯ СИНЕГО ФОНА (INFO)
// ==========================================

// ==========================================
// 6. КАРУСЕЛЬ INFO + ПЕРЕКЛЮЧЕНИЕ HTML-ФОТО
// ==========================================
(function() {
    if (window.innerWidth <= 768) return;
    
    const servicesPanel = document.getElementById('servicesPanel');
    const servicesPanelList = document.getElementById('servicesPanelList');
    if (!servicesPanel || !servicesPanelList) return;

    const categoriesData = [
        { en: 'Identity & Branding', ru: 'Айдентика и брендинг', services: [{en:'Logo design',ru:'Дизайн логотипа'},{en:'Corporate identity',ru:'Фирменный стиль'},{en:'Brand books',ru:'Брендбуки'},{en:'Guidelines',ru:'Гайдлайны'}] },
        { en: 'Merch & Packaging', ru: 'Мерч и упаковка', services: [{en:'Firm merch',ru:'Фирменный мерч'},{en:'Packaging',ru:'Упаковка'},{en:'Covers',ru:'Обложки'},{en:'Mockups',ru:'Мокапы'}] },
        { en: 'Illustration', ru: 'Иллюстрация', services: [{en:'Sketches',ru:'Скетчи'},{en:'Covers',ru:'Обложки'},{en:'Characters',ru:'Персонажи'},{en:'Graphic elements',ru:'Граф. элементы'}] },
        { en: 'Digital Design', ru: 'Цифровой дизайн', services: [{en:'UX/UI Design',ru:'UX/UI дизайн'},{en:'Mobile/Web',ru:'Моб/веб'},{en:'Concepts',ru:'Концепты'},{en:'Prototypes',ru:'Прототипы'},{en:'Banners',ru:'Баннеры'},{en:'Social Media',ru:'Соц сети'}] }
    ];

    let currentActiveIndex = -1, panelX = 0, panelY = 0, panelTargetX = 0, panelTargetY = 0;

    function updateServicesPanel(items) {
        let leftmost = -1, minX = 9999;
        items.forEach((item, i) => { if (item._x < minX) { minX = item._x; leftmost = i; } });

        if (minX < 150 && leftmost !== -1) {
            if (currentActiveIndex !== leftmost) {
                const lang = localStorage.getItem('siteLang') || 'en';
                servicesPanelList.innerHTML = '';
                categoriesData[leftmost].services.forEach((s, i) => {
                    const li = document.createElement('li');
                    li.textContent = s[lang];
                    servicesPanelList.appendChild(li);
                    setTimeout(() => li.classList.add('visible'), 50 + i * 100);
                });

                document.querySelectorAll('.bg-group').forEach(g => g.classList.remove('active'));
                const activeGroup = document.querySelector('.bg-group-' + leftmost);
                if (activeGroup) activeGroup.classList.add('active');

                currentActiveIndex = leftmost;
            }
            servicesPanel.classList.add('visible');

            panelTargetX = items[leftmost]._x + 130;
            panelTargetY = items[leftmost]._y + 230;
            panelX += (panelTargetX - panelX) * 0.15;
            panelY += (panelTargetY - panelY) * 0.15;
            servicesPanel.style.left = panelX + 'px';
            servicesPanel.style.top = panelY + 'px';
        } else {
            servicesPanel.classList.remove('visible');
            document.querySelectorAll('.bg-group').forEach(g => g.classList.remove('active'));
            currentActiveIndex = -1;
        }
    }

    initOvalCarousel('infoOvalCarousel', {
        itemSelector: '.info-category-item',
        scale: 1.2, fade: false, minScale: 0.6, scaleRange: 0.4,
        normalSpeed: 0.0015, scrollSensitivity: 0.015, touchSensitivity: 0.02,
        offsetX: 350,
        onLayout: updateServicesPanel
    });
})();

// ==========================================
// 7.5. АРХИВНЫЕ ЛЕНТЫ — JS АНИМАЦИЯ (ДЕСКТОП)
// ==========================================
(function() {
    if (window.innerWidth <= 768) return;
    
    const strips = document.querySelectorAll('.archive-strip');
    if (!strips.length) return;

    strips.forEach(strip => {
        const track = strip.querySelector('.archive-track');
        if (!track || !track.children.length) return;

        let position = 0;
        let velocity = 0;
        const FRICTION = 0.92;
        const isRight = strip.classList.contains('strip-right');
        const autoSpeed = isRight ? 0.15 : -0.15;
        let lastInteraction = Date.now();
        let isDragging = false;
        let dragStartX = 0;
        let dragStartPos = 0;
        let hasDragged = false;

        track.style.animation = 'none';
        strip.style.cursor = 'grab';
        strip.style.userSelect = 'none';

        function getHalfWidth() {
            return track.scrollWidth / 2;
        }

        function render() {
            const halfWidth = getHalfWidth();
            if (halfWidth <= 0) return;
            let offset = position % halfWidth;
            if (offset > 0) offset -= halfWidth;
            track.style.transform = `translateX(${offset}px)`;
        }

        function loop() {
            const now = Date.now();
            const timeSinceInteraction = now - lastInteraction;

            if (timeSinceInteraction > 2000 && !isDragging) {
                velocity += (autoSpeed - velocity) * 0.05;
            } else {
                velocity *= FRICTION;
            }

            position += velocity;
            render();
            requestAnimationFrame(loop);
        }
        loop();

        strip.addEventListener('mousedown', (e) => {
            isDragging = true;
            hasDragged = false;
            dragStartX = e.clientX;
            dragStartPos = position;
            velocity = 0;
            lastInteraction = Date.now();
            strip.style.cursor = 'grabbing';
            e.preventDefault();
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            const dx = e.clientX - dragStartX;
            if (Math.abs(dx) > 5) hasDragged = true;
            position = dragStartPos + dx;
            velocity = 0;
        });

        document.addEventListener('mouseup', () => {
            if (!isDragging) return;
            isDragging = false;
            strip.style.cursor = 'grab';
            lastInteraction = Date.now();
        });

        strip.addEventListener('click', (e) => {
            if (hasDragged) {
                e.preventDefault();
                e.stopPropagation();
            }
        }, true);

        strip.addEventListener('wheel', (e) => {
            const absX = Math.abs(e.deltaX);
            const absY = Math.abs(e.deltaY);
            if (absY > absX) return;
            e.preventDefault();
            e.stopPropagation();
            lastInteraction = Date.now();
            let delta = e.deltaX;
            delta = Math.max(-100, Math.min(100, delta));
            velocity -= delta * 0.5;
        }, { passive: false });
    });
})();

// ==========================================
// 8. ГОРИЗОНТАЛЬНАЯ СТОПКА РАБОТ (МЫШЬ + ТАЧ + DRAG)
// ==========================================
(function() {
    const stack = document.getElementById('worksStack');
    if (!stack) return;

    let current = 0, target = 0;
    const SMOOTH = 0.08;
    let activeIndex = -1;

    let isDragging = false;
    let dragStartX = 0;
    let dragStartTarget = 0;
    let hasDragged = false;

    function maxTranslate() {
        const card = stack.querySelector('.work-stack-card');
        if (!card) return 0;
        const w = card.offsetWidth;
        const first = parseFloat(getComputedStyle(card).marginLeft) || 0;
        return Math.min(0, -((first + stack.children.length * w + 80) - window.innerWidth));
    }

    function clamp(v) {
        return Math.max(maxTranslate(), Math.min(0, v));
    }

    function updateActiveCard() {
        const cards = stack.querySelectorAll('.work-stack-card');
        if (!cards.length) return;

        if (window.innerWidth > 768) {
            cards.forEach(c => c.classList.remove('active'));
            activeIndex = -1;
            return;
        }

        const screenCenter = window.innerWidth / 2;
        let closestIndex = 0;
        let minDist = Infinity;

        for (let i = 0; i < cards.length; i++) {
            const rect = cards[i].getBoundingClientRect();
            const cardCenter = rect.left + (rect.width / 2);
            const dist = Math.abs(cardCenter - screenCenter);
            if (dist < minDist) {
                minDist = dist;
                closestIndex = i;
            }
        }

        if (closestIndex !== activeIndex) {
            cards.forEach(c => c.classList.remove('active'));
            cards[closestIndex].classList.add('active');
            activeIndex = closestIndex;
        }
    }

    window.addEventListener('wheel', (e) => {
        let delta = e.deltaY;
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) delta = e.deltaX;
        if (e.deltaMode === 0 && Math.abs(delta) < 50) delta *= 2.5;
        target = clamp(target - delta * 1.2);
    }, { passive: true });

    stack.addEventListener('mousedown', (e) => {
        isDragging = true;
        hasDragged = false;
        dragStartX = e.clientX;
        dragStartTarget = target;
        stack.style.cursor = 'grabbing';
        e.preventDefault();
    });

    document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const dx = e.clientX - dragStartX;
        if (Math.abs(dx) > 5) hasDragged = true;
        target = clamp(dragStartTarget + dx);
    });

    document.addEventListener('mouseup', () => {
        if (!isDragging) return;
        isDragging = false;
        stack.style.cursor = 'grab';
    });

    stack.addEventListener('click', (e) => {
        if (hasDragged) {
            e.preventDefault();
            e.stopPropagation();
        }
    }, true);

    let lastX = null;
    stack.addEventListener('touchstart', (e) => { lastX = e.touches[0].clientX; }, { passive: true });
    stack.addEventListener('touchmove', (e) => {
        if (lastX === null) return;
        const dx = e.touches[0].clientX - lastX;
        target = clamp(target + dx * 1.2);
        lastX = e.touches[0].clientX;
    }, { passive: true });
    stack.addEventListener('touchend', () => { lastX = null; }, { passive: true });

    stack.style.cursor = 'grab';
    stack.style.userSelect = 'none';

    (function animate() {
        current += (target - current) * SMOOTH;
        stack.style.transform = `translateX(${current}px)`;
        updateActiveCard();
        requestAnimationFrame(animate);
    })();
})();

// ==========================================
// 9. МОБИЛЬНЫЕ БЕСКОНЕЧНЫЕ ЛЕНТЫ
// ==========================================
(function() {
    if (window.innerWidth > 768) return;
    const strips = document.querySelectorAll('.archive-strip');
    if (!strips.length) return;

    strips.forEach(strip => {
        const track = strip.querySelector('.archive-track');
        if (!track) return;

        const isRight = strip.classList.contains('strip-right');
        const autoSpeed = isRight ? 0.15 : -0.15;

        let position = 0;
        let velocity = autoSpeed;
        let isDragging = false;
        let lastX = 0;
        let dragStartPos = 0;
        let lastMoveTime = 0;
        let lastMoveX = 0;

        function getHalfWidth() {
            return track.scrollWidth / 2;
        }

        function render() {
            const hw = getHalfWidth();
            if (hw <= 0) return;
            let offset = position % hw;
            if (offset > 0) offset -= hw;
            track.style.transform = `translateX(${offset}px)`;
        }

        function loop() {
            if (!isDragging) {
                velocity += (autoSpeed - velocity) * 0.05;
            }
            position += velocity;
            render();
            requestAnimationFrame(loop);
        }

        function init() {
            const hw = getHalfWidth();
            if (hw > 0) {
                position = -(hw / 2);
                loop();
            } else {
                setTimeout(init, 100);
            }
        }

        strip.addEventListener('touchstart', (e) => {
            isDragging = true;
            lastX = e.touches[0].clientX;
            lastMoveX = lastX;
            lastMoveTime = Date.now();
            dragStartPos = position;
            velocity = 0;
        }, { passive: true });

        strip.addEventListener('touchmove', (e) => {
            if (!isDragging) return;
            e.preventDefault();
            const x = e.touches[0].clientX;
            position = dragStartPos + (x - lastX);
            lastMoveX = x;
            lastMoveTime = Date.now();
        }, { passive: false });

        strip.addEventListener('touchend', (e) => {
            if (!isDragging) return;
            isDragging = false;
            const touch = e.changedTouches[0];
            const dx = touch.clientX - lastMoveX;
            const dt = Date.now() - lastMoveTime;
            if (dt > 0 && dt < 100) {
                velocity = (dx / dt) * 16;
            }
        }, { passive: true });

        init();
    });
})();

// ==========================================
// 10. МОБИЛЬНЫЙ ТАП НА КАРТОЧКАХ АРХИВА
// ==========================================
(function() {
    if (window.innerWidth > 768) return;
    const strips = document.querySelectorAll('.archive-strip');
    if (!strips.length) return;

    let lastTappedCard = null;

    strips.forEach(strip => {
        strip.addEventListener('click', (e) => {
            const card = e.target.closest('.archive-card');
            if (!card) return;

            if (card.tagName === 'A' && card.href) {
                if (lastTappedCard !== card) {
                    e.preventDefault();
                    document.querySelectorAll('.archive-card').forEach(c => c.classList.remove('active'));
                    card.classList.add('active');
                    lastTappedCard = card;
                }
            } else {
                document.querySelectorAll('.archive-card').forEach(c => c.classList.remove('active'));
                card.classList.add('active');
                lastTappedCard = null;
            }
        });
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.archive-card')) {
            document.querySelectorAll('.archive-card').forEach(c => c.classList.remove('active'));
            lastTappedCard = null;
        }
    });
})();

// ==========================================
// 12. БЕСШОВНЫЕ ЛЕНТЫ АРХИВА (АВТО-ДУБЛЬ)
// ==========================================
(function() {
    const tracks = document.querySelectorAll('.archive-track');
    if (!tracks.length) return;
    tracks.forEach(track => { track.innerHTML += track.innerHTML; });
})();

// ==========================================
// 14. КАТЕГОРИИ — КАРТОЧКИ (TAP НА МОБИЛКЕ)
// ==========================================
(function() {
    const cards = document.querySelectorAll('.category-card');
    if (!cards.length) return;
    if (window.innerWidth > 768) return;

    cards.forEach(card => {
        card.addEventListener('click', () => {
            const isActive = card.classList.contains('active');
            cards.forEach(c => c.classList.remove('active'));
            if (!isActive) card.classList.add('active');
        });
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.category-card')) {
            cards.forEach(c => c.classList.remove('active'));
        }
    });
})();

// ==========================================
// 16. МОДАЛЬНОЕ ОКНО ФОРМЫ КОНТАКТА
// ==========================================
(function() {
    const modal = document.getElementById('contactModal');
    if (!modal) return;
    
    const closeBtn = document.getElementById('contactModalClose');
    const form = document.getElementById('contactForm');
    const overlay = modal.querySelector('.contact-modal-overlay');
    const categoryInput = document.getElementById('formCategory');
    const categoryBtns = modal.querySelectorAll('.category-btn');
    const cancelBtn = document.getElementById('formCancelBtn');
    
    const formTexts = {
        en: {
            sending: 'Sending...',
            success: 'Thank you! Your request has been sent.',
            noCategory: 'Please select a task category',
            error: 'Error: ',
            retry: 'please try again',
            networkError: 'Network error. Please try again.',
            subject: 'New request from website'
        },
        ru: {
            sending: 'Отправка...',
            success: 'Спасибо! Заявка отправлена.',
            noCategory: 'Пожалуйста, выберите категорию задачи',
            error: 'Ошибка: ',
            retry: 'попробуйте ещё раз',
            networkError: 'Ошибка сети. Попробуйте ещё раз.',
            subject: 'Новая заявка с сайта'
        }
    };
    
    function getLang() {
        return localStorage.getItem('siteLang') || 'en';
    }
    
    function closeModal() {
        modal.classList.remove('active');
        document.body.style.overflow = '';
        document.body.classList.remove('modal-open');
    }
    
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (overlay) overlay.addEventListener('click', closeModal);
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
    });
    
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            categoryBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            categoryInput.value = btn.dataset.value;
        });
    });
    
    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
            form.reset();
            categoryBtns.forEach(b => b.classList.remove('active'));
            closeModal();
        });
    }
    
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const lang = getLang();
            const t = formTexts[lang];
            
            const name = document.getElementById('formName').value;
            const category = categoryInput.value;
            const description = document.getElementById('formDescription').value;
            const contact = document.getElementById('formContact').value;
            
            if (!category) {
                alert(t.noCategory);
                return;
            }
            
            const submitBtn = form.querySelector('.form-submit-btn');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = t.sending;
            submitBtn.disabled = true;
            
            fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    access_key: '8af8fbdc-87ae-4d4d-9940-c19a91a8abde',
                    name: name,
                    category: category,
                    contact: contact,
                    message: description,
                    subject: `${t.subject}: ${category}`,
                    from_name: 'Yana Website'
                })
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    closeModal();
                    form.reset();
                    categoryBtns.forEach(b => b.classList.remove('active'));
                    alert(t.success);
                } else {
                    alert(t.error + (data.message || t.retry));
                }
            })
            .catch(error => {
                console.error('Web3Forms error:', error);
                alert(t.networkError);
            })
            .finally(() => {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            });
        });
    }
})();

/* ========================================
   WORKS MOBILE: чисто до первого свайпа
   ======================================== */
(function(){
    if (window.innerWidth > 768) return;
    if (!document.body.classList.contains('works-page')) return;
    
    const cards = document.querySelectorAll('.work-stack-card');
    cards.forEach(c => c.classList.remove('active'));
    
    let engaged = false;
    const stack = document.querySelector('.works-stack-container');
    if (!stack) return;
    
    function onFirstInteraction(){
        if (engaged) return;
        engaged = true;
    }
    
    stack.addEventListener('touchstart', onFirstInteraction, {once: true, passive: true});
    stack.addEventListener('pointerdown', onFirstInteraction, {once: true});
})();
/* Drag-класс для лёгкого свайпа работ на мобилке */
(function(){
    const stack = document.querySelector('.works-stack-container');
    if (!stack) return;
    stack.addEventListener('touchstart', () => stack.classList.add('is-dragging'), {passive:true});
    stack.addEventListener('touchend',   () => stack.classList.remove('is-dragging'));
    stack.addEventListener('touchcancel',() => stack.classList.remove('is-dragging'));
})();