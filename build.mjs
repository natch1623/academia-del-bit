import {build} from "esbuild";

await build({
  entryPoints: ["src/arcade.jsx"],
  outfile: "dist/arcade-react.js",
  bundle: true,
  minify: true,
  format: "iife",
  jsx: "automatic",
  charset: "utf8",
  target: ["es2022"],
  define: {"process.env.NODE_ENV": '"production"'},
  legalComments: "inline",
});
