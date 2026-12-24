// PROTOTYPE - NOT FOR PRODUCTION
// Inlines the fonts, styles and scripts into one file that plays with no network: node build.js
const fs = require('fs'),
  path = require('path'),
  at = f => path.join(__dirname, f),
  rd = f => fs.readFileSync(at(f), 'utf8');
const fonts = rd('fonts.css').replace(/url\(([^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${fs.readFileSync(at(f)).toString('base64')})`);
const html = rd('index.html')
  .replace(/<link[^>]+href="fonts\.css"[^>]*>/, () => `<style>${fonts}</style>`)
  .replace(/<link[^>]+href="style\.css"[^>]*>/, () => `<style>${rd('style.css')}</style>`)
  .replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>${rd(f).replace(/<\/script/g, '<\\/script')}</script>`);
if (/<script src=|<link[^>]+stylesheet/.test(html)) throw new Error('something was not inlined');
fs.writeFileSync(at('saltwake-offline.html'), html);
console.log('saltwake-offline.html', ((html.length / 1024) | 0) + ' KB');
