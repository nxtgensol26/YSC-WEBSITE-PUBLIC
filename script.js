
// --- Mobile menu ---
const menuBtn = document.getElementById('menuBtn');
const navLinks = document.getElementById('navLinks');

function setMenu(open) {
    menuBtn.classList.toggle('open', open);
    navLinks.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open);
}

menuBtn.addEventListener('click', () => setMenu(!navLinks.classList.contains('open')));
navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));

// --- Header shrinks after scrolling ---
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => nav.classList.toggle('scrolled', window.scrollY > 40));

// --- Split headline into letters so each one animates and reacts to hover ---
let charIndex = 0;
document.querySelectorAll('.hero-title .line').forEach(line => {
    const text = line.textContent;
    line.textContent = '';
    for (const letter of text) {
        const span = document.createElement('span');
        span.className = 'char';
        span.textContent = letter;
        span.style.setProperty('--i', charIndex++);
        line.appendChild(span);
    }
});

// --- Mouse parallax: everything with data-depth follows the pointer ---
const movers = document.querySelectorAll('[data-depth]');
let frame = null;

window.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || frame) return;
    frame = requestAnimationFrame(() => {
        const x = e.clientX / window.innerWidth - 0.5;
        const y = e.clientY / window.innerHeight - 0.5;
        movers.forEach(el => {
            el.style.setProperty('--px', (x * el.dataset.depth) + 'px');
            el.style.setProperty('--py', (y * el.dataset.depth) + 'px');
        });
        frame = null;
    });
});

// --- Story cards: tilt while sliding in, straighten as they reach the top ---
const storyCards = document.querySelectorAll('.story-card');
let storyFrame = null;

function updateStory() {
    const vh = window.innerHeight;
    storyCards.forEach(card => {
        const stickTop = Math.min(0, vh - card.offsetHeight);
        card.style.top = stickTop + 'px';

        const distance = card.getBoundingClientRect().top - stickTop;
        const p = Math.max(0, Math.min(1, distance / vh));
        card.style.setProperty('--p', p.toFixed(4));
        card.classList.toggle('in', p < 0.55);
    });
    storyFrame = null;
}

function requestStoryUpdate() {
    if (!storyFrame) storyFrame = requestAnimationFrame(updateStory);
}

window.addEventListener('scroll', requestStoryUpdate, { passive: true });
window.addEventListener('resize', requestStoryUpdate);
updateStory();

// --- Gallery: scrolling moves through the photos ---
const gallery = document.getElementById('gallery');
const thumbsRow = document.getElementById('thumbs');
const thumbs = [...thumbsRow.querySelectorAll('.thumb')];
const galleryBg = document.getElementById('galleryBg');
const galleryInfo = document.querySelector('.gallery-info');
const pad = n => String(n).padStart(2, '0');
let galleryIndex = -1;

// Each thumbnail also gets a big background layer
const bgLayers = thumbs.map((thumb, i) => {
    const url = `url("${encodeURI(thumb.dataset.img)}")`;
    thumb.style.backgroundImage = url;
    thumb.setAttribute('aria-label', thumb.dataset.title);
    thumb.addEventListener('click', () => {
        const scrollable = gallery.offsetHeight - window.innerHeight;
        window.scrollTo({ top: gallery.offsetTop + scrollable * (i + 0.5) / thumbs.length });
    });

    const layer = document.createElement('div');
    layer.style.backgroundImage = url;
    galleryBg.appendChild(layer);
    return layer;
});

// One extra screen of scrolling per photo
gallery.style.height = `calc(100vh + ${thumbs.length * 60}vh)`;
document.getElementById('galleryTotal').textContent = pad(thumbs.length);

function centreThumbs() {
    const active = thumbs[galleryIndex];
    if (!active) return;
    const offset = window.innerWidth / 2 - (active.offsetLeft + active.offsetWidth / 2);
    thumbsRow.style.transform = `translateX(${offset}px)`;
}

function showPhoto(i) {
    if (i === galleryIndex) return;
    galleryIndex = i;
    const data = thumbs[i].dataset;

    thumbs.forEach((thumb, n) => thumb.classList.toggle('active', n === i));
    bgLayers.forEach((layer, n) => layer.classList.toggle('active', n === i));

    document.getElementById('galleryTitle').textContent = data.title;
    document.getElementById('galleryBy').textContent = 'BY ' + data.by + '.';
    document.getElementById('galleryTags').innerHTML = data.tags.split('|').map(tag => `<span>${tag}</span>`).join('');
    document.getElementById('galleryNow').textContent = pad(i + 1);

    const fill = document.getElementById('galleryBarFill');
    fill.style.width = 100 / thumbs.length + '%';
    fill.style.marginLeft = i * 100 / thumbs.length + '%';

    // Restart the text animation
    galleryInfo.classList.remove('swap');
    void galleryInfo.offsetWidth;
    galleryInfo.classList.add('swap');

    centreThumbs();
}

function updateGallery() {
    const scrollable = gallery.offsetHeight - window.innerHeight;
    const progress = Math.max(0, Math.min(0.999, -gallery.getBoundingClientRect().top / scrollable));
    showPhoto(Math.floor(progress * thumbs.length));
}

window.addEventListener('scroll', updateGallery, { passive: true });
window.addEventListener('resize', () => { updateGallery(); centreThumbs(); });
updateGallery();

// --- Team: fade in on scroll, photos tilt towards the mouse ---
const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => entry.target.classList.toggle('in', entry.isIntersecting));
}, { threshold: 0.15 });
document.querySelectorAll('.team, .contact').forEach(section => revealObserver.observe(section));

document.querySelectorAll('.member').forEach(member => {
    const photo = member.querySelector('.member-photo');

    member.addEventListener('pointermove', e => {
        const box = photo.getBoundingClientRect();
        const x = (e.clientX - box.left) / box.width - 0.5;
        const y = (e.clientY - box.top) / box.height - 0.5;
        photo.style.setProperty('--ry', (x * 24) + 'deg');
        photo.style.setProperty('--rx', (-y * 24) + 'deg');
    });

    member.addEventListener('pointerleave', () => {
        photo.style.setProperty('--rx', '0deg');
        photo.style.setProperty('--ry', '0deg');
    });
});

// --- Get in touch: send message through WhatsApp ---
const contactForm = document.getElementById('contactForm');

contactForm.addEventListener('submit', e => {
    e.preventDefault();

    if (!contactForm.reportValidity()) return;

    const { name, email, message } = contactForm.elements;

    const lines = [
        'YOUTH SPEAKERS CLUB - WEBSITE ENQUIRY',
        '',
        'Name: ' + name.value,
        'Email: ' + email.value,
        'Message: ' + message.value
    ];

    const whatsappUrl = 'https://wa.me/919422578575?text=' + encodeURIComponent(lines.join('\n'));

    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

    document.getElementById('contactStatus').textContent =
        'WhatsApp will open with your message. Review it and press Send.';
});

// --- Footer: buttons are pulled towards the mouse ---
document.querySelectorAll('[data-magnet]').forEach(el => {
    el.addEventListener('pointermove', e => {
        if (e.pointerType === 'touch') return;
        const box = el.getBoundingClientRect();
        el.style.setProperty('--mx', ((e.clientX - box.left - box.width / 2) * 0.3) + 'px');
        el.style.setProperty('--my', ((e.clientY - box.top - box.height / 2) * 0.4) + 'px');
    });

    el.addEventListener('pointerleave', () => {
        el.style.setProperty('--mx', '0px');
        el.style.setProperty('--my', '0px');
    });
});

// --- Drag the glass cards anywhere ---
document.querySelectorAll('[data-drag]').forEach(card => {
    let startX, startY, baseX = 0, baseY = 0, dragging = false;

    card.addEventListener('pointerdown', e => {
        dragging = true;
        startX = e.clientX - baseX;
        startY = e.clientY - baseY;
        card.setPointerCapture(e.pointerId);
    });

    card.addEventListener('pointermove', e => {
        if (!dragging) return;
        baseX = e.clientX - startX;
        baseY = e.clientY - startY;
        card.style.setProperty('--dx', baseX + 'px');
        card.style.setProperty('--dy', baseY + 'px');
    });

    const stop = () => { dragging = false; };
    card.addEventListener('pointerup', stop);
    card.addEventListener('pointercancel', stop);
});

// --- Join the Club: member / campus ambassador WhatsApp registration ---
const joinModal = document.getElementById('joinModal');
const joinClubBtn = document.getElementById('joinClubBtn');
const joinForm = document.getElementById('joinForm');
const joinOptions = document.getElementById('joinOptions');
const joinFormType = document.getElementById('joinFormType');
const collegeField = document.getElementById('collegeField');
let selectedJoinType = 'member';

function openJoinModal(event) {
    if (event) event.preventDefault();
    joinModal.classList.add('open');
    joinModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('join-modal-open');
}

function closeJoinModal() {
    joinModal.classList.remove('open');
    joinModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('join-modal-open');
}

joinClubBtn.addEventListener('click', openJoinModal);
document.getElementById('joinClose').addEventListener('click', closeJoinModal);

joinModal.addEventListener('click', event => {
    if (event.target === joinModal) closeJoinModal();
});

document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && joinModal.classList.contains('open')) closeJoinModal();
});

document.querySelectorAll('[data-join-type]').forEach(button => {
    button.addEventListener('click', () => {
        selectedJoinType = button.dataset.joinType;
        joinOptions.hidden = true;
        joinForm.hidden = false;

        const isAmbassador = selectedJoinType === 'ambassador';
        joinFormType.textContent = isAmbassador
            ? 'Campus Ambassador Registration'
            : 'Member Registration';

        collegeField.hidden = !isAmbassador;
        joinForm.elements.institution.required = isAmbassador;
    });
});

document.getElementById('joinBack').addEventListener('click', () => {
    joinForm.hidden = true;
    joinOptions.hidden = false;
});

joinForm.addEventListener('submit', event => {
    event.preventDefault();

    if (!joinForm.reportValidity()) return;

    const data = new FormData(joinForm);
    const isAmbassador = selectedJoinType === 'ambassador';

    const lines = [
        'YOUTH SPEAKERS CLUB - ' + (isAmbassador ? 'CAMPUS AMBASSADOR' : 'MEMBER') + ' REGISTRATION',
        '',
        'Name: ' + data.get('fullName'),
        'Mobile: ' + data.get('phone'),
        'Email: ' + data.get('email'),
        'Address: ' + data.get('address'),
        ...(isAmbassador ? ['College / School: ' + data.get('institution')] : [])
    ];

    const whatsappUrl = 'https://wa.me/919422578575?text=' + encodeURIComponent(lines.join('\n'));

    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
});


// --- Campus Ambassador Cinematic Section (scoped) ---
(() => {
    const section = document.getElementById('campus-ambassador');
    if (!section) return;

    const video = document.getElementById('caVideo');
    const ctaBtn = document.getElementById('caCtaBtn');
    const ctaStatus = document.getElementById('caCtaStatus');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobilePortraitQuery = window.matchMedia('(max-width: 767px) and (orientation: portrait)');

    // 1. Entrance reveal triggered when visitor scrolls to this section
    if (reducedMotion || !('IntersectionObserver' in window)) {
        section.classList.add('ca-in');
    } else {
        const caObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    section.classList.add('ca-in');
                    caObserver.unobserve(section);
                }
            });
        }, { threshold: 0.18 });
        caObserver.observe(section);
    }

    // 2. Adaptive video source + graceful autoplay fallback
    if (video) {
        let currentMode = null;

        const syncVideoSource = () => {
            const nextMode = mobilePortraitQuery.matches ? 'mobile' : 'desktop';
            if (nextMode === currentMode) return;
            currentMode = nextMode;

            const desiredSrc = nextMode === 'mobile'
                ? 'campus-ambassador-mobile.mp4'
                : 'campus-ambassador.mp4';

            if (video.getAttribute('src') !== desiredSrc) {
                video.setAttribute('src', desiredSrc);
                video.load();
            }

            const playPromise = video.play();
            if (playPromise && typeof playPromise.catch === 'function') {
                playPromise.catch(() => {
                    // Autoplay blocked by browser policy — poster fallback stays visible cleanly.
                });
            }
        };

        syncVideoSource();
        if (typeof mobilePortraitQuery.addEventListener === 'function') {
            mobilePortraitQuery.addEventListener('change', syncVideoSource);
        } else if (typeof mobilePortraitQuery.addListener === 'function') {
            mobilePortraitQuery.addListener(syncVideoSource);
        }
    }

    // 3. Subtle desktop pointer parallax (respects reduced motion)
    if (!reducedMotion) {
        let caRaf = null;
        section.addEventListener('pointermove', event => {
            if (event.pointerType === 'touch' || caRaf) return;
            caRaf = requestAnimationFrame(() => {
                const rect = section.getBoundingClientRect();
                const x = (event.clientX - rect.left) / rect.width - 0.5;
                const y = (event.clientY - rect.top) / rect.height - 0.5;
                section.style.setProperty('--ca-px', (x * 26).toFixed(2) + 'px');
                section.style.setProperty('--ca-py', (y * 20).toFixed(2) + 'px');
                caRaf = null;
            });
        }, { passive: true });

        section.addEventListener('pointerleave', () => {
            section.style.setProperty('--ca-px', '0px');
            section.style.setProperty('--ca-py', '0px');
        });
    }

    // 4. Placeholder CTA feedback (no external URL or form connected yet)
    if (ctaBtn && ctaStatus) {
        let statusTimer = null;
        ctaBtn.addEventListener('click', () => {
            ctaStatus.textContent = 'Applications opening soon — stay tuned!';
            ctaStatus.classList.add('is-visible');
            if (statusTimer) clearTimeout(statusTimer);
            statusTimer = setTimeout(() => {
                ctaStatus.classList.remove('is-visible');
            }, 4000);
        });
    }
})();
