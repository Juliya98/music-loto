// Attenuate louder recordings towards -19 dB RMS without amplifying peaks.
export async function level(file: File) {
  if (file.size > 50000000) return 1;
  try {
    const ctx = new OfflineAudioContext(1, 1, 16000);
    const buffer = await ctx.decodeAudioData(await file.arrayBuffer());
    let power = 0;
    for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
      const values = buffer.getChannelData(ch);
      for (let i = 0; i < values.length; i++) power += values[i] ** 2;
    }
    return Math.min(
      1,
      0.112 / Math.sqrt(power / (buffer.length * buffer.numberOfChannels)),
    );
  } catch {
    return 1;
  }
}
export const canonical = (s: string) =>
  s
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/[^\p{L}\p{N}]/gu, "");
