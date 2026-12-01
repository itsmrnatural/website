Fonts for the Open Graph image (pages/api/og.jsx). Satori reads TTF/OTF/WOFF, not woff2, so
these are static instances (Karla 500 and 700, JetBrains Mono 400) cut from the self-hosted
variable fonts in src/fonts with fontTools (`fontTools.varLib.instancer`). Both families are
SIL OFL 1.1; their licences are alongside. Regenerate them if src/fonts changes.
