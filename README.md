# Dr. Rumans — Afterhours

**Interactive electronic press kit for DJ and producer Dr. Rumans.**

[Visit the live press kit](https://goblin420-smog.github.io/DrRumans_Presskit/)

Afterhours presents the artist's music, live sets, videos and photography through an illustrated DJ console. The experience combines original hand-drawn interface artwork with functional media controls, treating the press kit as an interactive instrument rather than a conventional portfolio page.

## Features

- Two independent audio decks with track selection, time seeking, rotating jog wheels, waveform displays and continuously scrolling track titles.
- Central video player with transport controls and a draggable timeline, plus expanded audio and video players.
- Interactive photo gallery with full-size image viewing.
- Original hand-drawn typography, interface frames and language flags created in Procreate.
- Interface available in Italian, English, Spanish and Romanian, with saved language selection.
- Artist information, booking panel and external platform links.
- Client-side ZIP generation for the downloadable press kit.
- Responsive, landscape-oriented layout with mouse, touch and keyboard controls.

## Technical overview

The application is a static website built with HTML5, CSS and vanilla JavaScript (ES modules). Raster assets created in Procreate form the console's visual layers. The original lettering is embedded as a TrueType font; the drawn interface frames are independently styled in CSS. Native browser media APIs handle playback, while JavaScript synchronizes the interface, transport state and visual feedback.

No framework, package installation, backend or build step is required. The site is deployed using GitHub Pages.

## Getting started

Clone the repository and start a local HTTP server from the project directory (requires Git and Python 3):

```sh
git clone https://github.com/GOBLIN420-smog/DrRumans_Presskit.git
cd DrRumans_Presskit
python -m http.server 8781 --bind 127.0.0.1
```

Open [http://127.0.0.1:8781](http://127.0.0.1:8781) in a browser. On Windows, `Avvia_Laboratorio.bat` provides an equivalent shortcut.

## Project structure

```text
.
├── index.html              # Application entry point
├── art/                    # Console artwork, controls and icons
├── media/                  # Audio, video, photographs and textures
├── config/
│   ├── catalog.js          # Media catalog and metadata
│   └── layout.js           # Control coordinates and display masks
├── css/                    # Styling, visual effects and responsive layout
└── js/                     # Modular application logic
    ├── main.js             # Initialization
    ├── state.js            # Player and application state
    ├── playback.js         # Playback and seeking
    ├── controls.js         # Console controls and jog wheels
    ├── interaction.js      # Input and transport actions
    ├── render.js           # Display and visual updates
    ├── gallery.js          # Photo navigation and viewer
    ├── menu.js             # Artist panels and links
    └── archive.js          # Downloadable press kit generation
```

## Development and deployment

Media entries are defined in `config/catalog.js`; artwork geometry and display masks are maintained in `config/layout.js`. Keep asset paths and file names case-sensitive to ensure compatibility with the deployed site.

Test changes locally before committing and pushing to `main`. GitHub Pages publishes the repository root automatically using `.nojekyll`. Verify the live deployment after changes to media, layout or interaction logic.

## Compatibility

The interface is designed for desktop browsers and landscape-oriented mobile use. Mobile fullscreen behavior depends on browser and operating-system support. Playback, seeking, gallery navigation and menu interactions have been tested in a desktop browser; responsive layouts have also been checked using simulated mobile viewports. Physical-device testing of this deployment remains pending.

## Rights and usage

The public repository makes the project available for inspection. It does not imply permission to redistribute or reuse the artist's recordings, photographs, videos or interface artwork. For reuse, obtain authorization from the relevant rights holders.
