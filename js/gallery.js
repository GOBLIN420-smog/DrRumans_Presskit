// GALLERIA: foto precedente, corrente e seguente; supporta swipe e tastiera.
import { mediaCatalog } from '../config/catalog.js';
import { select, createElement, updateRange, setIcon, iconPath } from './dom.js';
import { sliders } from './state.js';
import { t } from './i18n.js';
let photoIndex = 0,
    swipedAt = 0;
const photoStrip = select('#photoStrip'),
    photoViewer = select('#photoViewer'),
    largePhoto = select('#largePhoto');
export const photos = mediaCatalog.photos,
    wrapIndex = (requestedIndex) =>
        ((requestedIndex % photos.length) + photos.length) % photos.length;
let thumbnails;
export function getPhotoIndex() {
    return photoIndex;
}

// Aggiorna miniature, contatore e cursore; gli indici circolano in entrambe le direzioni.
export function setPhoto(requestedIndex) {
    photoIndex = wrapIndex(requestedIndex);
    const photo = photos[photoIndex];
    for (const { button, image, numberLabel, delta } of thumbnails) {
        const index = wrapIndex(photoIndex + delta),
            entry = photos[index];
        if (image.getAttribute('src') !== entry.thumb) image.src = entry.thumb;
        numberLabel.textContent = String(index + 1).padStart(2, '0') + '/' + photos.length;
        button.setAttribute(
            'aria-label',
            delta === 0
                ? t('photoOpen') + ' ' + (index + 1) + ' ' + t('of') + ' ' + photos.length
                : t('photoGo') + ' ' + (index + 1),
        );
    }
    sliders[1].firstChild.style.left = 7 + (photoIndex / (photos.length - 1)) * 86 + '%';
    updateRange(sliders[1], photoIndex, t('photo') + ' ' + (photoIndex + 1) + ' ' + t('of') + ' ' + photos.length);
    if (photoViewer.open) {
        if (largePhoto.getAttribute('src') !== photo.src) largePhoto.src = photo.src;
        largePhoto.alt = t('photo') + ' ' + (photoIndex + 1) + ' – Dr. Rumans';
        select('#viewerCount').textContent =
            t('photo').toUpperCase() + ' ' + String(photoIndex + 1).padStart(2, '0') + ' / ' + photos.length;
    }
}
function openPhoto() {
    photoViewer.showModal();
    setPhoto(photoIndex);
}

function swipeArea(element) {
    let press = null;
    element.addEventListener('pointerdown', (event) => {
        if (event.button !== 0) return;
        press = { id: event.pointerId, x: event.clientX, y: event.clientY };
    });
    element.addEventListener('pointerup', (event) => {
        if (!press || press.id !== event.pointerId) return;
        let deltaX = event.clientX - press.x,
            deltaY = event.clientY - press.y;
        if (Math.abs(deltaX) > 24 && Math.abs(deltaX) > Math.abs(deltaY) * 1.15) {
            swipedAt = performance.now();
            setPhoto(photoIndex + (deltaX < 0 ? 1 : -1));
            event.preventDefault();
        }
        press = null;
    });
    element.addEventListener('pointercancel', () => (press = null));
}

export function initializeGallery() {
    thumbnails = [-1, 0, 1].map((delta) => {
        const button = createElement(
            'button',
            photoStrip,
            'photo-item' + (delta === 0 ? ' current' : ''),
            { type: 'button' },
        );
        const image = createElement('img', button, '', {
                alt: '',
                loading: 'lazy',
                decoding: 'async',
            }),
            numberLabel = createElement('span', button, 'photo-num');
        button.onclick = () => {
            if (performance.now() - swipedAt < 350) return;
            if (delta === 0) openPhoto();
            else setPhoto(photoIndex + delta);
        };
        return { button, image, numberLabel, delta };
    });

    select('#photoPrev').onclick = () => setPhoto(photoIndex - 1);
    select('#photoNext').onclick = () => setPhoto(photoIndex + 1);
    select('#largePrev').onclick = () => setPhoto(photoIndex - 1);
    select('#largeNext').onclick = () => setPhoto(photoIndex + 1);
    select('#closePhoto').onclick = () => photoViewer.close();
    photoViewer.addEventListener('close', () => {
        document.querySelector('main').scrollTo(0, 0);
    });
    swipeArea(photoStrip);
    swipeArea(select('#largePhotoStage'));
    photoViewer.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            event.preventDefault();
            event.stopPropagation();
            setPhoto(photoIndex + (event.key === 'ArrowRight' ? 1 : -1));
        }
    });
    photoStrip.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            event.preventDefault();
            event.stopPropagation();
            setPhoto(photoIndex + (event.key === 'ArrowRight' ? 1 : -1));
        }
    });
    setPhoto(0);
    document.addEventListener('presskit-language', () => setPhoto(photoIndex));
    for (const [id, g] of Object.entries({
        photoPrev: 'PHOTO_PREVIOUS',
        photoNext: 'PHOTO_NEXT',
        largePrev: 'PHOTO_PREVIOUS',
        largeNext: 'PHOTO_NEXT',
        closePhoto: 'CLOSE',
    }))
        setIcon(select('#' + id), g);
    const expandPhoto = createElement('img', thumbnails[1].button, 'photo-expand light', {
        src: iconPath('PHOTO_EXPAND'),
        alt: '',
        draggable: false,
    });
    const rotationIcon = select('.rotation-icon');
    setIcon(rotationIcon, 'ROTATE_PHONE');
}
