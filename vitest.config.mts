import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        // happy-dom rather than jsdom: the library sets innerText, which jsdom doesn't implement.
        environment: "happy-dom",
        include: ["test/**/*.test.ts"],
    },
});
