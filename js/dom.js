// DOM = la rappresentazione degli elementi HTML gestiti dal browser.
// Queste piccole funzioni sono condivise dai diversi moduli.
import {
    CONTROL_ART,
    DISPLAY_GEOMETRY,
    CANVAS_WIDTH,
    CANVAS_HEIGHT,
} from '../config/layout.js';

export function select(selector) {
    return document.querySelector(selector);
}

// Limita un numero tra un minimo e un massimo.
export function clamp(number, minimum = 0, maximum = 1) {
    return Math.min(maximum, Math.max(minimum, number));
}

// Converte il tempo in secondi nel formato MM:SS.
export function formatTime(seconds) {
    const minutes = Math.floor(Math.max(0, seconds) / 60);
    const remaining = Math.floor(Math.max(0, seconds) % 60);
    return String(minutes).padStart(2, '0') + ':' + String(remaining).padStart(2, '0');
}

// Trasforma le coordinate del PNG originale in percentuali responsive.
export function place(element, x, y, width, height) {
    element.style.left = x / (CANVAS_WIDTH / 100) + '%';
    element.style.top = y / (CANVAS_HEIGHT / 100) + '%';
    element.style.width = width / (CANVAS_WIDTH / 100) + '%';
    if (height) element.style.height = height / (CANVAS_HEIGHT / 100) + '%';
    return element;
}

export function createElement(tag, parent, className, attributes = {}) {
    const element = document.createElement(tag);
    element.className = className;
    for (const name in attributes) element.setAttribute(name, attributes[name]);
    parent.append(element);
    return element;
}

export function createArtwork(parent, id) {
    return createElement('img', parent, '', {
        alt: '',
        src: CONTROL_ART[id],
        draggable: false,
    });
}

// Il controllo può essere usato anche con la tastiera ed è riconoscibile dai lettori di schermo.
export function configureRange(element, label, maximum) {
    element.tabIndex = 0;
    element.setAttribute('role', 'slider');
    element.setAttribute('aria-label', label);
    element.setAttribute('aria-valuemin', 0);
    element.setAttribute('aria-valuemax', maximum);
}

export function updateRange(element, number, label) {
    element.setAttribute('aria-valuenow', Math.round(number * 100) / 100);
    element.setAttribute('aria-valuetext', label);
}

export function fitDisplay(element, key) {
    const geometry = DISPLAY_GEOMETRY[key];
    place(element, ...geometry.box);
    element.style.clipPath = geometry.polygon;
    element.classList.add('fitted-screen');
    return element;
}

// Tutte le icone disegnate su Procreate vengono lette da questa cartella.
export function iconPath(name) {
    return 'art/icons/' + name + '.png';
}

export function setIcon(button, name, light = true) {
    const image = document.createElement('img');
    image.className = 'ui-glyph' + (light ? ' light' : '');
    image.alt = '';
    image.src = iconPath(name);
    image.draggable = false;
    button.replaceChildren(image);
}
