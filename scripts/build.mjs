// Builds dist/: the ES module (index.js), the script-tag bundles
// (bootstrap-toaster.js and .min.js) and the stylesheet (bootstrap-toaster.css
// and .min.css). Module type declarations come from tsc; the hand-written
// global ones for the script-tag build are copied as they are.
import { build } from "esbuild";
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";

const { version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));

// The MIT license asks for the copyright notice in every copy, minified ones included.
const banner = `/*!
 * Bootstrap Toaster v${version}
 * Copyright (c) 2021 Peyton Gasink
 * Copyright (c) 2026 cadamsmith
 * Distributed under MIT License.
 */`;

const shared = {
    bundle: true,
    target: "es2015",
    sourcemap: true,
    banner: { js: banner, css: banner },
    logLevel: "info",
};

await Promise.all([
    build({
        ...shared,
        entryPoints: ["src/index.ts"],
        outfile: "dist/index.js",
        format: "esm",
        external: ["bootstrap"],
    }),
    build({
        ...shared,
        entryPoints: ["src/browser.ts"],
        outfile: "dist/bootstrap-toaster.js",
        format: "iife",
    }),
    build({
        ...shared,
        entryPoints: ["src/browser.ts"],
        outfile: "dist/bootstrap-toaster.min.js",
        format: "iife",
        minify: true,
    }),
    build({
        ...shared,
        entryPoints: ["src/bootstrap-toaster.css"],
        outfile: "dist/bootstrap-toaster.css",
    }),
    build({
        ...shared,
        entryPoints: ["src/bootstrap-toaster.css"],
        outfile: "dist/bootstrap-toaster.min.css",
        minify: true,
    }),
]);

mkdirSync("dist", { recursive: true });
copyFileSync("src/global.d.ts", "dist/global.d.ts");
