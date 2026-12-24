const curve =
  'M42 208C84 117 146 44 198 62C246 79 209 154 157 217C119 264 98 298 124 310C156 325 226 267 284 199C335 140 381 77 418 83C456 89 443 142 406 196C371 248 325 282 293 268C262 254 274 210 310 159'

export default function TechOrbit() {
  return (
    <div
      className="motion-artwork relative isolate min-w-0 perspective-[900px] max-[641px]:mx-auto max-[641px]:w-full max-[641px]:max-w-[310px]"
      aria-hidden="true"
    >
      <svg
        className="block max-h-[350px] w-full overflow-visible"
        viewBox="0 0 480 350"
        fill="none"
      >
        <defs>
          <linearGradient
            id="m-ribbon-ink"
            x1="42"
            y1="64"
            x2="430"
            y2="279"
            gradientUnits="userSpaceOnUse"
          >
            <stop className="ribbon-light" />
            <stop offset=".45" className="ribbon-base" />
            <stop offset=".75" className="ribbon-light" />
            <stop offset="1" className="ribbon-dark" />
          </linearGradient>
          <path id="m-ribbon-path" d={curve} pathLength="1" />
        </defs>
        <g className="m-art-motion" strokeLinecap="round" strokeLinejoin="round">
          <g className="ribbon-draw">
            <use href="#m-ribbon-path" className="ribbon-edge" strokeWidth="25" />
            <use href="#m-ribbon-path" stroke="url(#m-ribbon-ink)" strokeWidth="21" />
            <use
              href="#m-ribbon-path"
              className="ribbon-glint"
              strokeWidth="1.5"
              transform="translate(0 -6)"
            />
            <use
              href="#m-ribbon-path"
              className="ribbon-echo"
              strokeWidth=".8"
              transform="translate(0 6)"
            />
          </g>
          <use href="#m-ribbon-path" className="ribbon-sweep" strokeWidth="2.5" />
        </g>
        <circle cx="56" cy="96" r="3" className="ribbon-spark" />
        <path d="m422 98 4 10 10 4-10 4-4 10-4-10-10-4 10-4z" className="ribbon-spark" />
      </svg>
    </div>
  )
}
