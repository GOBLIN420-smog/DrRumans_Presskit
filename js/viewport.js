// INQUADRATURA: vista dei deck, swipe del banco e invito a ruotare il telefono.
import { select, clamp } from './dom.js';
import { rig } from './state.js';
let viewIndex = 1;
function setView(requestedView) {
    viewIndex = requestedView;
    rig.style.setProperty('--pos', ['-18%', '-49.82%', '-82.1%', '-50%'][requestedView]);
    rig.style.setProperty('--zoom', ['318vw', '261vw', '318vw', '100vw'][requestedView]);
    document
        .querySelectorAll('#nav [data-p]')
        .forEach((button, index) =>
            button.setAttribute('aria-pressed', requestedView === index),
        );
}
export function initializeViewport() {
    document
        .querySelectorAll('#nav [data-p]')
        .forEach((button, requestedView) => (button.onclick = () => setView(requestedView)));
    setView(innerWidth > 680 ? 3 : 1);
    let swipeStart;
    rig.addEventListener('pointerdown', (event) => {
        if (event.target === rig) swipeStart = [event.clientX, event.clientY, event.pointerId];
    });
    rig.addEventListener('pointerup', (event) => {
        if (
            swipeStart &&
            event.pointerId === swipeStart[2] &&
            Math.abs(event.clientX - swipeStart[0]) > 50 &&
            Math.abs(event.clientY - swipeStart[1]) < 70
        )
            setView(clamp(viewIndex + (event.clientX < swipeStart[0] ? 1 : -1), 0, 2));
        swipeStart = null;
    });
    rig.addEventListener('focusin', (event) => {
        if (
            viewIndex === 3 ||
            !event.target.matches(':focus-visible') ||
            getComputedStyle(select('#nav')).display === 'none'
        )
            return;
        const control = event.target.closest('.key,.jog');
        setView(
            !control ? 1 : control.id.includes('A') ? 0 : control.id.includes('B') ? 2 : 1,
        );
    });
    (() => {
        const portrait = matchMedia('(orientation: portrait) and (max-width:600px)');
        const landscape = matchMedia(
            '(orientation: landscape) and (max-height:600px) and (max-width:1366px)',
        );
        const notice = document.getElementById('rotateNotice'),
            proceed = document.getElementById('continuePortrait');
        const board = document.getElementById('rig'),
            nav = document.getElementById('nav');
        let bypass = false;
        function update() {
            if (!portrait.matches) bypass = false;
            const show = portrait.matches && !bypass;
            notice.hidden = !show;
            board.inert = nav.inert = show;
            if (show) {
                setView(1);
                proceed.focus({ preventScroll: true });
            } else if (landscape.matches) setView(3);
            else if (portrait.matches) setView(1);
        }
        proceed.addEventListener('click', () => {
            bypass = true;
            update();
            document.getElementById('V2').focus({ preventScroll: true });
        });
        for (const query of [portrait, landscape]) {
            if (query.addEventListener) query.addEventListener('change', update);
            else query.addListener(update);
        }
        update();
    })();
}
