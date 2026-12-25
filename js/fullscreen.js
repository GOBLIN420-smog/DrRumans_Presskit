// SCHERMO INTERO: usa le API native; su alcuni browser mobili mostra istruzioni alternative.
import { select, setIcon } from './dom.js';
const fullscreenButton = select('#expand'),
    menuFullscreen = select('#mobileExpand'),
    fullscreenHelp = select('#fullscreenHelp');
const standaloneMedia = matchMedia('(display-mode: standalone)');
const isStandalone = () =>
    standaloneMedia.matches ||
    navigator.standalone === true ||
    matchMedia('(display-mode: fullscreen)').matches;
const fullscreenElement = () => document.fullscreenElement || document.webkitFullscreenElement;
const requestFullscreen =
    document.documentElement.requestFullscreen ||
    document.documentElement.webkitRequestFullscreen;
const exitFullscreen = document.exitFullscreen || document.webkitExitFullscreen;
const isAppleMobile =
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function syncFullscreen() {
    const full = !!fullscreenElement();
    const installed = isStandalone() && !full;
    for (const button of [fullscreenButton, menuFullscreen]) {
        button.hidden = installed;
        button.title = full ? 'Esci dallo schermo intero' : 'Schermo intero';
        button.setAttribute('aria-label', button.title);
        button.setAttribute('aria-pressed', String(full));
        setIcon(button, full ? 'FULLSCREEN_EXIT' : 'FULLSCREEN_ENTER');
    }
}
function showFullscreenHelp() {
    if (fullscreenHelp.open) return;
    select('#fullscreenMessage').textContent = isAppleMobile
        ? 'Su iPhone e iPad, puoi aprire la console come app, senza le barre di Safari.'
        : 'Questo browser non permette di entrare direttamente a schermo intero. Prova ad aprire la pagina come app.';
    const steps = isAppleMobile
        ? [
              'Apri questa pagina in Safari.',
              'Tocca Condividi, poi Aggiungi alla schermata Home.',
              'Se compare, abilita Apri come app web; quindi tocca Aggiungi.',
              'Apri Dr. Rumans dalla schermata Home e ruota il telefono.',
          ]
        : [
              'Apri la pagina nel browser del telefono.',
              'Dal menu, cerca Installa app o Aggiungi alla schermata Home.',
              'Apri Dr. Rumans dalla schermata Home.',
          ];
    select('#fullscreenSteps').replaceChildren(
        ...steps.map((step) => {
            const li = document.createElement('li');
            li.textContent = step;
            return li;
        }),
    );
    fullscreenHelp.showModal();
}
export async function toggleFullscreen() {
    try {
        if (fullscreenElement() && exitFullscreen) await exitFullscreen.call(document);
        else if (
            requestFullscreen &&
            (document.fullscreenEnabled || document.webkitFullscreenEnabled)
        )
            await requestFullscreen.call(document.documentElement);
        else showFullscreenHelp();
    } catch (error) {
        showFullscreenHelp();
    }
    syncFullscreen();
}
export function initializeFullscreen() {
    fullscreenButton.onclick = menuFullscreen.onclick = toggleFullscreen;
    select('#closeFullscreenHelp').onclick = () => fullscreenHelp.close();
    document.addEventListener('fullscreenchange', syncFullscreen);
    document.addEventListener('webkitfullscreenchange', syncFullscreen);
    if (standaloneMedia.addEventListener)
        standaloneMedia.addEventListener('change', syncFullscreen);
    syncFullscreen();
}
