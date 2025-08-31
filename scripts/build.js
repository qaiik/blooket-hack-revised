import esbuild from 'esbuild'
import { sync } from 'glob';
import path from 'node:path'
import { promises as fs} from 'node:fs'
import jsConfuserPlugin from './js-confuser-plugin.js';

const SRC_DIR = "src";
const DIST_DIR = "dist";
const LIB_DIR = path.join(SRC_DIR, "lib");

const files = sync(`${SRC_DIR}/**/*.js`).filter(f => !f.startsWith(LIB_DIR));

(async () => {
    for (const file of files) {
        const relativePath = path.relative(SRC_DIR, file);
        const outFile = path.join(DIST_DIR, relativePath);

        const result = await esbuild.build({
            entryPoints: [file],
            bundle: true,
            write: false,
            minify: true,
            format: "iife",
            platform: "browser",
            target: ["es2017"],
            plugins: [
                jsConfuserPlugin({
                    target: "browser",
                    preset: "medium",
                })
            ]
        });

        // Ensure output directory exists
        await fs.mkdir(path.dirname(outFile), { recursive: true });
        await fs.writeFile(outFile, result.outputFiles[0].text, "utf8");

        console.log(`Built and obfuscated: ${file} -> ${outFile}`);
    }
})();

