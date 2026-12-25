// RENDER: riflette lo stato nei display, nelle icone, nei LED e nei dischi.
// Non decide quale contenuto riprodurre: legge lo stato e aggiorna solo l’aspetto.
import { mediaCatalog } from '../config/catalog.js';
import { select, iconPath, formatTime, clamp, updateRange } from './dom.js';
import { deckLabels, playlists, videoStatus, sliders, currentItem } from './state.js';
export function renderDeck(deck) {
    const iconState = deck.index * 7 + 3 - (deck.isPlaying ? 1 : 0),
        playButton = deck.buttons[2];
    if (deck.lastIconState !== iconState) {
        deck.lastIconState = iconState;
        deck.playIcon.src = iconPath(deck.isPlaying ? 'PAUSE' : 'PLAY');
        playButton.classList.toggle('on', deck.isPlaying);
        playButton.title =
            deckLabels[deck.index] + ' · ' + (deck.isPlaying ? 'Pausa' : 'Riproduci');
        playButton.setAttribute('aria-label', playButton.title);
    }
    const status =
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
            ? '>' + deck.error
            : deck.isPlaying
              ? 'CARICAMENTO...'
              : deck.currentTime
                ? '▶  RIPRENDI'
                : '▶  RIPRODUCI';
    } else {
        deck.led.classList.toggle('on', deck.isPlaying || deck.isDragging);
        deck.discImage.style.transform = 'rotate(' + deck.currentTime * 90 + 'deg)';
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
        fields.forEach((textValue, fieldIndex) => {
            if (deck.displayFields[fieldIndex].textContent !== textValue)
                deck.displayFields[fieldIndex].textContent = textValue;
        });
        const context = deck.waveformContext;
        context.clearRect(0, 0, 280, 32);
        if (entry.peaks?.length) {
            entry.peaks.forEach((amplitude, index) => {
                let height = Math.max(2, Math.round(amplitude * 30));
                context.fillStyle =
                    index / entry.peaks.length < fraction ? 'white' : '#8a8a8a';
                context.fillRect(
                    (index * 280) / entry.peaks.length,
                    16 - height / 2,
                    Math.max(1, 280 / entry.peaks.length - 0.4),
                    height,
                );
            });
        } else {
            context.fillStyle = '#777';
            context.fillRect(0, 14, 280, 4);
            context.fillStyle = '#fff';
            context.fillRect(0, 12, 280 * fraction, 8);
        }
        context.fillStyle = '#fff';
        context.fillRect(~~(fraction * 276), 0, 3, 32);
    }
}
