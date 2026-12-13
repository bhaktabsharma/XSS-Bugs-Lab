# Vendored assets

`vue.global.js` is Vue 3's official "global build" (includes the runtime
template compiler), vendored locally so the FW3 lab works fully offline with
no CDN dependency. This is Vue's own officially-supported way to use Vue via
a plain `<script>` tag for demos/learning — not a hack.

Sourced from `node_modules/vue/dist/vue.global.js` (Vue 3.5.40) at build
time. `vue` itself is intentionally NOT a runtime dependency of this
project — only this one static file is needed. To update it, temporarily
`npm install vue`, copy `node_modules/vue/dist/vue.global.js` here, then
`npm uninstall vue` again.
