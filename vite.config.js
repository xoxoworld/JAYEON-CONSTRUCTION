import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import fs from 'node:fs';

const root = import.meta.dirname;

// <!-- @include header.html --> → partials/header.html 내용으로 치환
const htmlInclude = () => ({
  name: 'html-include',
  transformIndexHtml: {
    order: 'pre',
    handler(html) {
      return html.replace(/<!--\s*@include\s+([\w./-]+)\s*-->/g, (_, file) =>
        fs.readFileSync(resolve(root, 'partials', file), 'utf8'),
      );
    },
  },
  handleHotUpdate({ file, server }) {
    if (file.includes('partials')) server.ws.send({ type: 'full-reload' });
  },
});

// 페이지 목록 (페이지 추가하면 여기도 추가)
const pages = {
  main: 'index.html',
  company: 'company/index.html',
  location: 'company/location.html',
  business: 'business/index.html',
  portfolio: 'portfolio/index.html',
  contact: 'contact/index.html',
  faq: 'contact/faq.html',
  guide: 'guide/index.html',
};

export default defineConfig({
  plugins: [htmlInclude()],
  css: {
    preprocessorOptions: {
      scss: { api: 'modern-compiler' },
    },
  },
  build: {
    rollupOptions: {
      input: Object.fromEntries(
        Object.entries(pages).map(([k, v]) => [k, resolve(root, v)]),
      ),
    },
  },
});
