export function LedgerAvatar({ owner }: { owner: 'wang' | 'yena' }) {
  const shisa = owner === 'yena';

  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className="-mx-1 size-6 shrink-0"
      stroke="#382825"
      strokeWidth="3"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {shisa ? (
        <>
          <path
            fill="#ef9166"
            d="M32 17Q1 4 7 24Q-4 32 6 40Q1 55 22 49H42Q63 55 58 40Q68 32 57 24Q63 4 32 17Z"
          />
          <path
            fill="#fff5d9"
            d="M14 20C7 11 18 3 23 13Q32 10 41 13Q46 6 52 8Q54 16 50 20C64 37 55 56 32 56S0 37 14 20Z"
          />
          <path
            fill="#ef9166"
            strokeWidth="2.5"
            d="M18 25Q20 20 23 22C29 17 30 32 18 25ZM46 25Q44 20 41 22C35 17 34 32 46 25Z"
          />
          <path
            fill="#f49094"
            strokeWidth="2.5"
            d="M28 38Q32 41 36 38Q35 52 28 38Z"
          />
        </>
      ) : (
        <path
          fill="#fff"
          d="M10 21C0 7 17 2 20 14Q32 10 44 14C47 2 64 7 54 21C70 41 52 56 32 56S-6 41 10 21Z"
        />
      )}
      <g stroke="none">
        <ellipse cx="15" cy="39" rx="5" ry="3.5" fill="#ffa6b7" />
        <ellipse cx="49" cy="39" rx="5" ry="3.5" fill="#ffa6b7" />
        <circle cx="22" cy="32" r="3.8" fill="#281d1b" />
        <circle cx="42" cy="32" r="3.8" fill="#281d1b" />
        <circle cx="21" cy="31" r="1.3" fill="white" />
        <circle cx="41" cy="31" r="1.3" fill="white" />
      </g>
      <path fill="none" strokeWidth="2.6" d="M27 37Q29 41 32 37Q35 41 37 37" />
    </svg>
  );
}
