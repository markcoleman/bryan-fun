import { build } from "esbuild";

export async function bundleDeck() {
  const result = await build({
    entryPoints: ["src/deck.js"],
    bundle: true,
    format: "esm",
    minify: true,
    write: false,
    external: ["./content.js"],
    legalComments: "inline",
  });
  return result.outputFiles[0].contents;
}
