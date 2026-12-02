/** Wire hanger hook. The top of the curve sits at the very top of the box so it rests on the rail line. */
export function Hanger({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 32 52" className={className} style={style} fill="none" aria-hidden>
      <path
        d="M16 52 V38 C16 33 23 31.5 23 23.5 C23 16 18.2 13.8 15.6 13.8 C12 13.8 9.8 16.4 10.2 19.6"
        stroke="#1d1f1e"
        strokeWidth="1.7"
        strokeLinecap="round"
        transform="translate(0 -12.4)"
      />
    </svg>
  );
}
