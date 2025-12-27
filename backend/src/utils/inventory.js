/**
 * INVENTORY CONVERSION UTILITIES
 *
 * These functions handle the hierarchical quantity management:
 * 1 box → multiple strips → multiple tablets
 *
 * Tablets are the BASE UNIT stored in the database.
 */

/**
 * Convert boxes, strips, and tablets to total tablets (base unit)
 * @param {number} boxes - Number of boxes
 * @param {number} strips - Number of strips
 * @param {number} tablets - Number of individual tablets
 * @param {number} tabletsPerStrip - Tablets in one strip
 * @param {number} stripsPerBox - Strips in one box
 * @returns {number} Total tablets
 */
export const convertToTablets = (
  boxes,
  strips,
  tablets,
  tabletsPerStrip,
  stripsPerBox
) => {
  const tabletsFromBoxes = boxes * stripsPerBox * tabletsPerStrip;
  const tabletsFromStrips = strips * tabletsPerStrip;
  return tabletsFromBoxes + tabletsFromStrips + tablets;
};

/**
 * Convert total tablets to boxes, strips, and tablets for display
 * @param {number} totalTablets - Total number of tablets
 * @param {number} tabletsPerStrip - Tablets in one strip
 * @param {number} stripsPerBox - Strips in one box
 * @returns {Object} { boxes, strips, tablets }
 */
export const convertFromTablets = (
  totalTablets,
  tabletsPerStrip,
  stripsPerBox
) => {
  const tabletsPerBox = stripsPerBox * tabletsPerStrip;

  const boxes = Math.floor(totalTablets / tabletsPerBox);
  const remainingAfterBoxes = totalTablets % tabletsPerBox;

  const strips = Math.floor(remainingAfterBoxes / tabletsPerStrip);
  const tablets = remainingAfterBoxes % tabletsPerStrip;

  return {
    boxes,
    strips,
    tablets,
  };
};

/**
 * Format stock display string
 * @param {number} totalTablets - Total tablets in stock
 * @param {number} tabletsPerStrip - Tablets per strip
 * @param {number} stripsPerBox - Strips per box
 * @returns {string} Formatted string like "2 boxes, 3 strips, 5 tablets"
 */
export const formatStockDisplay = (
  totalTablets,
  tabletsPerStrip,
  stripsPerBox
) => {
  const { boxes, strips, tablets } = convertFromTablets(
    totalTablets,
    tabletsPerStrip,
    stripsPerBox
  );

  const parts = [];
  if (boxes > 0) parts.push(`${boxes} box${boxes > 1 ? "es" : ""}`);
  if (strips > 0) parts.push(`${strips} strip${strips > 1 ? "s" : ""}`);
  if (tablets > 0) parts.push(`${tablets} tablet${tablets > 1 ? "s" : ""}`);

  return parts.length > 0 ? parts.join(", ") : "0 tablets";
};
