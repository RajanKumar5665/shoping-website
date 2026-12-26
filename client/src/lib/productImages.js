// Legacy products only have image. Keep the cover first everywhere.
export function productImages(product) {
  const photos = Array.isArray(product?.images) ? product.images : [];
  return [...new Set([product?.image, ...photos].filter(Boolean))];
}
