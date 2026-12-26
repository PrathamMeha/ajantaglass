// [product label, catalogue name, focus camera, target, opening, design request]
export const features = [
  [
    "Sliding doors",
    "Panoramic Sliding Doors",
    [0.7, 1.56, 6.3],
    [0, 1.36, 0],
    "slide",
  ],
  [
    "Balcony railing",
    "Safety Glass Railings",
    [4.4, 5.25, 6.4],
    [1.3, 4, 1.53],
    "fixed",
  ],
  [
    "Aluminium windows",
    "Sliding Window Systems",
    [4.05, 1.62, 3.98],
    [4.3, 1.7, 0],
    "slide",
    "Aluminium",
  ],
  [
    "Glass entrance",
    "Aluminium Door",
    [-3.75, 1.65, 4.5],
    [-4.3, 1.35, 0],
    "swing",
    "Glass entrance door",
  ],
  [
    "French doors",
    "Casement Door",
    [-2.55, 1.52, -4.2],
    [-1.5, 1.36, -8],
    "swing",
    "French double doors",
  ],
  [
    "Glass partition",
    "Frameless Glass Partitions",
    [-0.75, 1.64, -3.44],
    [3.1, 1.34, -5.3],
    "fixed",
  ],
  [
    "Designer mirror",
    "Designer Mirrors",
    [4.46, 1.51, -5.57],
    [4.12, 1.53, -7.74],
    "mirror",
  ],
  [
    "Shower enclosure",
    "Toughened Shower Cubicles",
    [4.87, 1.54, -4.08],
    [5.57, 1.22, -6.5],
    "swing",
  ],
];
export const chapters = ["Exterior", "Terrace", "Living room", "Bath"];
export const groups = [
  [0, 2, 3],
  [1, 2],
  [4, 5, 0],
  [6, 7, 5],
];
export const lookup = (products, index) =>
  products.find((p) => p.name === features[index][0]) ||
  products.find((p) => p.name === features[index][1]);
