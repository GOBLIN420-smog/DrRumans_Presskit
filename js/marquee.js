// Titoli scorrevoli: la stessa striscia gira anche quando il player è in pausa.
const SPEED = 30; // pixel al secondo, costanti per titoli corti e lunghi

function measure(window) {
    const rail = window.querySelector('.track-rail');
    const title = rail.firstElementChild;
    const copy = rail.lastElementChild;
    const available = window.clientWidth;
    const width = title.getBoundingClientRect().width;
    const overflowing = available > 0 && width > available + 1;
    window.classList.toggle('scrolling', overflowing);
    // La distanza comprende la separazione fra fine e nuovo inizio del titolo.
    const gap = Math.max(12, Math.round(available * 0.18));
    const distance = Math.ceil(width + gap);
    rail.style.setProperty('--marquee-gap', gap + 'px');
    rail.style.setProperty('--marquee-distance', -distance + 'px');
    rail.style.setProperty('--marquee-duration', Math.max(4, distance / SPEED) + 's');
    copy.hidden = !overflowing;
}

export function initMarquee(window) {
    const title = window.firstElementChild;
    const rail = document.createElement('div');
    rail.className = 'track-rail';
    const copy = document.createElement('span');
    copy.className = 'track-copy';
    copy.setAttribute('aria-hidden', 'true');
    copy.hidden = true;
    rail.append(title, copy);
    window.append(rail);
    const observer = new ResizeObserver(() => measure(window));
    observer.observe(window);
    observer.observe(title);
    document.fonts.ready.then(() => measure(window));
    measure(window);
}

export function setMarqueeText(window, text) {
    const rail = window.querySelector('.track-rail');
    const title = rail.firstElementChild;
    if (title.textContent === text) return;
    title.textContent = text;
    rail.lastElementChild.textContent = text;
    window.title = text;
    window.classList.remove('scrolling');
    // Riparte dal primo carattere solo quando cambia veramente il titolo.
    void rail.offsetWidth;
    measure(window);
}
