import { useState } from "react";

export default function Flag({ c: country, decorative = false, className = "" }) {
  const [failed, setFailed] = useState(false);
  if (failed)
    return (
      <span role={decorative ? undefined : "img"} aria-label={decorative ? undefined : country.flagAlt} aria-hidden={decorative || undefined}
        className={`flag inline-grid min-h-[2.5rem] min-w-[3.5rem] place-items-center bg-ink/10 px-2 text-xs font-semibold text-ink2 ${className}`}>
        {country.cca2}
      </span>
    );
  return <img src={country.flag} alt={decorative ? "" : country.flagAlt} loading="lazy" decoding="async" onError={() => setFailed(true)} className={`flag ${className}`} />;
}
