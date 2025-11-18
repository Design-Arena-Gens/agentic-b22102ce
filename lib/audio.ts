function writeUInt32LE(view: DataView, offset: number, value: number) {
  view.setUint32(offset, value, true);
}
function writeUInt16LE(view: DataView, offset: number, value: number) {
  view.setUint16(offset, value, true);
}

export function generateSineWav(durationSec: number, frequencyHz: number, sampleRate = 44100, volume = 0.3): Uint8Array {
  const numSamples = Math.floor(durationSec * sampleRate);
  const bytesPerSample = 2; // 16-bit PCM
  const blockAlign = 1 * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = numSamples * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  // RIFF header
  let offset = 0;
  // ChunkID 'RIFF'
  view.setUint8(offset++, 0x52); view.setUint8(offset++, 0x49); view.setUint8(offset++, 0x46); view.setUint8(offset++, 0x46);
  writeUInt32LE(view, offset, 36 + dataSize); offset += 4; // ChunkSize
  // Format 'WAVE'
  view.setUint8(offset++, 0x57); view.setUint8(offset++, 0x41); view.setUint8(offset++, 0x56); view.setUint8(offset++, 0x45);
  // Subchunk1ID 'fmt '
  view.setUint8(offset++, 0x66); view.setUint8(offset++, 0x6d); view.setUint8(offset++, 0x74); view.setUint8(offset++, 0x20);
  writeUInt32LE(view, offset, 16); offset += 4; // Subchunk1Size (16 for PCM)
  writeUInt16LE(view, offset, 1); offset += 2; // AudioFormat (1 = PCM)
  writeUInt16LE(view, offset, 1); offset += 2; // NumChannels (1 mono)
  writeUInt32LE(view, offset, sampleRate); offset += 4; // SampleRate
  writeUInt32LE(view, offset, byteRate); offset += 4; // ByteRate
  writeUInt16LE(view, offset, blockAlign); offset += 2; // BlockAlign
  writeUInt16LE(view, offset, 16); offset += 2; // BitsPerSample
  // Subchunk2ID 'data'
  view.setUint8(offset++, 0x64); view.setUint8(offset++, 0x61); view.setUint8(offset++, 0x74); view.setUint8(offset++, 0x61);
  writeUInt32LE(view, offset, dataSize); offset += 4; // Subchunk2Size

  // PCM samples
  const amp = Math.floor(32767 * Math.max(0, Math.min(1, volume)));
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const sample = Math.sin(2 * Math.PI * frequencyHz * t);
    const s = Math.max(-1, Math.min(1, sample)) * amp;
    view.setInt16(44 + i * 2, s, true);
  }

  return new Uint8Array(buffer);
}

export function generateWhooshWav(durationSec = 0.6): Uint8Array {
  const sampleRate = 44100;
  const n = Math.floor(durationSec * sampleRate);
  const bytesPerSample = 2;
  const blockAlign = bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = n * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);
  let offset = 0;
  // RIFF
  view.setUint8(offset++, 0x52); view.setUint8(offset++, 0x49); view.setUint8(offset++, 0x46); view.setUint8(offset++, 0x46);
  writeUInt32LE(view, offset, 36 + dataSize); offset += 4;
  view.setUint8(offset++, 0x57); view.setUint8(offset++, 0x41); view.setUint8(offset++, 0x56); view.setUint8(offset++, 0x45);
  view.setUint8(offset++, 0x66); view.setUint8(offset++, 0x6d); view.setUint8(offset++, 0x74); view.setUint8(offset++, 0x20);
  writeUInt32LE(view, offset, 16); offset += 4;
  writeUInt16LE(view, offset, 1); offset += 2;
  writeUInt16LE(view, offset, 1); offset += 2;
  writeUInt32LE(view, offset, sampleRate); offset += 4;
  writeUInt32LE(view, offset, byteRate); offset += 4;
  writeUInt16LE(view, offset, blockAlign); offset += 2;
  writeUInt16LE(view, offset, 16); offset += 2;
  view.setUint8(offset++, 0x64); view.setUint8(offset++, 0x61); view.setUint8(offset++, 0x74); view.setUint8(offset++, 0x61);
  writeUInt32LE(view, offset, dataSize); offset += 4;

  // noise filtered sweep
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    const freq = 120 + 1400 * (1 - t); // descending whoosh
    phase += (2 * Math.PI * freq) / sampleRate;
    const s = Math.sin(phase) * (0.5 + 0.5 * Math.cos(Math.PI * t)); // fade-out
    view.setInt16(44 + i * 2, Math.floor(s * 32767), true);
  }

  return new Uint8Array(buffer);
}
