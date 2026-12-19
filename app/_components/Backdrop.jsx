const marks = [
  ["circle", 16, 7, 86, 0],
  ["diamond", 36, 15, 154, 22],
  ["circle", 58, 9, 150, 0],
  ["triangle", 86, 14, 134, 27],
  ["bars", 4, 28, 138, -40],
  ["circle", 76, 30, 90, 0],
  ["bars", 89, 37, 116, -17],
  ["triangle", 15, 55, 130, 17],
  ["triangle", 36, 57, 137, -29],
  ["circle", 67, 56, 170, 0],
  ["square", 88, 64, 94, 45],
  ["square", 11, 85, 85, 16],
  ["circle", 30, 88, 129, 0],
  ["triangle", 51, 89, 181, -23],
  ["square", 71, 87, 105, -2],
  ["bars", 88, 91, 150, 34],
];
const symbols = {
  circle: <circle cx="50" cy="50" r="43" />,
  square: <rect x="7" y="7" width="86" height="86" />,
  bars: <path d="M4 31H96M4 72H96" />,
  diamond: <path d="M1 50L50 24L99 50L50 76Z" />,
  triangle: <path d="M50 5L95 85H5Z" />,
};
export function Backdrop() {
  return (
    <div className="sky" aria-hidden="true">
      {marks.map(([mark, x, y, size, turn], i) => (
        <span
          key={i}
          style={{
            left: x + "%",
            top: y + "%",
            rotate: turn + "deg",
            width: size + "px",
            animationDelay: -i * 3.7 + "s",
            animationDuration: 16 + (i % 5) * 2 + "s",
            animationDirection: i % 2 ? "alternate-reverse" : "alternate",
          }}
        >
          <svg
            viewBox="0 0 100 100"
            strokeWidth={1370 / size}
            stroke="currentColor"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {symbols[mark]}
          </svg>
        </span>
      ))}
    </div>
  );
}
