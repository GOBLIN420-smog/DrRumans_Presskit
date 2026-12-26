// Vista ingrandita: riusa il riproduttore del deck, senza duplicare audio o video.
import { select, setIcon } from './dom.js';
import { videoDeck, playerVideo, currentItem } from './state.js';
import { seek, stopMedia, finishSeek, play } from './playback.js';
import { handleTransport } from './interaction.js';
import { renderDeck, drawWaveform } from './render.js';
import { t } from './i18n.js';

let activeDeck = null, returnFocus = null, dragging = false;
const commands = ['previous', 'rewind', 'play', 'forward', 'next'];
const icons = ['PREVIOUS', 'MINUS_10', 'PLAY', 'PLUS_10', 'NEXT'];
const dialog = () => select('#mediaViewer');
const range = () => select('#viewerSeek');
function updateLabels() {
    dialog().querySelectorAll('[data-command]').forEach((button, index) => {
        const key = index === 2 && activeDeck?.isPlaying ? 'pause' : commands[index];
        button.title = t(key);
        button.setAttribute('aria-label', button.title);
    });
    range().setAttribute('aria-label', t('position'));
}
function refresh({deck, status, timeLabel, fraction}) {
    if (deck !== activeDeck || !dialog().open) return;
    select('#mediaViewerTitle').textContent = currentItem(deck).name;
    select('#viewerPlaybackState').textContent = status;
    select('#viewerTime').textContent = timeLabel;
    range().max = deck.duration;
    if (!dragging) range().value = deck.currentTime;
    const playButton = select('#mediaViewer [data-command="2"]');
    const icon = deck.isPlaying ? 'PAUSE' : 'PLAY';
    if (playButton.dataset.icon !== icon) {
        playButton.dataset.icon = icon;
        setIcon(playButton, icon);
        updateLabels();
    }
    if (deck.index !== 1) {
        select('#viewerDisc').style.transform = deck.discImage.style.transform;
        const context = select('#viewerWave').getContext('2d');
        drawWaveform(context, currentItem(deck), fraction);
    }
}
export function openMediaViewer(deck) {
    if (dialog().open) return;
    returnFocus = document.activeElement;
    activeDeck = deck;
    const video = deck.index === 1;
    select('#viewerVideo').hidden = !video;
    select('#viewerAudio').hidden = video;
    if (video) select('#viewerVideo').append(playerVideo);
    else select('#viewerDisc').src = deck.discImage.src;
    dialog().showModal();
    if (video && deck.isPlaying && deck.media.paused) play(deck);
    updateLabels();
    renderDeck(deck);
}
export function initializeMediaViewer() {
    const expand = select('#expand');
    setIcon(expand, 'FULLSCREEN_ENTER');
    expand.onclick = () => openMediaViewer(videoDeck);
    select('#term .tab').onclick = () => openMediaViewer(videoDeck);
    const close = select('#closeMediaViewer');
    setIcon(close, 'CLOSE');
    close.onclick = () => dialog().close();
    select('#viewerVideo').onclick = () => activeDeck && handleTransport(activeDeck, 2);
    dialog().querySelectorAll('[data-command]').forEach((button, index) => {
        setIcon(button, icons[index]);
        button.onclick = () => activeDeck && handleTransport(activeDeck, index);
    });
    range().addEventListener('pointerdown', () => {
        if (!activeDeck) return;
        dragging = true;
        activeDeck.isDragging = true;
        stopMedia(activeDeck);
    });
    range().addEventListener('input', () => {
        if (activeDeck) seek(activeDeck, Number(range().value));
    });
    function finish() {
        if (!dragging || !activeDeck) return;
        dragging = false;
        finishSeek(activeDeck);
    }
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture', 'change', 'blur'])
        range().addEventListener(event, finish);
    // Anche un rilascio del mouse fuori dal cursore chiude correttamente il seek.
    document.addEventListener('pointerup', finish);
    dialog().addEventListener('close', () => {
        finish();
        if (activeDeck?.index === 1) {
            select('#videoStage').prepend(playerVideo);
            if (activeDeck.isPlaying && playerVideo.paused) play(activeDeck);
        }
        activeDeck = null;
        returnFocus?.focus({preventScroll: true});
    });
    document.addEventListener('deck-rendered', (event) => refresh(event.detail));
    document.addEventListener('presskit-language', () => {
        expand.title = t('expandVideo');
        expand.setAttribute('aria-label', expand.title);
        close.setAttribute('aria-label', t('close'));
        updateLabels();
    });
    updateLabels();
}
