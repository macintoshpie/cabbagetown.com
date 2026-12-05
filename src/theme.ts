// Font sets and palettes to try on the live site. The first of each is the chosen look and the site's default. Each is a block of CSS variables in theme.css,
// switched by data-font / data-pal on <html>. This is a design tool, not a visitor feature.
export const FONTS = [
  { id: 'slab', name: 'Mill slab', note: 'Besley + Libre Franklin', head: "'Besley'" },
  { id: 'original', name: 'Grotesque', note: 'Bricolage Grotesque + Figtree', head: "'Bricolage Grotesque'" },
  { id: 'news', name: 'Old newspaper', note: 'Gloock + Source Serif 4', head: "'Gloock'" },
  { id: 'poster', name: 'Gig poster', note: 'Anton + Archivo', head: "'Anton'" },
  { id: 'soft', name: 'Soft serif', note: 'Fraunces + Figtree', head: "'Fraunces'" },
  { id: 'seventies', name: 'Seventies', note: 'Caprasimo + Figtree', head: "'Caprasimo'" },
]
// swatches: calendar, paper, project, plain, today/dark, accent
export const PALETTES = [
  { id: 'brick', name: 'Brick and kudzu', sw: ['#b5d39a', '#efc15a', '#d98566', '#ece4d4', '#2d5a36'] },
  { id: 'original', name: 'Pastel', sw: ['#c6e9b8', '#ffd84d', '#f3a68b', '#f1f2ee', '#1f5c3c'] },
  { id: 'gold', name: 'Logo gold', sw: ['#eedcab', '#d9a441', '#e6b79c', '#f1ece2', '#4a3413'] },
  { id: 'mural', name: 'Mural', sw: ['#86dcc8', '#ffd23f', '#ff8a73', '#eeeeea', '#22358f'] },
  { id: 'newsprint', name: 'Newsprint', sw: ['#e4dfd2', '#dcd6c6', '#e4dfd2', '#ece8de', '#1c1c1a'] },
]
