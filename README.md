# Bootstrap Toaster
Robust, plug &amp; play generator for Bootstrap toasts. Supports Bootstrap 4 and Bootstrap 5.

> [!NOTE]
> This repository continues [PeytonRG/BootstrapToaster](https://github.com/PeytonRG/BootstrapToaster), which has been archived by its original author. Its full history is preserved here.

[![jsDelivr hits for @cadamsmith/bootstrap-toaster](https://img.shields.io/jsdelivr/npm/hm/@cadamsmith/bootstrap-toaster?label=jsDelivr)](https://www.jsdelivr.com/package/npm/@cadamsmith/bootstrap-toaster) [![jsDelivr hits for the original bootstrap-toaster](https://img.shields.io/jsdelivr/npm/hm/bootstrap-toaster?label=jsDelivr%20%28original%29)](https://www.jsdelivr.com/package/npm/bootstrap-toaster)

## Usage
Bootstrap Toaster needs Bootstrap 5's CSS and JavaScript, and Bootstrap Icons for the status icons.

### Script tag
Load the stylesheets in `<head>`. Load the scripts at the end of `<body>`: the toaster adds its container to the page as soon as it runs.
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

## Demo
The original demo page is available at [bootstraptoaster.peytongasink.dev](https://bootstraptoaster.peytongasink.dev) for you to try out the features Bootstrap Toaster has to offer. It is hosted by the original author and may not reflect changes made in this repository.

## Documentation
Documentation is available in the original [Bootstrap Toaster Wiki](https://github.com/PeytonRG/BootstrapToaster/wiki).

## Credits
Originally created by Peyton Gasink

Currently maintained by [cadamsmith](https://github.com/cadamsmith).

## License
Licensed under MIT License. For more information, refer to the `LICENSE` file within the GitHub repository.
