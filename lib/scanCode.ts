/** What a scanned code tells us about a set. */
export type ScannedCode =
  | { kind: 'barcode'; code: string } // box barcode, e.g. EAN 5702015869935
  | { kind: 'setNumber'; number: string } // set number found in a QR code, e.g. 10307
  | { kind: 'unknown'; text: string };

/** Work out whether a scan is a box barcode or holds a set number. */
export function parseScannedCode(data: string): ScannedCode {
  const text = data.trim();

  // EAN-8, UPC-A (12) and EAN-13 barcodes are all digits.
  if (/^\d{8}$|^\d{12,13}$/.test(text)) {
    return { kind: 'barcode', code: text };
  }

  // A QR code (often a link): look for a 4-6 digit set number, with or without "-1".
  const match = text.match(/(?:^|\D)(\d{4,6})(?:-\d+)?(?!\d)/);
  if (match) {
    return { kind: 'setNumber', number: match[1] };
  }

  return { kind: 'unknown', text };
}
