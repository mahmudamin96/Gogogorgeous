const paths = {
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>, heart: <path d="M12 20s-7.5-4.6-9.2-9A5 5 0 0 1 12 6.600 5 5 0 0 1 21.200 11C19.500 15.400 12 20 12 20Z" />,
  bag: <><path d="M5 8h14l1 12H4L5 8Z" /><path d="M9 10V7a3 3 0 0 1 6 0v3" /></>, user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c.6-4.200 3.800-6 8-6s7.400 1.800 8 6" /></>,
  pin: <><path d="M12 21s7-6.300 7-11.500a7 7 0 0 0-14 0C5 14.700 12 21 12 21Z" /><circle cx="12" cy="9.500" r="2.500" /></>, plus: <path d="M12 5v14M5 12h14" />, minus: <path d="M5 12h14" />,
  arrow: <path d="M4 12h16M14 6l6 6-6 6" />, down: <path d="m6 9 6 6 6-6" />, menu: <path d="M3 7h18M3 12h18M3 17h12" />, close: <path d="m6 6 12 12M18 6 6 18" />,
  shield: <><path d="M12 3 4.500 6v5.500c0 4.700 3.200 8 7.500 9.500 4.300-1.500 7.500-4.800 7.500-9.500V6L12 3Z" /><path d="m8.800 12 2.200 2.200 4.200-4.400" /></>,
  chat: <path d="M4 20l1.300-4A8 8 0 1 1 8.500 19L4 20Z" />, phone: <path d="M5 3h4l2 5-2.500 1.500a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z" />,
  check: <path d="m5 12.500 4.500 4.500L19 7.500" />, play: <path d="M8 5.500v13l11-6.500-11-6.500Z" fill="currentColor" />,
};
export type IconName = keyof typeof paths;
export default function Icon({ name, size = 22, fill }: { name: IconName; size?: number; fill?: boolean }) {
  return <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}
