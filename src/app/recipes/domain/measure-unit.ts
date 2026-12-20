export const MEASURE_UNITS = [
  'g',
  'kg',
  'ml',
  'l',
  'cup',
  'tablespoon',
  'teaspoon',
  'unit',
  'pinch',
  'to-taste',
] as const;

export type MeasureUnit = (typeof MEASURE_UNITS)[number];
