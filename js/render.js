// RENDER: riflette lo stato nei display, nelle icone, nei LED e nei dischi.
// Non decide quale contenuto riprodurre: legge lo stato e aggiorna solo l’aspetto.
import { mediaCatalog } from '../config/catalog.js';
import { select, iconPath, formatTime, clamp, updateRange } from './dom.js';
import { deckLabels, playlists, videoStatus, sliders, currentItem } from './state.js';
import { setMarqueeText } from './marquee.js';
import { t } from './i18n.js';

// Disegna la stessa forma d'onda alla risoluzione di ciascun display.
export function drawWaveform(context, entry, fraction) {
    const { width, height } = context.canvas;
    context.clearRect(0, 0, width, height);
    if (entry.peaks?.length) {
        entry.peaks.forEach((amplitude, index) => {
            const barHeight = Math.max(2, Math.round(amplitude * height * 0.94));
            const step = width / entry.peaks.length;
            context.fillStyle = index / entry.peaks.length < fraction ? 'white' : '#8a8a8a';
            context.fillRect(index * step, (height - barHeight) / 2, Math.max(1, step - 0.5), barHeight);
        });
    } else {
        context.fillStyle = '#777';
        context.fillRect(0, height * 0.44, width, height * 0.12);
        context.fillStyle = '#fff';
        context.fillRect(0, height * 0.38, width * fraction, height * 0.25);
    }
    context.fillStyle = '#fff';
    const marker = Math.max(2, width / 100);
    context.fillRect(Math.floor(fraction * (width - marker)), 0, marker, height);
}
export function renderDeck(deck) {
    const iconState = deck.index * 7 + 3 - (deck.isPlaying ? 1 : 0),
        playButton = deck.buttons[2];
    if (deck.lastIconState !== iconState) {
        deck.lastIconState = iconState;
        deck.playIcon.src = iconPath(deck.isPlaying ? 'PAUSE' : 'PLAY');
        playButton.classList.toggle('on', deck.isPlaying);
        playButton.title =
            deckLabels[deck.index] + ' · ' + t(deck.isPlaying ? 'pause' : 'play');
        playButton.setAttribute('aria-label', playButton.title);
    }
    const statusKey =
        deck.error ||
        (deck.isDragging
            ? 'SEEK'
            : !deck.sourceReady && deck.loaded
              ? 'LOAD'
              : deck.pendingTime !== null && deck.pendingTime > 0
                ? 'SEEK'
                : deck.isPlaying
                  ? deck.media.readyState < 2 || deck.media.paused
                      ? 'LOAD'
                      : 'PLAY'
                  : deck.currentTime >= deck.duration
                    ? 'END'
                    : deck.currentTime
                      ? 'PAUSE'
                      : 'READY');
    const status = t(statusKey);
    const timeLabel = formatTime(deck.currentTime) + ' / ' + formatTime(deck.duration),
        fraction = clamp(deck.currentTime / deck.duration);
    if (deck.index === 1) {
        const entry = currentItem(deck);
        const text =
            '> ' +
            String(deck.trackIndex + 1).padStart(2, '0') +
            '/' +
            mediaCatalog.videos.length +
            ' ' +
            entry.name;
        if (deck.lastDisplayText !== text + '|' + status + timeLabel) {
            deck.lastDisplayText = text + '|' + status + timeLabel;
            videoStatus.replaceChildren();
            let titleElement = document.createElement('span'),
                statusElement = document.createElement('span');
            titleElement.textContent = text;
            statusElement.textContent = status + ' ' + timeLabel;
            videoStatus.append(titleElement, statusElement);
        }
        sliders[0].firstChild.style.left = 7 + fraction * 86 + '%';
        sliders[0].setAttribute('aria-valuemax', deck.duration);
        updateRange(sliders[0], deck.currentTime, timeLabel);
        select('#videoTap').dataset.playing = String(
            deck.isPlaying && deck.media.readyState >= 2,
        );
        select('#videoHint').textContent = deck.error
            ? '> ' + t(deck.error)
            : deck.isPlaying
              ? t('loading')
              : deck.currentTime
                ? '▶  ' + t('resume')
                : '▶  ' + t('play');
    } else {
        deck.led.classList.toggle('on', deck.isPlaying || deck.isDragging);
        const delta = deck.currentTime - deck.jogTime;
        if (deck.isPlaying && !deck.isDragging && deck.pendingTime === null &&
            !deck.media.seeking && delta >= 0 && delta < 1.5)
            deck.jogAngle += delta * 90;
        deck.jogTime = deck.currentTime;
        deck.discImage.style.transform = 'rotate(' + deck.jogAngle + 'deg)';
        deck.jog.setAttribute('aria-valuemax', deck.duration);
        updateRange(deck.jog, deck.currentTime, timeLabel);
        const entry = currentItem(deck);
        const fields = [
            '> ' +
                (playlists[deck.index].length > 1
                    ? String(deck.trackIndex + 1).padStart(2, '0') +
                      '/' +
                      playlists[deck.index].length +
                      ' '
                    : '') +
                entry.name,
            status,
            timeLabel,
        ];
        deck.displayFields[0].title = entry.name;
        setMarqueeText(deck.titleWindow, fields[0]);
        fields.slice(1).forEach((textValue, index) => {
            const fieldIndex = index + 1;
            if (deck.displayFields[fieldIndex].textContent !== textValue)
                deck.displayFields[fieldIndex].textContent = textValue;
        });
        drawWaveform(deck.waveformContext, entry, fraction);
    }
    document.dispatchEvent(new CustomEvent('deck-rendered', { detail: { deck, status, timeLabel, fraction } }));
}
