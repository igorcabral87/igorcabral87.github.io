/** Lighter copies of the local project covers, generated from the originals in public/projects. */
const COVER_VARIANTS: Record<string, [path: string, width: number][]> = {
  "/projects/anina/00.webp": [
    [
      "/projects/covers/anina-640.webp",
      640
    ],
    [
      "/projects/covers/anina-960.webp",
      960
    ],
    [
      "/projects/covers/anina-1600.webp",
      1600
    ],
    [
      "/projects/covers/anina-2400.webp",
      2400
    ]
  ],
  "/projects/tatiana/00.png": [
    [
      "/projects/covers/tatiana-640.webp",
      640
    ],
    [
      "/projects/covers/tatiana-960.webp",
      960
    ],
    [
      "/projects/covers/tatiana-1600.webp",
      1600
    ],
    [
      "/projects/covers/tatiana-2400.webp",
      2400
    ]
  ],
  "/projects/cla-da-mata/01.png": [
    [
      "/projects/covers/cla-da-mata-640.webp",
      640
    ],
    [
      "/projects/covers/cla-da-mata-960.webp",
      960
    ],
    [
      "/projects/cla-da-mata/01.png",
      1400
    ]
  ],
  "/projects/startech/06.jpg": [
    [
      "/projects/covers/startech-640.webp",
      640
    ],
    [
      "/projects/covers/startech-960.webp",
      960
    ],
    [
      "/projects/startech/06.jpg",
      1400
    ]
  ],
  "/projects/steadfast-solace/01.png": [
    [
      "/projects/covers/steadfast-solace-640.webp",
      640
    ],
    [
      "/projects/covers/steadfast-solace-960.webp",
      960
    ],
    [
      "/projects/steadfast-solace/01.png",
      1400
    ]
  ],
  "/projects/market-square/01.png": [
    [
      "/projects/covers/market-square-640.webp",
      640
    ],
    [
      "/projects/covers/market-square-960.webp",
      960
    ],
    [
      "/projects/market-square/01.png",
      1400
    ]
  ]
};

/** Returns a srcset for covers that have lighter copies; other images load as they are. */
export function coverSrcSet(src: string): string | undefined {
  let path = src;
  try {
    path = new URL(src, "https://igorcabral.com").pathname;
  } catch {
    return undefined;
  }
  const variants = COVER_VARIANTS[path];
  if (!variants?.length) return undefined;
  return variants.map(([file, width]) => `${file} ${width}w`).join(", ");
}
