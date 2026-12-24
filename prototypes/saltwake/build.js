// Inlines the stylesheet and scripts into one file that plays with no network: node build.js
const fs = require('fs'),
  path = require('path'),
  rd = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const html = rd('index.html')
  .replace(/<link[^>]+href="style\.css"[^>]*>/, () => `<style>${rd('style.css')}</style>`)
  .replace(/<script src="(js\/[^"]+)"><\/script>/g, (_, f) => `<script>${rd(f).replace(/<\/script/g, '<\\/script')}</script>`);
if (/src="js\/|href="style/.test(html)) throw new Error('something was not inlined');
fs.writeFileSync(path.join(__dirname, 'saltwake-offline.html'), html);
console.log('saltwake-offline.html', ((html.length / 1024) | 0) + ' KB');
