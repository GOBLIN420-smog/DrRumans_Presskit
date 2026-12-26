// Il titolo scorre solamente se è più largo della finestra che lo contiene.
function measure(window) {
    const title = window.firstElementChild;
    const distance = Math.ceil(title.scrollWidth - window.clientWidth);
    if (window.dataset.distance === String(distance)) return;
    window.dataset.distance = String(distance);
    window.style.setProperty('--marquee-distance', -Math.max(0, distance) + 'px');
    window.style.setProperty('--marquee-duration', Math.max(5, distance / 35 * 2 + 3) + 's');
    window.classList.toggle('scrolling', distance > 1);
}
export function initMarquee(window) {
    const observer = new ResizeObserver(() => measure(window));
    observer.observe(window);
    observer.observe(window.firstElementChild);
    document.fonts.ready.then(() => measure(window));
}
export function setMarqueeText(window, text) {
    const title = window.firstElementChild;
    if (title.textContent === text) return;
    title.textContent = text;
    window.title = text;
    window.classList.remove('scrolling');
    delete window.dataset.distance;
    measure(window);
}
