import jsconfuser from 'js-confuser';
import { promises as fs} from 'node:fs'

/** @type {import('esbuild').Plugin} */
export default function jsConfuserPlugin(options = {}) {
    return {
        name: "jsconfuser",
        setup(build) {
            // Intercept JS files being loaded by esbuild
            build.onLoad({ filter: /\.js$/ }, async (args) => {
                if (args.path.includes('lib/')) return;
                const source = await fs.readFile(args.path, "utf8");
                const obfuscated = await jsconfuser.obfuscate(source, options);
                return {
                    contents: obfuscated.code,
                    loader: "js",
                };
            });
        }
    };
}
