const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round" };
const Svg = ({ size = 20, children, ...svgProps }) => <svg width={size} height={size} viewBox="0 0 24 24" {...base} {...svgProps} aria-hidden="true">{children}</svg>;

export const GlobeLogo = (props) => <Svg {...props}><circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3 12h18" /></Svg>;
export const SearchIcon = (props) => <Svg {...props}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></Svg>;
export const CloseIcon = (props) => <Svg {...props}><path d="M6 6l12 12M18 6L6 18" /></Svg>;
export const ArrowLeft = (props) => <Svg {...props}><path d="M19 12H5M11 6l-6 6 6 6" /></Svg>;
export const SwapIcon = (props) => <Svg {...props}><path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7" /></Svg>;
export const CompareIcon = (props) => <Svg {...props}><path d="M8 4v16M16 4v16M4 8h8M12 16h8" /></Svg>;
export const GridIcon = (props) => <Svg {...props}><rect x="4" y="4" width="7" height="7" rx="1" /><rect x="13" y="4" width="7" height="7" rx="1" /><rect x="4" y="13" width="7" height="7" rx="1" /><rect x="13" y="13" width="7" height="7" rx="1" /></Svg>;
export const TableIcon = (props) => <Svg {...props}><path d="M4 6h16M4 12h16M4 18h16" /></Svg>;
export const ExternalIcon = (props) => <Svg {...props}><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></Svg>;
export const BookmarkIcon = ({ filled, ...props }) => (
  <Svg {...props} fill={filled ? "currentColor" : "none"}><path d="M6 4h12v17l-6-4-6 4z" /></Svg>
);

const CLOUD = "M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z";
const MOON = "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z";
export function WeatherIcon({ kind, night = false, size = 24 }) {
  let body;
  switch (kind) {
    case "sun":
      body = night ? <path d={MOON} /> : (<><circle cx="12" cy="12" r="4.5" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" /></>);
      break;
    case "partly":
      body = (<>{night ? <path d={MOON} transform="translate(0 -1) scale(.55)" /> : (<><circle cx="8" cy="8" r="3" /><path d="M8 1.5v1.5M1.5 8H3M3.2 3.2l1 1M12.8 3.2l-1 1" /></>)}<path d={CLOUD} transform="translate(5 5) scale(.8)" /></>);
      break;
    case "drizzle": body = <path d="M8 19v1M8 14v1M16 19v1M16 14v1M12 21v1M12 16v1M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25" />; break;
    case "rain": body = <path d="M16 13v8M8 13v8M12 15v8M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25" />; break;
    case "snow": body = <path d="M20 17.58A5 5 0 0 0 18 8h-1.26A8 8 0 1 0 4 16.25M8 16h.01M8 20h.01M12 18h.01M12 22h.01M16 16h.01M16 20h.01" />; break;
    case "storm": body = <path d="M19 16.9A5 5 0 0 0 18 7h-1.26a8 8 0 1 0-11.62 9M13 11l-4 6h6l-4 6" />; break;
    case "fog": body = <path d="M5 8h14M2 12h20M5 16h14M8 20h8" />; break;
    default: body = <path d={CLOUD} />;
  }
  return <Svg size={size} strokeWidth={1.5}>{body}</Svg>;
}
