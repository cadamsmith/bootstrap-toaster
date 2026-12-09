// Type-checks the packed npm package the way a TypeScript user would consume it.
//
// Packs the package, unpacks it into node_modules of a temporary project, and
// compiles small files that use each entry point under both "bundler" and
// "nodenext" module resolution. This catches what the repo's own type check
// can't: missing files in the package, a broken exports map, and declaration
// files that only resolve under one resolution mode.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const tsc = join(root, "node_modules", "typescript", "bin", "tsc");
const work = mkdtempSync(join(tmpdir(), "bootstrap-toaster-check-"));

const files = {
    "package.json": JSON.stringify({ name: "consumer", private: true, type: "module" }),
    // ES module entry
    "module.ts": `
        import { Toast, TOAST_STATUS, type IToastOptions } from "@cadamsmith/bootstrap-toaster";
        const options: IToastOptions = { title: "Hi", message: "There", status: TOAST_STATUS.INFO };
        Toast.create(options);
    `,
    // Script-tag globals, enabled through tsconfig "types"
    "globals.ts": `
        Toast.create({ title: "Hi", message: "There", status: TOAST_STATUS.SUCCESS });
        const status: TOAST_STATUS = TOAST_STATUS.DANGER;
        export {};
    `,
    // Script-tag globals, enabled through a reference directive
    "reference.ts": `
        /// <reference types="@cadamsmith/bootstrap-toaster/global" />
        Toast.configure({ placement: TOAST_PLACEMENT.BOTTOM_LEFT });
        export {};
    `,
};

const checks = [
    { file: "module.ts", types: [] },
    { file: "globals.ts", types: ["@cadamsmith/bootstrap-toaster/global"] },
    { file: "reference.ts", types: [] },
];

let failed = false;
try {
    const pkgDir = join(work, "node_modules", "@cadamsmith", "bootstrap-toaster");
    mkdirSync(pkgDir, { recursive: true });
    const tarball = JSON.parse(
        execFileSync("npm", ["pack", "--json", "--ignore-scripts", "--pack-destination", work], { cwd: root }),
    )[0].filename;
    execFileSync("tar", ["-xzf", join(work, tarball), "-C", pkgDir, "--strip-components=1"]);
    for (const [name, content] of Object.entries(files)) writeFileSync(join(work, name), content);

    for (const resolution of ["bundler", "nodenext"]) {
        for (const { file, types } of checks) {
            const args = [
                tsc, "--noEmit", "--strict", "--lib", "es2017,dom",
                "--module", resolution === "bundler" ? "esnext" : "nodenext",
                "--moduleResolution", resolution,
                "--types", types.join(","),
                file,
            ];
            try {
                execFileSync(process.execPath, args, { cwd: work, stdio: "pipe" });
                console.log(`ok    ${resolution.padEnd(8)} ${file}`);
            } catch (error) {
                failed = true;
                console.log(`FAIL  ${resolution.padEnd(8)} ${file}\n${error.stdout}`);
            }
        }
    }
} finally {
    rmSync(work, { recursive: true, force: true });
}

if (failed) process.exit(1);
