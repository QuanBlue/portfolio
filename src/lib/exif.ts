/**
 * Pure TypeScript EXIF / TIFF metadata extractor for JPEG, PNG (`eXIf`), and WebP (`EXIF`).
 * Extracts capture date (`YYYY-MM-DD`), GPS coordinates, and camera details without dependencies.
 * Never fabricates missing values: returns empty strings / arrays when metadata is absent.
 */

export interface ExtractedPhotoDetail {
  label: string;
  value: string;
}

export interface ExtractedPhotoMetadata {
  date: string;
  location: string;
  details: ExtractedPhotoDetail[];
}

const EMPTY_METADATA: ExtractedPhotoMetadata = {
  date: '',
  location: '',
  details: [],
};

// TIFF field type byte sizes: 1=BYTE, 2=ASCII, 3=SHORT, 4=LONG, 5=RATIONAL, 7=UNDEFINED, 9=SLONG, 10=SRATIONAL
const TYPE_BYTE_SIZE: Record<number, number> = {
  1: 1,
  2: 1,
  3: 2,
  4: 4,
  5: 8,
  6: 1,
  7: 1,
  8: 2,
  9: 4,
  10: 8,
};

function readAscii(view: DataView, start: number, len: number): string {
  let out = '';
  const end = Math.min(view.byteLength, start + len);
  for (let i = start; i < end; i++) {
    const code = view.getUint8(i);
    if (code === 0) break;
    if (code >= 32 && code <= 126) out += String.fromCharCode(code);
  }
  return out.trim();
}

function normalizeExifDate(raw: string): string {
  const m = /^(\d{4})[:-](\d{2})[:-](\d{2})/.exec(raw.trim());
  if (!m) return '';
  const [, yStr, mStr, dStr] = m;
  const y = Number(yStr);
  const mon = Number(mStr);
  const day = Number(dStr);
  if (y < 1900 || y > 2199 || mon < 1 || mon > 12 || day < 1 || day > 31) return '';
  const dt = new Date(Date.UTC(y, mon - 1, day));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mon - 1 || dt.getUTCDate() !== day) return '';
  return `${yStr}-${mStr}-${dStr}`;
}

function readTagValue(
  view: DataView,
  tiffStart: number,
  entryOffset: number,
  le: boolean,
): { tag: number; type: number; count: number; valueOffset: number } | null {
  if (entryOffset + 12 > view.byteLength) return null;
  const tag = view.getUint16(entryOffset, le);
  const type = view.getUint16(entryOffset + 2, le);
  const count = view.getUint32(entryOffset + 4, le);
  const unitSize = TYPE_BYTE_SIZE[type] || 0;
  if (!unitSize || count === 0 || count > 65536) return null;
  const totalBytes = unitSize * count;
  const valueOffset =
    totalBytes <= 4 ? entryOffset + 8 : tiffStart + view.getUint32(entryOffset + 8, le);
  if (valueOffset < tiffStart || valueOffset + totalBytes > view.byteLength) return null;
  return { tag, type, count, valueOffset };
}

function readSingleInt(
  view: DataView,
  entry: { type: number; valueOffset: number },
  le: boolean,
): number | null {
  if (entry.type === 3) return view.getUint16(entry.valueOffset, le);
  if (entry.type === 4) return view.getUint32(entry.valueOffset, le);
  if (entry.type === 1) return view.getUint8(entry.valueOffset);
  return null;
}

function readRational(
  view: DataView,
  offset: number,
  le: boolean,
  signed = false,
): { num: number; den: number; val: number } | null {
  if (offset + 8 > view.byteLength) return null;
  const num = signed ? view.getInt32(offset, le) : view.getUint32(offset, le);
  const den = signed ? view.getInt32(offset + 4, le) : view.getUint32(offset + 4, le);
  if (!den) return null;
  return { num, den, val: num / den };
}

function parseIfdEntries(
  view: DataView,
  tiffStart: number,
  ifdRelOffset: number,
  le: boolean,
) {
  const ifdStart = tiffStart + ifdRelOffset;
  if (ifdRelOffset < 8 || ifdStart + 2 > view.byteLength) return [];
  const count = view.getUint16(ifdStart, le);
  const entries = [];
  for (let i = 0; i < count && i < 256; i++) {
    const parsed = readTagValue(view, tiffStart, ifdStart + 2 + i * 12, le);
    if (parsed) entries.push(parsed);
  }
  return entries;
}

function parseTiffMetadata(view: DataView, tiffStart: number): ExtractedPhotoMetadata {
  if (tiffStart + 8 > view.byteLength) return { ...EMPTY_METADATA };
  const b0 = view.getUint8(tiffStart);
  const b1 = view.getUint8(tiffStart + 1);
  let le: boolean;
  if (b0 === 0x49 && b1 === 0x49) {
    le = true; // II Little-Endian
  } else if (b0 === 0x4d && b1 === 0x4d) {
    le = false; // MM Big-Endian
  } else {
    return { ...EMPTY_METADATA };
  }

  if (view.getUint16(tiffStart + 2, le) !== 42) return { ...EMPTY_METADATA };
  const ifd0Offset = view.getUint32(tiffStart + 4, le);
  const ifd0 = parseIfdEntries(view, tiffStart, ifd0Offset, le);

  let make = '';
  let model = '';
  let dateIfd0 = '';
  let exifIfdOffset: number | null = null;
  let gpsIfdOffset: number | null = null;

  for (const e of ifd0) {
    if (e.tag === 0x010f && e.type === 2) make = readAscii(view, e.valueOffset, e.count);
    else if (e.tag === 0x0110 && e.type === 2) model = readAscii(view, e.valueOffset, e.count);
    else if (e.tag === 0x0132 && e.type === 2) dateIfd0 = normalizeExifDate(readAscii(view, e.valueOffset, e.count));
    else if (e.tag === 0x8769) exifIfdOffset = readSingleInt(view, e, le);
    else if (e.tag === 0x8825) gpsIfdOffset = readSingleInt(view, e, le);
  }

  let dateOriginal = '';
  let dateDigitized = '';
  let exposure = '';
  let aperture = '';
  let focal = '';
  let iso = '';
  let lens = '';

  if (exifIfdOffset !== null) {
    const exifEntries = parseIfdEntries(view, tiffStart, exifIfdOffset, le);
    for (const e of exifEntries) {
      if (e.tag === 0x9003 && e.type === 2) {
        dateOriginal = normalizeExifDate(readAscii(view, e.valueOffset, e.count));
      } else if (e.tag === 0x9004 && e.type === 2) {
        dateDigitized = normalizeExifDate(readAscii(view, e.valueOffset, e.count));
      } else if (e.tag === 0xa434 && e.type === 2) {
        lens = readAscii(view, e.valueOffset, e.count);
      } else if (e.tag === 0x8827) {
        const isoVal = readSingleInt(view, e, le);
        if (isoVal && isoVal > 0) iso = String(isoVal);
      } else if (e.tag === 0x829a && (e.type === 5 || e.type === 10)) {
        const r = readRational(view, e.valueOffset, le, e.type === 10);
        if (r && r.val > 0) {
          if (r.val >= 1) {
            exposure = `${Number(r.val.toFixed(1))}s`;
          } else {
            const denom = Math.round(1 / r.val);
            exposure = denom >= 2 ? `1/${denom}s` : `${Number(r.val.toFixed(2))}s`;
          }
        }
      } else if (e.tag === 0x829d && (e.type === 5 || e.type === 10)) {
        const r = readRational(view, e.valueOffset, le, e.type === 10);
        if (r && r.val > 0 && r.val < 128) {
          const rounded = Number(r.val.toFixed(1));
          aperture = `f/${Number.isInteger(rounded) ? rounded.toFixed(0) : rounded}`;
        }
      } else if (e.tag === 0x920a && (e.type === 5 || e.type === 10)) {
        const r = readRational(view, e.valueOffset, le, e.type === 10);
        if (r && r.val > 0 && r.val < 5000) {
          const rounded = Number(r.val.toFixed(1));
          focal = `${Number.isInteger(rounded) ? rounded.toFixed(0) : rounded}mm`;
        }
      }
    }
  }

  let location = '';
  if (gpsIfdOffset !== null) {
    const gpsEntries = parseIfdEntries(view, tiffStart, gpsIfdOffset, le);
    let latRef = '';
    let lonRef = '';
    let latVals: number[] | null = null;
    let lonVals: number[] | null = null;

    const readDms = (entry: { count: number; valueOffset: number }): number[] | null => {
      if (entry.count < 3) return null;
      const deg = readRational(view, entry.valueOffset, le);
      const min = readRational(view, entry.valueOffset + 8, le);
      const sec = readRational(view, entry.valueOffset + 16, le);
      if (!deg || !min || !sec) return null;
      return [deg.val, min.val, sec.val];
    };

    for (const e of gpsEntries) {
      if (e.tag === 0x0001 && e.type === 2) latRef = readAscii(view, e.valueOffset, e.count).toUpperCase();
      else if (e.tag === 0x0003 && e.type === 2) lonRef = readAscii(view, e.valueOffset, e.count).toUpperCase();
      else if (e.tag === 0x0002 && (e.type === 5 || e.type === 10)) latVals = readDms(e);
      else if (e.tag === 0x0004 && (e.type === 5 || e.type === 10)) lonVals = readDms(e);
    }

    if (
      latVals &&
      lonVals &&
      (latRef === 'N' || latRef === 'S') &&
      (lonRef === 'E' || lonRef === 'W')
    ) {
      const lat = Math.abs(latVals[0]) + latVals[1] / 60 + latVals[2] / 3600;
      const lon = Math.abs(lonVals[0]) + lonVals[1] / 60 + lonVals[2] / 3600;
      if (Number.isFinite(lat) && Number.isFinite(lon) && lat <= 90 && lon <= 180 && (lat > 0 || lon > 0)) {
        location = `${lat.toFixed(4)}° ${latRef}, ${lon.toFixed(4)}° ${lonRef}`;
      }
    }
  }

  let camera = '';
  if (make && model) {
    camera = model.toLowerCase().startsWith(make.toLowerCase()) ? model : `${make} ${model}`;
  } else {
    camera = model || make;
  }

  const details: ExtractedPhotoDetail[] = [];
  if (camera) details.push({ label: 'Camera', value: camera });
  if (lens) details.push({ label: 'Lens', value: lens });
  if (focal) details.push({ label: 'Focal Length', value: focal });
  if (aperture) details.push({ label: 'Aperture', value: aperture });
  if (exposure) details.push({ label: 'Shutter', value: exposure });
  if (iso) details.push({ label: 'ISO', value: iso });

  return {
    date: dateOriginal || dateDigitized || dateIfd0,
    location,
    details,
  };
}

function findJpegExifOffset(view: DataView): number | null {
  if (view.byteLength < 4 || view.getUint16(0, false) !== 0xffd8) return null;
  let offset = 2;
  while (offset + 4 <= view.byteLength) {
    if (view.getUint8(offset) !== 0xff) break;
    const marker = view.getUint8(offset + 1);
    if (marker === 0xda || marker === 0xd9) break; // SOS / EOI
    if (marker === 0x00 || (marker >= 0xd0 && marker <= 0xd7)) {
      offset += 2;
      continue;
    }
    const segLen = view.getUint16(offset + 2, false);
    if (segLen < 2 || offset + 2 + segLen > view.byteLength) break;
    if (
      marker === 0xe1 &&
      segLen >= 16 &&
      view.getUint32(offset + 4, false) === 0x45786966 && // "Exif"
      view.getUint16(offset + 8, false) === 0x0000
    ) {
      return offset + 10;
    }
    offset += 2 + segLen;
  }
  return null;
}

function findPngExifOffset(view: DataView): number | null {
  if (
    view.byteLength < 16 ||
    view.getUint32(0, false) !== 0x89504e47 ||
    view.getUint32(4, false) !== 0x0d0a1a0a
  ) {
    return null;
  }
  let offset = 8;
  while (offset + 12 <= view.byteLength) {
    const chunkLen = view.getUint32(offset, false);
    const type = view.getUint32(offset + 4, false);
    if (type === 0x65584966 && chunkLen >= 8 && offset + 8 + chunkLen <= view.byteLength) {
      return offset + 8; // eXIf payload is raw TIFF header
    }
    if (type === 0x49454e44) break; // IEND
    offset += 12 + chunkLen;
  }
  return null;
}

function findWebpExifOffset(view: DataView): number | null {
  if (
    view.byteLength < 20 ||
    view.getUint32(0, false) !== 0x52494646 || // "RIFF"
    view.getUint32(8, false) !== 0x57454250 // "WEBP"
  ) {
    return null;
  }
  let offset = 12;
  while (offset + 8 <= view.byteLength) {
    const chunkId = view.getUint32(offset, false);
    const chunkSize = view.getUint32(offset + 4, true);
    if (chunkId === 0x45584946 && chunkSize >= 8 && offset + 8 + chunkSize <= view.byteLength) {
      const payloadStart = offset + 8;
      if (
        view.getUint32(payloadStart, false) === 0x45786966 &&
        view.getUint16(payloadStart + 4, false) === 0x0000
      ) {
        return payloadStart + 6;
      }
      return payloadStart;
    }
    offset += 8 + chunkSize + (chunkSize % 2);
  }
  return null;
}

/**
 * Extracts EXIF metadata synchronously from an ArrayBuffer or Uint8Array.
 * Returns empty fields when no EXIF tags are present or format is unsupported.
 */
export function extractExifFromBuffer(input: ArrayBuffer | Uint8Array): ExtractedPhotoMetadata {
  try {
    const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const tiffOffset =
      findJpegExifOffset(view) ?? findPngExifOffset(view) ?? findWebpExifOffset(view);
    if (tiffOffset === null) return { ...EMPTY_METADATA };
    return parseTiffMetadata(view, tiffOffset);
  } catch {
    return { ...EMPTY_METADATA };
  }
}

/**
 * Extracts date, location, and camera details from an uploaded File/Blob/ArrayBuffer.
 * Always reads ONLY the original file bytes prior to canvas compression (canvas strips EXIF).
 */
export async function extractPhotoMetadata(
  input: Blob | ArrayBuffer | Uint8Array | null | undefined,
): Promise<ExtractedPhotoMetadata> {
  if (!input) return { ...EMPTY_METADATA };
  try {
    const buffer =
      input instanceof ArrayBuffer || input instanceof Uint8Array
        ? input
        : await input.arrayBuffer();
    return extractExifFromBuffer(buffer);
  } catch {
    return { ...EMPTY_METADATA };
  }
}

export function formatExtractedDetailsText(details: ExtractedPhotoDetail[]): string {
  return (details || [])
    .filter((d) => d.label && d.value)
    .map((d) => `${d.label}: ${d.value}`)
    .join('\n');
}
