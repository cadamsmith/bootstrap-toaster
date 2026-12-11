# Bootstrap Toaster
Robust, plug &amp; play generator for Bootstrap 5 toasts.

> [!NOTE]
> This repository continues [PeytonRG/BootstrapToaster](https://github.com/PeytonRG/BootstrapToaster), which has been archived by its original author. Its full history is preserved here.

[![jsDelivr hits for @cadamsmith/bootstrap-toaster](https://img.shields.io/jsdelivr/npm/hm/@cadamsmith/bootstrap-toaster?label=jsDelivr)](https://www.jsdelivr.com/package/npm/@cadamsmith/bootstrap-toaster) [![jsDelivr hits for the original bootstrap-toaster](https://img.shields.io/jsdelivr/npm/hm/bootstrap-toaster?label=jsDelivr%20%28original%29)](https://www.jsdelivr.com/package/npm/bootstrap-toaster)

## Usage
Bootstrap Toaster needs Bootstrap 5's CSS and JavaScript, and Bootstrap Icons for the status icons.

### Script tag
Load the stylesheets in `<head>` and the scripts at the end of `<body>`. The toaster adds its container to the page the first time it's used, so its script can also go in `<head>`. Create toasts once `<body>` exists.
```html
<!-- In <head> -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5/dist/css/bootstrap.min.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons/font/bootstrap-icons.min.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@cadamsmith/bootstrap-toaster/dist/bootstrap-toaster.min.css">

<!-- At the end of <body> -->
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5/dist/js/bootstrap.bundle.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@cadamsmith/bootstrap-toaster/dist/bootstrap-toaster.min.js"></script>
<script>
  Toast.create({ title: "Saved", message: "Your changes were saved.", status: TOAST_STATUS.SUCCESS, timeout: 5000 });
</script>
```

Using TypeScript with the script tag? Install the package for its types and add its globals to `tsconfig.json`:
```json
{ "compilerOptions": { "types": ["@cadamsmith/bootstrap-toaster/global"] } }
```

### npm
```sh
npm install @cadamsmith/bootstrap-toaster bootstrap bootstrap-icons
```
```ts
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.min.css";
import "@cadamsmith/bootstrap-toaster/dist/bootstrap-toaster.min.css";
import { Toast, TOAST_STATUS } from "@cadamsmith/bootstrap-toaster";

Toast.create({ title: "Saved", message: "Your changes were saved.", status: TOAST_STATUS.SUCCESS, timeout: 5000 });
```

Using server-side rendering (Next.js, Nuxt, SvelteKit, Astro…)? Import the toaster in code that runs only in the browser. The toaster itself doesn't touch the page until it's used, but Bootstrap's JavaScript needs `document` as soon as it's imported.

### Working with a toast after creating it
`Toast.create()` returns a handle with the toast's `element` and a `hide()` method, so you can close a toast from code, for example once a save finishes:
```js
const saving = Toast.create({ title: "Saving", message: "Please wait…", dismissible: false });
await save();
saving.hide();
```
`hide()` also works on a toast still waiting in the queue: it's taken out and never shown.

- `classes` adds your own classes to the toast: `classes: ["bg-primary", "text-white"]`. An entry can also hold several names separated by spaces.
- `dismissible: false` leaves out the close button. A toast with no close button and no `timeout` can only be closed with `hide()`.

### Messages are HTML
`message` is inserted as HTML, so it can hold links and formatting: `message: 'Saved. <a href="/undo">Undo</a>'`. `title` is plain text.

Never put untrusted text in `message` without escaping it first. That includes anything a user typed, or data from a server or URL. Otherwise someone can inject a script into your page (cross-site scripting):
```js
// Unsafe: a username like <img src=x onerror=alert(1)> runs as code.
Toast.create({ title: "Welcome", message: `Hello ${username}` });

// Safe: put the untrusted text in the title, which is never treated as HTML.
Toast.create({ title: `Hello ${username}`, message: "Welcome back." });
```

## Backwards compatibility
Upgrades shouldn't break existing code: new features are opt-in, and breaking changes wait for a new major version.

Version numbers continue from the original package, whose major version matches the Bootstrap major version it supports: 5.x is for Bootstrap 5.

Coming from the original `bootstrap-toaster` package? Change the package name in your install command or CDN links. Files that were in `js/` and `css/` are now in `dist/`.

## Demo
The original demo page is available at [bootstraptoaster.peytongasink.dev](https://bootstraptoaster.peytongasink.dev) for you to try out the features Bootstrap Toaster has to offer. It is hosted by the original author and may not reflect changes made in this repository.

## Documentation
Documentation is available in the original [Bootstrap Toaster Wiki](https://github.com/PeytonRG/BootstrapToaster/wiki).

## Credits
Originally created by Peyton Gasink

Currently maintained by [cadamsmith](https://github.com/cadamsmith).

## License
Licensed under MIT License. For more information, refer to the `LICENSE` file within the GitHub repository.
