import { useId } from "react";

// Shared illustration for the first study session, the next step and the companion.
export default function StudyLandscape() {
  const id = useId();
  const pine = (x, y, size) => (
    <path
      key={x}
      transform={`translate(${x} ${y}) scale(${size})`}
      d="M0 0 -11 3 -7 -4 -19 -2 -9 -15 -16 -13 -7 -28 -12 -26 -4 -41 -8 -39 0 -62 7 -40 4 -42 12 -25 7 -28 16 -14 9 -16 19 -2 8 -5 11 2Z"
    />
  );
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className="study-landscape"
      viewBox="0 0 500 275"
      preserveAspectRatio="xMidYMax slice"
    >
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#bce4f3" />
          <stop offset=".52" stopColor="#effaff" />
          <stop offset=".85" stopColor="#ffe7c3" />
        </linearGradient>
      </defs>
      <path fill={`url(#${id})`} d="M0 0H500V275H0z" />
      <circle cx="330" cy="96" r="63" fill="#fff" opacity=".32" />
      <circle cx="330" cy="96" r="49" fill="#ffe8b3" />
      <circle cx="330" cy="96" r="41" fill="#ffce80" />
      <g fill="#fff" opacity=".88">
        <path d="M55 82Q61 74 106 73A26 26 0 0 1 155 69Q167 63 177 75Q207 76 217 82Z" />
        <path d="M363 55Q370 50 401 49Q416 27 433 42Q463 16 480 48L500 52V55Z" />
        <path d="M229 115Q239 109 263 110Q273 98 287 106Q299 104 307 112L334 115Z" />
      </g>
      <path
        fill="#a3cdda"
        d="M0 207 75 144 141 165 195 140 225 144 257 131 319 160 397 127 420 137 471 96 500 111V275H0Z"
      />
      <path
        fill="#75a9c3"
        d="M0 205 135 175 193 188 265 146 282 151 309 129 331 144 354 118 379 99 412 69 451 108 500 147V275H0Z"
      />
      <path
        fill="#5087a6"
        d="M270 198 311 158 309 129 332 145 379 99 412 69 402 100 405 111 386 137 426 121 469 143 500 131V275H270Z"
      />
      <path
        fill="#f3fbff"
        d="M354 118 379 99 412 69 451 108 426 96 432 106 412 93 397 111 399 99 386 110 385 103Z M278 154 309 129 329 145 310 139 300 152 302 142Z"
      />
      <path
        fill="#47919d"
        d="M0 177Q70 148 143 171T280 195T430 151L500 131V275H0Z"
      />
      <g fill="#317882">
        {Array.from({ length: 40 }, (_, i) =>
          pine(i * 14, 201 + Math.sin(i * 0.3) * 14, (i % 5) * 0.06 + 0.18),
        )}
      </g>
      <path fill="#317882" d="M0 214 Q95 195 175 200T325 205T500 173V275H0Z" />
      <path d="M0 201Q110 184 245 211H500V275H0Z" fill="#9ed8df" />
      <path
        d="M125 220h200m-34 9h132m-281 15h147m-15 10h106"
        stroke="#e0f9f5"
        strokeWidth="3"
      />
      <g fill="#18556a">
        <path d="M195 275Q259 254 335 247T500 196V275Z" />
        {[
          [331, 249, 0.62],
          [352, 252, 0.92],
          [379, 239, 0.42],
          [393, 246, 0.81],
          [418, 229, 1.25],
          [439, 221, 1.62],
          [464, 226, 1.12],
          [482, 218, 0.87],
          [491, 212, 1.55],
        ].map((args) => pine(...args))}
      </g>
      <g fill="#123c54">
        <path d="M321 275Q365 239 448 240L500 207V275Z" />
        {[
          [377, 262, 0.65],
          [410, 261, 1.27],
          [445, 247, 1.05],
          [475, 251, 2.4],
          [498, 252, 1.25],
        ].map((args) => pine(...args))}
      </g>
      <path
        d="M203 52q7-2 12 4 2-9 12-10m13 28q5-2 9 3 3-7 10-7m-79 33q6-2 10 3 2-8 10-8"
        stroke="#285b75"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}
