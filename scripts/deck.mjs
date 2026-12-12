import { build } from "esbuild";

export async function bundleDeck(entry = "src/deck.js") {
  const result = await build({
    entryPoints: [entry],
    bundle: true,
    format: "esm",
    minify: true,
    write: false,
    external: ["./content.js"],
    legalComments: "inline",
  });
  return result.outputFiles[0].contents;
}
