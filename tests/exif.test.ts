import { describe, expect, it } from 'vitest';
import {
  extractExifFromBuffer,
  extractPhotoMetadata,
  formatExtractedDetailsText,
} from '../src/lib/exif';

/**
 * Helper constructing a minimal valid TIFF/EXIF header (Little-Endian or Big-Endian)
 * wrapped in a JPEG APP1 marker for deterministic EXIF unit testing.
 */
function buildSyntheticExifJpeg(opts: {
  littleEndian?: boolean;
  dateOriginal?: string;
  make?: string;
  model?: string;
  lens?: string;
  iso?: number;
  focal?: [number, number];
  fNumber?: [number, number];
  exposure?: [number, number];
  gpsLat?: { ref: 'N' | 'S'; d: [number, number]; m: [number, number]; s: [number, number] };
  gpsLon?: { ref: 'E' | 'W'; d: [number, number]; m: [number, number]; s: [number, number] };
}): Uint8Array {
  const le = opts.littleEndian ?? true;
  const buf = new Uint8Array(2048);
  const view = new DataView(buf.buffer);

  // JPEG SOI + APP1 marker
  view.setUint16(0, 0xffd8, false);
  view.setUint16(2, 0xffe1, false);
  // segment length filled at end
  buf.set([0x45, 0x78, 0x69, 0x66, 0x00, 0x00], 6); // "Exif\0\0"

  const tiffStart = 12;
  // TIFF header
  buf[tiffStart] = le ? 0x49 : 0x4d;
  buf[tiffStart + 1] = le ? 0x49 : 0x4d;
  view.setUint16(tiffStart + 2, 42, le);
  view.setUint32(tiffStart + 4, 8, le); // IFD0 offset

  let cursor = tiffStart + 8;

  type TagSpec = { tag: number; type: number; count: number; bytes: Uint8Array };
  const writeIfd = (tags: TagSpec[]): number => {
    const start = cursor;
    const headerLen = 2 + tags.length * 12 + 4;
    let dataCursor = start + headerLen;
    view.setUint16(start, tags.length, le);
    tags.forEach((t, idx) => {
      const eOff = start + 2 + idx * 12;
      view.setUint16(eOff, t.tag, le);
      view.setUint16(eOff + 2, t.type, le);
      view.setUint32(eOff + 4, t.count, le);
      if (t.bytes.length <= 4) {
        buf.set(t.bytes, eOff + 8);
      } else {
        view.setUint32(eOff + 8, dataCursor - tiffStart, le);
        buf.set(t.bytes, dataCursor);
        dataCursor += t.bytes.length + (t.bytes.length % 2);
      }
    });
    view.setUint32(start + 2 + tags.length * 12, 0, le);
    cursor = dataCursor;
    return start - tiffStart;
  };

  const asciiBytes = (s: string) => new Uint8Array([...Array.from(s).map((c) => c.charCodeAt(0)), 0]);
  const shortBytes = (v: number) => {
    const a = new Uint8Array(2);
    new DataView(a.buffer).setUint16(0, v, le);
    return a;
  };
  const longBytes = (v: number) => {
    const a = new Uint8Array(4);
    new DataView(a.buffer).setUint32(0, v, le);
    return a;
  };
  const rationalBytes = (pairs: Array<[number, number]>) => {
    const a = new Uint8Array(pairs.length * 8);
    const v = new DataView(a.buffer);
    pairs.forEach(([num, den], i) => {
      v.setUint32(i * 8, num, le);
      v.setUint32(i * 8 + 4, den, le);
    });
    return a;
  };

  // Reserve IFD0 slots first (make, model, exifPtr, gpsPtr)
  const ifd0TagCount =
    (opts.make ? 1 : 0) +
    (opts.model ? 1 : 0) +
    1 + // ExifIFD
    (opts.gpsLat && opts.gpsLon ? 1 : 0);
  const ifd0Start = cursor;
  cursor += 2 + ifd0TagCount * 12 + 4 + 256; // leave plenty of space for IFD0 inline strings

  const exifTags: TagSpec[] = [];
  if (opts.dateOriginal) {
    const ab = asciiBytes(opts.dateOriginal);
    exifTags.push({ tag: 0x9003, type: 2, count: ab.length, bytes: ab });
  }
  if (opts.exposure) {
    exifTags.push({ tag: 0x829a, type: 5, count: 1, bytes: rationalBytes([opts.exposure]) });
  }
  if (opts.fNumber) {
    exifTags.push({ tag: 0x829d, type: 5, count: 1, bytes: rationalBytes([opts.fNumber]) });
  }
  if (opts.iso) {
    exifTags.push({ tag: 0x8827, type: 3, count: 1, bytes: shortBytes(opts.iso) });
  }
  if (opts.focal) {
    exifTags.push({ tag: 0x920a, type: 5, count: 1, bytes: rationalBytes([opts.focal]) });
  }
  if (opts.lens) {
    const lb = asciiBytes(opts.lens);
    exifTags.push({ tag: 0xa434, type: 2, count: lb.length, bytes: lb });
  }
  const exifOffset = writeIfd(exifTags);

  let gpsOffset = 0;
  if (opts.gpsLat && opts.gpsLon) {
    const gpsTags: TagSpec[] = [
      { tag: 0x0001, type: 2, count: 2, bytes: asciiBytes(opts.gpsLat.ref) },
      {
        tag: 0x0002,
        type: 5,
        count: 3,
        bytes: rationalBytes([opts.gpsLat.d, opts.gpsLat.m, opts.gpsLat.s]),
      },
      { tag: 0x0003, type: 2, count: 2, bytes: asciiBytes(opts.gpsLon.ref) },
      {
        tag: 0x0004,
        type: 5,
        count: 3,
        bytes: rationalBytes([opts.gpsLon.d, opts.gpsLon.m, opts.gpsLon.s]),
      },
    ];
    gpsOffset = writeIfd(gpsTags);
  }

  // Write IFD0 back into reserved start
  const ifd0Tags: TagSpec[] = [];
  if (opts.make) {
    const mb = asciiBytes(opts.make);
    ifd0Tags.push({ tag: 0x010f, type: 2, count: mb.length, bytes: mb });
  }
  if (opts.model) {
    const modB = asciiBytes(opts.model);
    ifd0Tags.push({ tag: 0x0110, type: 2, count: modB.length, bytes: modB });
  }
  ifd0Tags.push({ tag: 0x8769, type: 4, count: 1, bytes: longBytes(exifOffset) });
  if (gpsOffset) {
    ifd0Tags.push({ tag: 0x8825, type: 4, count: 1, bytes: longBytes(gpsOffset) });
  }

  const savedCursor = cursor;
  cursor = ifd0Start;
  writeIfd(ifd0Tags);
  cursor = Math.max(cursor, savedCursor);

  // EOI
  view.setUint16(cursor, 0xffd9, false);
  const totalLen = cursor + 2;
  view.setUint16(4, cursor - 4, false); // APP1 length
  return buf.slice(0, totalLen);
}

describe('EXIF Metadata Extractor', () => {
  it('extracts date, GPS location, and camera details from Little-Endian JPEG EXIF', async () => {
    const jpg = buildSyntheticExifJpeg({
      littleEndian: true,
      dateOriginal: '2025:11:18 14:32:05',
      make: 'Sony',
      model: 'Sony ILCE-7M4',
      lens: 'FE 35mm F1.4 GM',
      focal: [35, 1],
      fNumber: [18, 10],
      exposure: [1, 250],
      iso: 400,
      gpsLat: { ref: 'N', d: [10, 1], m: [45, 1], s: [4536, 100] },
      gpsLon: { ref: 'E', d: [106, 1], m: [40, 1], s: [5592, 100] },
    });

    const meta = await extractPhotoMetadata(new Blob([jpg], { type: 'image/jpeg' }));
    expect(meta.date).toBe('2025-11-18');
    expect(meta.location).toBe('10.7626° N, 106.6822° E');
    expect(meta.details).toEqual([
      { label: 'Camera', value: 'Sony ILCE-7M4' },
      { label: 'Lens', value: 'FE 35mm F1.4 GM' },
      { label: 'Focal Length', value: '35mm' },
      { label: 'Aperture', value: 'f/1.8' },
      { label: 'Shutter', value: '1/250s' },
      { label: 'ISO', value: '400' },
    ]);
    expect(formatExtractedDetailsText(meta.details)).toContain('Camera: Sony ILCE-7M4');
  });

  it('extracts metadata accurately from Big-Endian (MM) TIFF headers', () => {
    const jpg = buildSyntheticExifJpeg({
      littleEndian: false,
      dateOriginal: '2026:02:09 09:15:00',
      make: 'Apple',
      model: 'iPhone 16 Pro',
      focal: [24, 1],
      fNumber: [178, 100],
      iso: 125,
    });
    const meta = extractExifFromBuffer(jpg);
    expect(meta.date).toBe('2026-02-09');
    expect(meta.location).toBe('');
    expect(meta.details).toEqual([
      { label: 'Camera', value: 'Apple iPhone 16 Pro' },
      { label: 'Focal Length', value: '24mm' },
      { label: 'Aperture', value: 'f/1.8' },
      { label: 'ISO', value: '125' },
    ]);
  });

  it('returns completely empty metadata (no fabricated date/location) when image lacks EXIF', async () => {
    // Minimal 1x1 PNG header without eXIf chunk
    const pngNoExif = new Uint8Array([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
      0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
      0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x08, 0x02, 0x00, 0x00, 0x00,
      0x90, 0x77, 0x53, 0xde,
      0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82,
    ]);
    const meta = await extractPhotoMetadata(pngNoExif);
    expect(meta).toEqual({ date: '', location: '', details: [] });
    expect(formatExtractedDetailsText(meta.details)).toBe('');
  });
});
