/**
 * Mengonversi string QRIS statis menjadi QRIS dinamis dengan nominal otomatis (Tag 54 + CRC16-CCITT).
 */
export function generateDynamicQris(staticQris: string, amount: number): string {
  const cleanQris = staticQris.trim();
  const cleanAmount = Math.max(0, Math.round(amount));
  if (!cleanQris || cleanAmount <= 0) return '';

  // Hapus CRC16 lama (4 karakter terakhir setelah '6304') jika ada
  const crcIndex = cleanQris.lastIndexOf('6304');
  const basePayload = crcIndex !== -1 ? cleanQris.slice(0, crcIndex) : cleanQris;

  // Ubah tipe QRIS dari statis (010211) menjadi dinamis (010212)
  const dynamicPayload = basePayload.replace('010211', '010212');

  // Sisipkan Tag 54 (Transaction Amount) sebelum Tag 5802ID (Country Code)
  const amountStr = String(cleanAmount);
  const amountLength = String(amountStr.length).padStart(2, '0');
  const tag54 = `54${amountLength}${amountStr}`;

  const countryIndex = dynamicPayload.indexOf('5802ID');
  let payloadWithAmount: string;
  if (countryIndex !== -1) {
    payloadWithAmount =
      dynamicPayload.slice(0, countryIndex) + tag54 + dynamicPayload.slice(countryIndex);
  } else {
    payloadWithAmount = dynamicPayload + tag54;
  }

  const payloadForCrc = payloadWithAmount + '6304';
  const crc = computeCrc16Ccitt(payloadForCrc);
  return payloadForCrc + crc;
}

function computeCrc16Ccitt(input: string): string {
  let crc = 0xffff;
  for (let i = 0; i < input.length; i++) {
    crc ^= input.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}
