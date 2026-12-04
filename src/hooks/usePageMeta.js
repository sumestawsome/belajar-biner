import { useEffect } from 'react';

const DOMAIN = 'https://belajarbiner.sumestawsome.xyz';
const DEFAULT_OG_IMAGE = `${DOMAIN}/og-image.png`;
const SITE_NAME = 'Tantangan Kartu Biner 4-Bit';

export const ROUTE_META = {
  '/': {
    title: 'Tantangan Kartu Biner 4-Bit | Media Belajar Biner Interaktif SMP',
    description:
      'Media pembelajaran interaktif Informatika kelas VII SMP untuk belajar konversi bilangan biner 4-bit ke desimal lewat misi mengemas buah jambu.',
    canonical: `${DOMAIN}/`,
    robots: 'index, follow',
  },
  '/aturan': {
    title: 'Aturan Kemas Wadah Biner (8-4-2-1) | Tantangan Kartu Biner 4-Bit',
    description:
      'Pelajari aturan mengemas jambu dalam wadah Boks (8), Kantong (4), Plastik (2), dan Biji (1) sebagai dasar memahami bilangan biner 4-bit.',
    canonical: `${DOMAIN}/aturan`,
    robots: 'index, follow',
  },
  '/simulasi': {
    title: 'Simulasi Kemas Biner Bertahap | Tantangan Kartu Biner 4-Bit',
    description:
      'Amati animasi pengemasan buah jambu langkah demi langkah menjadi kode biner 4-bit untuk angka 1 hingga 8 secara interaktif.',
    canonical: `${DOMAIN}/simulasi`,
    robots: 'index, follow',
  },
  '/sandbox': {
    title: 'Ruang Simulasi Bebas Kartu Biner | Tantangan Kartu Biner 4-Bit',
    description:
      'Eksperimen menyalakan saklar kartu Boks, Kantong, Plastik, dan Biji untuk menghitung konversi biner 4-bit ke desimal secara otomatis.',
    canonical: `${DOMAIN}/sandbox`,
    robots: 'index, follow',
  },
  '/kuis': {
    title: 'Tantangan Kuis Biner 4-Bit (5 Soal) | Tantangan Kartu Biner 4-Bit',
    description:
      'Uji pemahaman konversi bilangan biner 4-bit ke desimal dan sebaliknya melalui 5 soal kuis interaktif lengkap dengan papan skor.',
    canonical: `${DOMAIN}/kuis`,
    robots: 'index, follow',
  },
  '/design-system': {
    title: 'Design System Reference | Tantangan Kartu Biner 4-Bit',
    description: 'Katalog komponen UI internal untuk pengembangan Tantangan Kartu Biner 4-Bit.',
    canonical: `${DOMAIN}/design-system`,
    robots: 'noindex, nofollow',
  },
};

function upsertMeta(key, content, isProperty = false) {
  if (!content) return;
  const attr = isProperty ? 'property' : 'name';
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href) {
  if (!href) return;
  let el = document.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

/**
 * Mengelola metadata <head> (title, description, canonical, robots, OpenGraph, Twitter)
 * secara dinamis sesuai rute yang sedang aktif.
 */
export function usePageMeta({
  title,
  description,
  canonical,
  robots = 'index, follow',
  ogImage = DEFAULT_OG_IMAGE,
}) {
  useEffect(() => {
    if (typeof document === 'undefined') return;

    if (title) {
      document.title = title;
      upsertMeta('og:title', title, true);
      upsertMeta('twitter:title', title);
    }

    if (description) {
      upsertMeta('description', description);
      upsertMeta('og:description', description, true);
      upsertMeta('twitter:description', description);
    }

    if (canonical) {
      upsertCanonical(canonical);
      upsertMeta('og:url', canonical, true);
    }

    upsertMeta('robots', robots);
    upsertMeta('og:site_name', SITE_NAME, true);
    upsertMeta('og:image', ogImage, true);
    upsertMeta('twitter:card', 'summary_large_image');
    upsertMeta('twitter:image', ogImage);
  }, [title, description, canonical, robots, ogImage]);
}
