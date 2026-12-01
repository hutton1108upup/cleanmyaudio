#!/usr/bin/env node
/**
 * CleanMyAudio WAV Pre-flight Inspector (Zero-dependency Node.js CLI)
 * Checks WAV header compatibility (16-bit PCM, 44.1/48 kHz, mono/stereo),
 * duration/size limits (25 MiB / 5 min), peak level & potential clipping
 * before running browser-local noise removal at https://cleanmyaudio.pro/
 */
import fs from 'node:fs';
import path from 'node:path';

const MAX_BYTES = 25 * 1024 * 1024;
const MAX_SECONDS = 300;

function inspectWav(filePath) {
  const abs = path.resolve(filePath);
  const stat = fs.statSync(abs);
  const buf = fs.readFileSync(abs);

  if (buf.length < 44 || buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WAVE') {
    throw new Error('Not a valid RIFF/WAVE file.');
  }

  let offset = 12;
  let fmt = null;
  let dataOffset = -1;
  let dataSize = 0;

  while (offset + 8 <= buf.length) {
    const id = buf.toString('ascii', offset, offset + 4);
    const size = buf.readUInt32LE(offset + 4);
    const bodyStart = offset + 8;
    if (id === 'fmt ' && size >= 16) {
      fmt = {
        audioFormat: buf.readUInt16LE(bodyStart),
        channels: buf.readUInt16LE(bodyStart + 2),
        sampleRate: buf.readUInt32LE(bodyStart + 4),
        blockAlign: buf.readUInt16LE(bodyStart + 12),
        bitsPerSample: buf.readUInt16LE(bodyStart + 14),
      };
    } else if (id === 'data') {
      dataOffset = bodyStart;
      dataSize = Math.min(size, buf.length - bodyStart);
      break;
    }
    offset = bodyStart + size + (size % 2);
  }

  if (!fmt || dataOffset < 0) throw new Error('Missing fmt or data chunk.');

  const frameCount = fmt.blockAlign > 0 ? Math.floor(dataSize / fmt.blockAlign) : 0;
  const durationSec = fmt.sampleRate > 0 ? frameCount / fmt.sampleRate : 0;

  let peak = 0;
  let clippedSamples = 0;
  let sumSq = 0;
  let sampleCount = 0;

  if (fmt.audioFormat === 1 && fmt.bitsPerSample === 16) {
    for (let pos = dataOffset; pos + 1 < dataOffset + dataSize; pos += 2) {
      const s = buf.readInt16LE(pos);
      const absVal = Math.abs(s);
      if (absVal > peak) peak = absVal;
      if (absVal >= 32767) clippedSamples++;
      const norm = s / 32768;
      sumSq += norm * norm;
      sampleCount++;
    }
  }

  const rmsDb = sampleCount > 0 ? 20 * Math.log10(Math.sqrt(sumSq / sampleCount) || 1e-9) : -Infinity;
  const peakDb = peak > 0 ? 20 * Math.log10(peak / 32768) : -Infinity;

  const issues = [];
  if (fmt.audioFormat !== 1 || fmt.bitsPerSample !== 16) issues.push('Must be 16-bit PCM WAV.');
  if (fmt.channels < 1 || fmt.channels > 2) issues.push('Must be mono (1ch) or stereo (2ch).');
  if (fmt.sampleRate !== 44100 && fmt.sampleRate !== 48000) issues.push(`Sample rate ${fmt.sampleRate} Hz (recommended: 44100 or 48000 Hz).`);
  if (stat.size > MAX_BYTES) issues.push(`File size ${(stat.size / 1024 / 1024).toFixed(2)} MiB exceeds 25 MiB limit.`);
  if (durationSec > MAX_SECONDS) issues.push(`Duration ${durationSec.toFixed(1)}s exceeds 300s (5 min) limit.`);
  if (clippedSamples > 10) issues.push(`Detected ${clippedSamples} full-scale clipped samples (denoising cannot repair clipping).`);

  return {
    file: path.basename(abs),
    bytes: stat.size,
    mib: Number((stat.size / 1024 / 1024).toFixed(2)),
    format: fmt.audioFormat === 1 ? 'PCM' : `Code ${fmt.audioFormat}`,
    bitsPerSample: fmt.bitsPerSample,
    channels: fmt.channels,
    sampleRate: fmt.sampleRate,
    durationSec: Number(durationSec.toFixed(2)),
    peakDb: Number(peakDb.toFixed(1)),
    rmsDb: Number(rmsDb.toFixed(1)),
    clippedSamples,
    readyForCleanMyAudio: issues.length === 0,
    issues,
  };
}

const args = process.argv.slice(2);
if (args.length === 0 || args.includes('-h') || args.includes('--help')) {
  console.log('Usage: node bin/wav-check.mjs <file.wav> [--json]');
  console.log('Browser noise remover: https://cleanmyaudio.pro/');
  process.exit(0);
}

const asJson = args.includes('--json');
const target = args.find((a) => !a.startsWith('-'));
try {
  const report = inspectWav(target);
  if (asJson) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`File:       ${report.file} (${report.mib} MiB)`);
    console.log(`Format:     ${report.format} ${report.bitsPerSample}-bit, ${report.channels}ch @ ${report.sampleRate} Hz`);
    console.log(`Duration:   ${report.durationSec}s`);
    console.log(`Levels:     Peak ${report.peakDb} dBFS | RMS ${report.rmsDb} dBFS | Clipped: ${report.clippedSamples}`);
    console.log(`Status:     ${report.readyForCleanMyAudio ? 'READY for https://cleanmyaudio.pro/' : 'NEEDS ATTENTION'}`);
    for (const msg of report.issues) console.log(`  - ${msg}`);
  }
} catch (err) {
  console.error('Error:', err.message);
  process.exit(1);
}
