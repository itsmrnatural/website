Fonts for the Open Graph image (pages/api/og.jsx). Satori reads TTF/OTF/WOFF, not woff2, so
these are static instances (Karla 500 and 700, Lilex 400). Karla is cut from the self-hosted
variable fonts in src/fonts with fontTools (`fontTools.varLib.instancer`); Lilex 400 comes from
`@fontsource/lilex` 5.3.0. Both families are SIL OFL 1.1; their licences are alongside.
Regenerate them if src/fonts changes.
