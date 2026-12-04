/* ==========================================================
   Yang Yu's Homepage — content pipeline & interactions
   contents/*.md  →  fetch  →  marked  →  DOM decoration
   ========================================================== */

const content_dir = 'contents/';
const config_file = 'config.yml';
const section_names = ['home', 'news', 'publications', 'awards'];

const VENUE_CLASS = {
    'JSAC': 'v-jsac',
    'TMC': 'v-tmc',
    'IoTJ': 'v-iotj',
    'WCM': 'v-wcm',
    'COMST': 'v-comst',
    'WCNC': 'v-wcnc',
    'ICC Workshop': 'v-icc',
    'ICC': 'v-icc'
};

/* ---------- Theme (dark / light) ---------- */
function currentTheme() {
    return document.documentElement.getAttribute('data-theme') || 'light';
}

function applyThemeIcon() {
    const btnIcon = document.querySelector('#themeToggle i');
    if (!btnIcon) return;
    btnIcon.className = currentTheme() === 'dark' ? 'bi bi-sun' : 'bi bi-moon-stars';
}

function toggleTheme() {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('yy-theme', next); } catch (e) { /* private mode */ }
    applyThemeIcon();
}

/* ---------- Helpers ---------- */
function heroButton(href, icon, label, primary) {
    const isExt = /^https?:/i.test(href);
    return `<a class="hbtn${primary ? ' primary' : ''}" href="${href}"${isExt ? ' target="_blank" rel="noopener"' : ''}>` +
        `<i class="bi ${icon}"></i>${label}</a>`;
}

function typesetMath() {
    try {
        if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise();
        else if (window.MathJax && MathJax.typeset) MathJax.typeset();
    } catch (e) { /* MathJax not ready */ }
}

/* ---------- config.yml ---------- */
function applyConfig(cfg) {
    if (cfg['title']) document.title = cfg['title'];

    ['hero-name', 'hero-name-cn', 'hero-role', 'hero-tagline', 'copyright-text'].forEach(key => {
        const el = document.getElementById(key);
        if (el && cfg[key]) el.innerHTML = cfg[key];
    });

    const links = document.getElementById('hero-links');
    if (links) {
        let html = '';
        if (cfg.email) html += heroButton(`mailto:${cfg.email}`, 'bi-envelope-fill', 'Email', true);
        if (cfg.scholar) html += heroButton(cfg.scholar, 'bi-mortarboard-fill', 'Google Scholar');
        if (cfg.github) html += heroButton(cfg.github, 'bi-github', 'GitHub');
        if (cfg.orcid) html += heroButton(cfg.orcid, 'bi-fingerprint', 'ORCID');
        links.innerHTML = html;
    }

    const gh = document.getElementById('github-link');
    if (gh && cfg.github) gh.href = cfg.github;
}

/* ---------- About: h4 blocks → cards ---------- */
const BLOCK_ICONS = {
    'Biography': 'bi-person-vcard-fill',
    'Education': 'bi-mortarboard-fill',
    'Research Interests': 'bi-lightbulb-fill'
};

function decorateHome(el) {
    const icons = { ...BLOCK_ICONS };
    let block = null;

    Array.from(el.children).forEach(node => {
        if (node.tagName === 'H4') {
            block = document.createElement('div');
            block.className = 'sub-block reveal';
            const ico = document.createElement('span');
            ico.className = 'block-ico';
            const name = node.textContent.trim();
            ico.innerHTML = `<i class="bi ${icons[name] || 'bi-bookmark-fill'}"></i>`;
            node.prepend(ico);
            block.appendChild(node);
            el.appendChild(block);
        } else if (block) {
            block.appendChild(node);
        }
    });

    el.querySelectorAll('h4').forEach(h4 => {
        let sib = h4.nextElementSibling;
        while (sib && sib.tagName !== 'H4') {
            if (sib.tagName === 'UL') {
                const t = h4.textContent.toLowerCase();
                if (/education/.test(t)) sib.classList.add('edu');
                if (/interest/.test(t)) {
                    sib.classList.add('interests');
                    sib.querySelectorAll('li').forEach(li => li.classList.add('chip'));
                }
            }
            sib = sib.nextElementSibling;
        }
    });
}

/* ---------- News / Awards: list → dated cards ---------- */
function decorateCardList(el, withYear) {
    const ul = el.querySelector('ul');
    if (!ul) return;
    ul.classList.add('card-list');

    Array.from(ul.querySelectorAll('li')).forEach((li, i) => {
        li.classList.add('card-line', 'reveal');
        li.style.transitionDelay = `${Math.min(i, 8) * 55}ms`;

        let year = null;
        if (withYear) {
            const m = li.textContent.match(/(19|20)\d{2}(?=\s*\.?\s*$)/);
            if (m) {
                year = m[0];
                li.innerHTML = li.innerHTML.replace(/[\s,，]*((19|20)\d{2})\s*\.?\s*$/, '');
            }
        } else {
            const strong = li.querySelector('strong');
            if (strong && /^(19|20)\d{2}/.test(strong.textContent.trim())) {
                year = strong.textContent.trim();
                strong.remove();
            }
        }

        const date = document.createElement('span');
        date.className = 'item-date';
        date.textContent = year || '•';

        const body = document.createElement('span');
        body.className = 'item-body';
        body.innerHTML = li.innerHTML.trim().replace(/^[·•\-–]\s*/, '');

        li.innerHTML = '';
        li.appendChild(date);
        li.appendChild(body);
    });
}

/* ---------- Publications: venue & metric badges ---------- */
function decoratePubsHtml(html) {
    // **Under Review** → amber pill
    html = html.replace(/<strong>Under Review<\/strong>/g,
        '<span class="venue v-review">Under Review</span>');

    // (**CCF‑A推荐期刊, 中科院一区Top, IF: 16.8**) → metric pills
    html = html.replace(/\(?\s*<strong>([^<]*(?:CCF|中科院|EI)[^<]*)<\/strong>\s*\)?/g,
        function (m, inner) {
            const hot = /CCF.{0,1}A|一区/.test(inner);
            return inner.split(/[,，]/)
                .filter(s => s.trim())
                .map(s => `<span class="metric${hot ? ' metric-hot' : ''}">${s.trim()}</span>`)
                .join('');
        });

    // (JSAC) / (TMC) / ... → colored venue badge
    html = html.replace(/\((JSAC|TMC|IoTJ|WCM|COMST|WCNC|ICC Workshop|ICC)\)/g,
        function (m, v) {
            const label = v === 'ICC Workshop' ? 'ICC WS' : v;
            return `<span class="venue ${VENUE_CLASS[v]}">${label}</span>`;
        });

    // <em>Electronics</em> → badge
    html = html.replace(/<em>Electronics<\/em>/g,
        '<span class="venue v-elec">Electronics</span>');

    return html;
}

function decoratePubs(el) {
    el.querySelectorAll('h4').forEach(h4 => {
        h4.classList.add('pub-group-title');
        // Un-italicize footnote-style <em> inside group titles, e.g. "(*Corresponding author, †Co-first author*)"
        h4.querySelectorAll('em').forEach(em => {
            const span = document.createElement('span');
            span.className = 'pub-title-note';
            span.textContent = em.textContent;
            em.replaceWith(span);
        });
        let sib = h4.nextElementSibling;
        let count = 0;
        while (sib && sib.tagName !== 'H4') {
            if (sib.tagName === 'UL') {
                Array.from(sib.querySelectorAll(':scope > li')).forEach((li, i) => {
                    li.classList.add('pub-item', 'reveal');
                    li.style.transitionDelay = `${Math.min(i, 8) * 45}ms`;
                    count++;
                });
            }
            sib = sib.nextElementSibling;
        }
        if (count) {
            const badge = document.createElement('span');
            badge.className = 'pub-count';
            badge.textContent = count;
            h4.appendChild(badge);
        }
    });
}

/* ---------- Reveal on scroll ---------- */
function initReveal() {
    const els = document.querySelectorAll('.reveal:not(.in)');
    if (!('IntersectionObserver' in window)) {
        els.forEach(e => e.classList.add('in'));
        return;
    }
    const io = new IntersectionObserver(entries => {
        entries.forEach(en => {
            if (en.isIntersecting) {
                en.target.classList.add('in');
                io.unobserve(en.target);
            }
        });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    els.forEach(e => io.observe(e));
}

/* ---------- Main ---------- */
window.addEventListener('DOMContentLoaded', event => {

    // Theme toggle
    const themeBtn = document.getElementById('themeToggle');
    if (themeBtn) {
        applyThemeIcon();
        themeBtn.addEventListener('click', toggleTheme);
    }

    // Scrollspy for the nav
    const mainNav = document.body.querySelector('#mainNav');
    if (mainNav && window.bootstrap) {
        new bootstrap.ScrollSpy(document.body, { target: '#mainNav', offset: 90 });
    }

    // Nav: scrolled state + back-to-top
    const backTop = document.getElementById('backTop');
    const onScroll = () => {
        if (mainNav) mainNav.classList.toggle('scrolled', window.scrollY > 10);
        if (backTop) backTop.classList.toggle('show', window.scrollY > 600);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    if (backTop) backTop.addEventListener('click', () =>
        window.scrollTo({ top: 0, behavior: 'smooth' }));

    // Collapse the mobile panel after tapping a link
    const navbarToggler = document.body.querySelector('.navbar-toggler');
    document.querySelectorAll('#navbarResponsive .nav-link').forEach(item => {
        item.addEventListener('click', () => {
            if (navbarToggler && window.getComputedStyle(navbarToggler).display !== 'none') {
                navbarToggler.click();
            }
        });
    });

    // Load config.yml
    fetch(content_dir + config_file)
        .then(r => r.text())
        .then(text => applyConfig(jsyaml.load(text)))
        .catch(err => console.log('config.yml: ', err));

    // Load markdown sections
    marked.use({ mangle: false, headerIds: false });
    section_names.forEach(name => {
        fetch(content_dir + name + '.md')
            .then(r => {
                if (!r.ok) throw new Error(`${name}.md HTTP ${r.status}`);
                return r.text();
            })
            .then(markdown => {
                let html = marked.parse(markdown);
                if (name === 'publications') html = decoratePubsHtml(html);
                const el = document.getElementById(name + '-md');
                if (!el) return;
                el.innerHTML = html;

                if (name === 'home') decorateHome(el);
                if (name === 'news') decorateCardList(el, false);
                if (name === 'publications') decoratePubs(el);
                if (name === 'awards') decorateCardList(el, true);

                initReveal();
                typesetMath();
            })
            .catch(err => console.log(name, err));
    });

    // Footer: last-updated date
    const lu = document.getElementById('last-updated');
    if (lu) {
        const d = new Date(document.lastModified);
        if (!isNaN(d.getTime())) {
            lu.textContent = `Last updated ${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        }
    }
});

