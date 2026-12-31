export const IMAGES = [
  { id: 'photo-1515879218367-8466d910aaa4', title: 'Code in motion', sub: 'Source code & editor', alt: 'Laptop dengan kode di layar' },
  { id: 'photo-1498050108023-c5249f4df085', title: 'Developer desk', sub: 'Workspace inspiration', alt: 'Laptop di meja kerja' },
  { id: 'photo-1461749280684-dccba630e2f6', title: 'Build something', sub: 'Web development', alt: 'Layar monitor berisi source code' },
  { id: 'photo-1518770660439-4636190af475', title: 'Digital systems', sub: 'Hardware & teknologi', alt: 'Visual coding' },
  { id: 'photo-1555066931-4365d14bab8c', title: 'Syntax & structure', sub: 'Detail pemrograman', alt: 'Kode pemrograman di layar' },
];
export const imgUrl = (im, w = 720) => `https://images.unsplash.com/${im.id}?auto=format&fit=crop&w=${w}&q=80`;
export const THEMES = [
  { id: 'dark-minimalist', name: 'Dark Minimalist', short: 'Dark' },
  { id: 'glassmorphism', name: 'Glassmorphism', short: 'Glass' },
  { id: 'neobrutalism', name: 'Neo-brutalism', short: 'Brutal' },
];
