const curve =
  'M46 279C70 196 137 57 191 57C242 57 192 207 179 267C208 191 294 63 343 63C398 63 318 226 334 264C347 296 403 247 440 201'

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
        <path d="m427 104 4 10 10 4-10 4-4 10-4-10-10-4 10-4z" className="ribbon-spark" />
      </svg>
    </div>
  )
}
