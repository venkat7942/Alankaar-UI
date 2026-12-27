/** What has to be true before goods may enter the country. Each line can be ticked when it was checked or does not apply. */
export const IMPORT_CHECKS = {
  broker: "A customs broker, or the courier that clears the goods, confirmed the codes and the duty",
  importer: "It is settled who the importer is, and whether a bond is needed",
  papers: "The commercial invoice and the packing list match what is in the cartons",
  origin: "The goods or their packing name the country they were made in",
  fabric: "Clothing and fabric have a label with the fiber content, or there are none",
  children: "Nothing is made for children of 12 and under, or its test certificate is ready",
  special: "Food, cosmetics, wood, shell and feathers were checked with the broker, or there are none",
} as const;
export type ImportCheck = keyof typeof IMPORT_CHECKS;
export const IMPORT_CHECK_KEYS = Object.keys(IMPORT_CHECKS) as [ImportCheck, ...ImportCheck[]];

/** Steps of getting the warehouse ready that only a person can tick. */
export const READY_BY_HAND = ["packing", "printer", "test_parcel"] as const;
