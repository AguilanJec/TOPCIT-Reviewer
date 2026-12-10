import { copyFile, mkdir } from 'node:fs/promises';
for (const [source, files] of [
  ['pyodide', ['pyodide.mjs','pyodide.asm.mjs','pyodide.asm.wasm','pyodide-lock.json','python_stdlib.zip']],
  ['sql.js/dist', ['sql-wasm.wasm']],
]) {
  const destination = new URL('../public/runtime/', import.meta.url);
  await mkdir(destination, { recursive: true });
  for (const file of files) {
    await copyFile(new URL('../node_modules/' + source + '/' + file, import.meta.url), new URL(file, destination));
  }
}
