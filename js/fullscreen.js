// SCHERMO INTERO: usa le API native; su alcuni browser mobili mostra istruzioni alternative.
import { select, setIcon } from './dom.js';
import { t } from './i18n.js';
const menuFullscreen = select('#mobileExpand'),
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
    for (const button of [menuFullscreen]) {
        button.hidden = installed;
        button.title = t(full ? 'exitFullscreen' : 'fullscreen');
        button.setAttribute('aria-label', button.title);
        button.setAttribute('aria-pressed', String(full));
        setIcon(button, full ? 'FULLSCREEN_EXIT' : 'FULLSCREEN_ENTER');
    }
}
function showFullscreenHelp() {
    if (fullscreenHelp.open) return;
    select('#fullscreenMessage').textContent = t(isAppleMobile ? 'appleHelp' : 'browserHelp');
    const steps = isAppleMobile
        ? ['appleStep1', 'appleStep2', 'appleStep3', 'appleStep4']
        : ['browserStep1', 'browserStep2', 'browserStep3'];
    select('#fullscreenSteps').replaceChildren(
        ...steps.map((step) => {
            const li = document.createElement('li');
            li.textContent = t(step);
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
    menuFullscreen.onclick = toggleFullscreen;
    select('#closeFullscreenHelp').onclick = () => fullscreenHelp.close();
    document.addEventListener('fullscreenchange', syncFullscreen);
    document.addEventListener('webkitfullscreenchange', syncFullscreen);
    document.addEventListener('presskit-language', syncFullscreen);
    if (standaloneMedia.addEventListener)
        standaloneMedia.addEventListener('change', syncFullscreen);
    syncFullscreen();
}
