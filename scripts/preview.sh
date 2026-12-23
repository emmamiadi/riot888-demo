#!/bin/sh
# Bundles the real source into one HTML file. Needs esbuild and React installed.
set -e
T=$(mktemp -d)
${ESBUILD:-npx esbuild} src/main.jsx --bundle --minify --jsx=automatic --define:process.env.NODE_ENV='"production"' --loader:.jpg=dataurl --loader:.webp=dataurl --outfile=$T/app.js
node -e '
const fs=require("fs"),d=process.argv[1];
const head=fs.readFileSync("index.html","utf8").split("</head>")[0];
fs.writeFileSync("preview.html",head+"<style>"+fs.readFileSync(d+"/app.css","utf8")+"</style></head><body><div id=\"root\"></div><script>"+fs.readFileSync(d+"/app.js","utf8").replace(/<\/script/g,"<\\/script")+"</script></body></html>")' $T
