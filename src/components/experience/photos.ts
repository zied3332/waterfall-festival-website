// Only local fallback photos have matching responsive variants.
const photos = import.meta.glob<string>("../../../assets/gallery-*-*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});

function photo(index: number, width: number) {
  return photos[`../../../assets/gallery-${index}-${width}.webp`];
}

export const [gallery1, gallery2, gallery3, gallery4, gallery5] =
  [1, 2, 3, 4, 5].map((index) => photo(index, 1440));

const variants = new Map([1, 2, 3, 4, 5].map((index) => [
  photo(index, 1440),
  `${photo(index, 720)} 720w, ${photo(index, 1440)} 1440w`,
]));

export function photoSources(src: string) {
  return {
    src,
    srcSet: variants.get(src),
    sizes: variants.has(src) ? "(max-width: 760px) 100vw, 720px" : undefined,
  };
}
