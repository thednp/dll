# Double Lazy Load

[![Coverage Status](https://coveralls.io/repos/github/thednp/dll/badge.svg)](https://coveralls.io/github/thednp/dll)
[![ci](https://github.com/thednp/dll/actions/workflows/ci.yml/badge.svg)](https://github.com/thednp/dll/actions/workflows/ci.yml)
[![NPM Version](https://img.shields.io/npm/v/@thednp/dll.svg)](https://www.npmjs.com/package/@thednp/dll)
[![NPM Downloads](https://img.shields.io/npm/dm/@thednp/dll.svg)](http://npm-stat.com/charts.html?package=@thednp/dll)
[![jsDeliver](https://data.jsdelivr.com/v1/package/npm/@thednp/dll/badge)](https://www.jsdelivr.com/package/npm/@thednp/dll)

Double Lazy Load for videos, images and background images. Sourced with Typescript.

# Demo

Right [here](https://thednp.github.io/dll). Also provides some tips on how to use.

## Install

```sh
npm install @thednp/dll
pnpm add @thednp/dll
bun add @thednp/dll
vp add @thednp/dll
```

The package is **ESM-only** — there is no CommonJS build or `require` export. If you are migrating from an older release, switch `require("@thednp/dll")` to `import DLL from "@thednp/dll"`. DLL is a browser library: its dependency `@thednp/shorty` touches `document` at import time, so import it on the client only (e.g. dynamic `import()` in SSR frameworks).

For plain browser-global usage, `dist/index.js` is a self-contained IIFE bundle exposing the `DLL` global (all dependencies bundled):

```html
<script src="https://cdn.jsdelivr.net/npm/@thednp/dll/dist/index.js"></script>
<script>
  DLL(".lazy-container", () => console.log("all loaded"));
</script>
```

# Base syntax

```js
import DLL from "@thednp/dll";

DLL("selector", callback);
```

# What it does

- Integrates nicely into your projects and provides build tools
- Do lazy loading for an element that is subject to lazy load via `data-src`, or
- Do to all child items of a given element
- Do <code>backgroundImage</code> to elements other than <code>&lt;img&gt;</code> if they have <code>data-src</code> attribute.
- Do callback when load event is triggered for one element, or for the last child element of a given parent.
- Do lazy loading for `<video>` elements having `<source>` with `data-src` attribute
- Do lazy load for all items having <code>data-src</code> attribute.

# Works with

Any valid CSS selector, or a target `Element`. The target is required —
calling `DLL()` without one does nothing.

```js
import DLL from "@thednp/dll";

// lazy loads an element with a given class and it's children if any have data-src
DLL(".uniqueClassName", callBack);

// lazy loads an element with a given ID and it's children if any have data-src
DLL("#uniqueID", callBack);

// lazy loads any items with data-src from the entire page
DLL(document.body, callBack);
```

## How targets are resolved

For the given target element, in order:

1. the element itself, when it carries `data-src`;
2. all descendant elements with `data-src`;
3. both of the above, when both apply;
4. if neither matches anywhere at or under the target, all `data-src` elements in the document.

`<img>` and `<source>` elements get their `src` set once a detached probe element finishes loading; any other element gets `background-image` applied instead. The optional callback fires once the last matched element has loaded.

If you want to lazy load on scroll, with [isElementInViewport](https://github.com/thednp/shorty/blob/master/src/is/isElementInViewport.ts) you can do:

```js
// your target element
var el = document.getElementById("myItem");

// the callback
function callback() {
  //do some stuff when loading finished
}

// the scroll eventHandler
function scrollHandler() {
  if (isElementInViewport(el)) {
    DLL(el, callback);
  }
  window.removeEventListener("scroll", scrollHandler, false);
}
window.addEventListener("scroll", scrollHandler, false);
```

# A nasty example

Lazy load a parent `<div id="myElement" data-src="..image.png">` with many elements inside subject to dll.js object:

```js
DLL(document.getElementById("myElement"), callback);
function callback() {
  console.log("I just finished lazy loading the last element for #myElement");
}
```

# Development

This project uses [Vite+](https://viteplus.dev/guide/) (`vp`) for installs, checks, tests, and builds:

```sh
vp install   # install dependencies
vp check     # format + lint + type check
vp test      # run the happy-dom test suite (100% coverage)
vp pack      # build dist/ (and refresh docs/assets/js via `vp run build`)
```

The tests run in happy-dom, which never fires `load` for probe images, so the suite captures the detached probe elements `loadMedia` creates and dispatches `load`/`loadstart` on them manually — see `test/dll.test.ts`.

# License

[MIT License](https://github.com/thednp/dll/blob/master/LICENSE)
