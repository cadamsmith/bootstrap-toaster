import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        // happy-dom rather than jsdom: the library sets innerText, which jsdom doesn't implement.
        environment: "happy-dom",
        setupFiles: ["test/setup.ts"],
        projects: [
            {
                // The behaviour suites, against the TypeScript source.
                extends: true,
                test: {
                    name: "src",
                    include: ["test/**/*.test.ts"],
                    exclude: ["test/entries.test.ts", "test/real-bootstrap.test.ts", "test/css.test.ts"],
                    env: { TOASTER_TARGET: "src" },
                },
            },
            {
                // The same suites, against the built script-tag bundle CDN users load.
                extends: true,
                test: {
                    name: "bundle",
                    include: ["test/**/*.test.ts"],
                    exclude: ["test/entries.test.ts", "test/real-bootstrap.test.ts", "test/css.test.ts"],
                    env: { TOASTER_TARGET: "bundle" },
                },
            },
            {
                // And against the minified bundle, the file jsDelivr and unpkg serve.
                extends: true,
                test: {
                    name: "bundle-min",
                    include: ["test/**/*.test.ts"],
                    exclude: ["test/entries.test.ts", "test/real-bootstrap.test.ts", "test/css.test.ts"],
                    env: { TOASTER_TARGET: "bundle-min" },
                },
            },
            {
                extends: true,
                test: { name: "entries", include: ["test/entries.test.ts", "test/real-bootstrap.test.ts", "test/css.test.ts"] },
            },
        ],
    },
});
