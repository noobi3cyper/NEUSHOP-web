import type { CSSProperties } from 'react';
const paths: Record<string, string> = {
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0z M4 21v-2a8 8 0 0 1 16 0v2',
  heart: 'M12 21L4.5 13.5C-1 8 6 1 12 7c6-6 13 1 7.5 6.5L12 21z',
  close: 'M6 6l12 12 M18 6L6 18',
  down: 'M6 9l6 6 6-6',
  menu: 'M3 6h18 M3 12h18 M3 18h18',
  home: 'M3 11l9-8 9 8 M5 10v11h14V10 M9 21v-7h6v7',
  bag: 'M5 8h14l1 13H4L5 8z M8 9V6a4 4 0 0 1 8 0v3',
  search: 'M21 21l-5-5 M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0z',
  arrow: 'M4 12h15 M13 6l6 6-6 6',
  back: 'M20 12H5 M11 6l-6 6 6 6',
  plus: 'M12 5v14 M5 12h14',
  minus: 'M5 12h14',
  grid: 'M3 3h8v8H3z M14 3h7v8h-7z M3 14h8v7H3z M14 14h7v7h-7z',
  settings: 'M4 7h16 M4 17h16 M8 4v6 M16 14v6',
  trash: 'M4 7h16 M9 7V4h6v3 M7 7l1 14h8l1-14 M10 11v6 M14 11v6',
  check: 'M4 12l5 5L20 6',
  box: 'M3 7l9-5 9 5v10l-9 5-9-5V7z M3 7l9 5 9-5 M12 12v10',
  edit: 'M4 20l5-1 11-11-4-4L5 15l-1 5z M13 7l4 4'
};
export function Icon({ name, size = 20, style }: { name: string; size?: number; style?: CSSProperties }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={style}>
    <path d={paths[name] || ''}/>
  </svg>;
}
export function Brand() {
  return <span className="brand">
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 40 40" width="32" height="32" fill="none">
        <path d="M7 31V9h6l14 15V9h6v22h-6L13 16v15z" fill="currentColor"/>
        <path d="M7 9h6l14 15v7L7 9z" fill="#a9c2ff"/>
      </svg>
    </span>
    <span>NEU<span className="brand-shop">SHOP</span><small>CAMPUS STORE</small></span>
  </span>;
}
