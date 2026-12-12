// SoftWorks' public demo gallery images. Not ours.
const IMG = "https://9thstcodewerx.com/roesWebCompImages";
const base = { totalprice: 0, quantity: 1, type: "image/jpeg", orientation: 1, file: { totalprice: 0 } };

export const GALLERY = {
  id: "gallery_id",
  images: [
    { ...base, filename: "picsum_737.jpg", lastModified: 1709695026918, size: 1433834, width: 5000, height: 3333,
      url_small: `${IMG}/ce159027-d156-4d58-a970-0f8bf7eeed9a_s`, url: `${IMG}/ce159027-d156-4d58-a970-0f8bf7eeed9a` },
    { ...base, filename: "picsum_767.jpg", lastModified: 1709695050487, size: 1068467, width: 3069, height: 2048,
      url_small: `${IMG}/b0e8d979-b1be-4a7d-940c-aa2f13312bdb_s`, url: `${IMG}/b0e8d979-b1be-4a7d-940c-aa2f13312bdb` },
    { ...base, filename: "picsum_768.jpg", lastModified: 1709695051911, size: 1456601, width: 5000, height: 3334,
      url_small: `${IMG}/76c287eb-0e82-41eb-aca7-85306701c546_s`, url: `${IMG}/76c287eb-0e82-41eb-aca7-85306701c546` },
  ],
};

// Real products in the NicholsRW test catalog (productpath = catalog/category/product) (checked against POST /api/v2/products/id).
// SoftWorks' demo ids (uQZMN5G etc.) do not exist in this catalog.
export const PRODUCTS: { id: string; label: string; productpath?: string }[] = [
  { id: "apSPmeo", productpath: "standard/UJz4vlK/apSPmeo", label: "4x6" },
  { id: "SSSju2N", productpath: "standard/UJz4vlK/SSSju2N", label: "5x7" },
  { id: "h19IbJ4", productpath: "standard/UJz4vlK/h19IbJ4", label: "8x10" },
  { id: "42bBFK6", productpath: "standard/UJz4vlK/42bBFK6", label: "8x8" },
  { id: "fRVzBfj", productpath: "standard/IIxRttm/fRVzBfj", label: "8x10 Canvas" },
  { id: "XEnLkNw", productpath: "standard/UJz4vlK/XEnLkNw", label: "16x20" },
  { id: "bXxoyG1", productpath: "standard/UJz4vlK/bXxoyG1", label: "20x30" },
  { id: "UtoJCPV", productpath: "standard/UJz4vlK/UtoJCPV", label: "30x40" },
  { id: "aC5KD9j", productpath: "standard/UJz4vlK/aC5KD9j", label: "40x60" },
];

export const DEFAULT_PRODUCT = PRODUCTS[0];
