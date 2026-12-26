// SLIDER: il primo controlla il tempo del video, il secondo l'indice della foto.
import { place, createElement, createArtwork, configureRange, clamp } from './dom.js';
import { rig, sliders, videoDeck } from './state.js';
import { photos, getPhotoIndex, setPhoto } from './gallery.js';
import { bindDrag, bindSeekKeys } from './interaction.js';
import { seek, stopMedia, finishSeek } from './playback.js';
import { t } from './i18n.js';

export function initializeSliders() {
    for (let index = 0; index < 2; index++) {
        const isPhoto = index === 1;
        const y = isPhoto ? 682 : 407;
        const label = t(isPhoto ? 'photoPosition' : 'videoPosition');
        const slider = place(
            createElement('div', rig, 'slider', {
                id: isPhoto ? 'style' : 'timeline',
                title: label,
            }),
            679,
            y - 34,
            408,
            68,
        );
        sliders.push(slider);
        const cap = createArtwork(slider, 21 + index);
        cap.style.width = ((isPhoto ? 50 : 49) / 408) * 100 + '%';
        cap.style.height = (44 / 68) * 100 + '%';
        configureRange(slider, label, isPhoto ? photos.length - 1 : videoDeck.duration);
        document.addEventListener('presskit-language', () => {
            slider.title = t(isPhoto ? 'photoPosition' : 'videoPosition');
            slider.setAttribute('aria-label', slider.title);
        });

        // La corsa utile va dal 7% al 93% della zona attiva per lasciare spazio al cursore.
        function updateFromPointer(event) {
            const bounds = slider.getBoundingClientRect();
            const fraction = clamp(
                ((event.clientX - bounds.left) / bounds.width - 0.07) / 0.86,
            );
            if (isPhoto) setPhoto(Math.round((photos.length - 1) * fraction));
            else seek(videoDeck, fraction * videoDeck.duration);
        }
        bindDrag(
            slider,
            (event) => {
                if (!isPhoto) {
                    videoDeck.isDragging = true;
                    stopMedia(videoDeck);
                }
                updateFromPointer(event);
            },
            updateFromPointer,
            () => {
                if (!isPhoto) finishSeek(videoDeck);
            },
        );

        if (!isPhoto) bindSeekKeys(slider, videoDeck);
        else
            slider.onkeydown = (event) => {
                const photoIndex = getPhotoIndex();
                const nextIndex = {
                    ArrowLeft: photoIndex - 1,
                    ArrowRight: photoIndex + 1,
                    Home: 0,
                    End: photos.length - 1,
                }[event.key];
                if (nextIndex !== undefined) {
                    event.preventDefault();
                    event.stopPropagation();
                    setPhoto(nextIndex);
                }
            };
    }
}
