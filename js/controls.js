// CONTROLLI: costruisce soltanto i pulsanti fisici e i due dischi.
import { CONTROL_LAYOUT } from '../config/layout.js';
import {
    createElement,
    createArtwork,
    place,
    fitDisplay,
    configureRange,
    iconPath,
    setIcon,
} from './dom.js';
import { decks, rig, deckLabels } from './state.js';
import { bindDrag, bindSeekKeys, illuminateButton, handleTransport } from './interaction.js';
import { stopMedia, seek, finishSeek } from './playback.js';
import { renderDeck } from './render.js';
import { initMarquee } from './marquee.js';
import { openMediaViewer } from './media-viewer.js';
import { t } from './i18n.js';

const FULL_TURN = Math.PI * 2;
// Ordine dei cinque controlli; 0=precedente, 1=-10, 2=play/pausa, 3=+10, 4=successivo.
const buttonLabels = [
    'previous',
    'rewind',
    'play',
    'forward',
    'next',
];
const buttonIcons = ['PREVIOUS', 'MINUS_10', 'PLAY', 'PLUS_10', 'NEXT'];

function createTransportButtons(deck, deckIndex) {
    // ID delle texture fisiche nell’atlante del PSD.
    [0, 1, 4, 5, 6].forEach((artIndex, command) => {
        const textureId = deckIndex * 7 + artIndex;
        const [x, y, width, height] = CONTROL_LAYOUT[textureId];
        const label = deckLabels[deckIndex] + ' · ' + t(buttonLabels[command]);
        const button = createElement('button', rig, 'key', {
            title: label,
            'aria-label': label,
            id: deck.id + command,
        });
        deck.buttons.push(button);

        // Il bersaglio del touch è leggermente più grande del PNG visibile.
        const hitWidth = deckIndex === 1 ? 70 : 61;
        const hitHeight = deckIndex === 1 ? 59 : 54;
        place(
            button,
            x + (width - hitWidth) / 2,
            y + (height - hitHeight) / 2,
            hitWidth,
            hitHeight,
        );
        const face = createElement('span', button, 'face');
        face.style.width = (width / hitWidth) * 100 + '%';
        face.style.height = (height / hitHeight) * 100 + '%';
        const physical = createArtwork(face, textureId);
        if (command !== 2) physical.src = 'art/blank-' + textureId + '.png';

        // L’icona è separata dalla superficie del tasto: puoi sostituirla in art/icons.
        const ink = createElement(
            'img',
            face,
            'control-glyph' + (command === 2 ? ' play-ink' : command === 1 || command === 3 ? ' seek-ink' : ''),
            {
                alt: '',
                src: iconPath(buttonIcons[command]),
                draggable: false,
            },
        );
        if (command === 2) deck.playIcon = ink;
        button.onpointerdown = () => illuminateButton(button);
        button.onclick = () => handleTransport(deck, command);
    });
}

function createSideDisplay(deck, offsetX, offsetY) {
    deck.led = place(createElement('div', rig, 'led'), 405 + offsetX, 183 + offsetY, 25, 25);
    const display = fitDisplay(createElement('div', rig, 'screen side'), deck.id);
    // Due righe: titolo e stato; forma d’onda e tempo.
    display.innerHTML =
        '<div class="flex"><div class="track-window"><span class="track-title"></span></div><span class="deck-status"></span><button class="media-expand" type="button"></button></div><div class="flex"><canvas width="280" height="32"></canvas><span class="deck-time"></span></div>';
    deck.displayFields = display.querySelectorAll('span');
    deck.waveformContext = display.querySelector('canvas').getContext('2d');
    deck.titleWindow = display.querySelector('.track-window');
    initMarquee(deck.titleWindow);
    deck.expandButton = display.querySelector('.media-expand');
    setIcon(deck.expandButton, 'FULLSCREEN_ENTER');
    deck.expandButton.title = t('expandAudio');
    deck.expandButton.setAttribute('aria-label', deck.expandButton.title);
    deck.expandButton.onclick = () => openMediaViewer(deck);
    // Anche un tocco sul vetro apre la traccia: più facile su schermi piccoli.
    display.onclick = (event) => {
        if (!event.target.closest('button')) openMediaViewer(deck);
    };
}

function createJogWheel(deck, deckIndex, offsetX, offsetY) {
    const disc = place(
        createElement('div', rig, 'jog', {
            id: 'disc' + deck.id,
            title: deckLabels[deckIndex] + ' · Trascina per cercare',
        }),
        140 + offsetX,
        379 + offsetY,
        360,
        360,
    );
    configureRange(disc, 'Posizione ' + deckLabels[deckIndex], deck.duration);
    deck.jog = disc;
    deck.discImage = createArtwork(disc, deck.id.toLowerCase());
    bindSeekKeys(disc, deck);

    let centerX, centerY, lastAngle;
    function pointerAngle(event) {
        return Math.atan2(event.clientY - centerY, event.clientX - centerX);
    }
    bindDrag(
        disc,
        (event) => {
            deck.isDragging = true;
            stopMedia(deck);
            const bounds = disc.getBoundingClientRect();
            centerX = bounds.left + bounds.width / 2;
            centerY = bounds.top + bounds.height / 2;
            lastAngle = pointerAngle(event);
            renderDeck(deck);
        },
        (event) => {
            const angle = pointerAngle(event);
            let difference = angle - lastAngle;
            lastAngle = angle;
            // Vicino al centro del disco l'angolo è troppo instabile per un seek preciso.
            if (Math.hypot(event.clientX - centerX, event.clientY - centerY) < 8) return;
            difference = Math.atan2(Math.sin(difference), Math.cos(difference));
            // Stessa rotazione fisica, sensibilità temporale indipendente.
            deck.jogAngle += difference * 180 / Math.PI;
            const secondsPerTurn = deck.index === 2 ? (deck.duration > 600 ? 60 : 12) : 4;
            seek(deck, deck.currentTime + (difference * secondsPerTurn) / FULL_TURN);
        },
        () => finishSeek(deck),
    );
}

export function initializeControls() {
    decks.forEach((deck, deckIndex) => {
        createTransportButtons(deck, deckIndex);
        if (deckIndex === 1) return;
        const offsetX = deckIndex === 0 ? 0 : 1137;
        const offsetY = deckIndex === 0 ? 0 : -1;
        createSideDisplay(deck, offsetX, offsetY);
        createJogWheel(deck, deckIndex, offsetX, offsetY);
    });
    document.addEventListener('presskit-language', () => {
        for (const deck of decks) {
            deck.buttons.forEach((button, i) => {
                const key = i === 2 && deck.isPlaying ? 'pause' : buttonLabels[i];
                button.title = deckLabels[deck.index] + ' · ' + t(key);
                button.setAttribute('aria-label', button.title);
            });
            if (deck.expandButton) {
                deck.expandButton.title = t('expandAudio');
                deck.expandButton.setAttribute('aria-label', deck.expandButton.title);
                deck.jog.title = t('dragSeek');
                deck.jog.setAttribute('aria-label', t('position') + ' ' + deckLabels[deck.index]);
            }
        }
    });
}
