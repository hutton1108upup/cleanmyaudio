# CleanMyAudio — Browser-Local Background Noise Remover & WAV Pre-Flight CLI

**[CleanMyAudio](https://cleanmyaudio.pro/)** is a free, browser-local **[background noise remover](https://cleanmyaudio.pro/)** for voice recordings, interviews, podcasts, voice memos, and short video clips. All audio processing runs locally in your browser via **RNNoise (WASM)** with a balanced **50% wet/dry vocal blend**—no account signup, no cloud media upload, and free full WAV downloads within the stated limits.

This repository provides:
1. A **zero-dependency Node.js WAV pre-flight CLI** (`bin/wav-check.mjs`) to check sample rate, bit depth, channels, file limits, and digital clipping before denoising.
2. Public **controlled benchmark metadata** (`data/examples-manifest.json`) documenting the reproducible 48 kHz 16-bit WAV noise examples published on CleanMyAudio.
3. Direct reference links to the online workflows and audio troubleshooting guides.

---

## Online Browser Tools

| Workflow | Best For | Online Link |
|---|---|---|
| **Background Noise Remover** | All-in-one audio & video workspace with a built-in 10-second A/B waveform demo | [cleanmyaudio.pro](https://cleanmyaudio.pro/) |
| **Denoise Audio Online** | Steady fan, air-conditioner, room tone & light preamp hiss (WAV, MP3, AAC M4A) | [cleanmyaudio.pro/denoise-audio/](https://cleanmyaudio.pro/denoise-audio/) |
| **Clean Up Voice Recording** | Voice memos, two-speaker interviews & handheld phone recordings | [cleanmyaudio.pro/clean-up-voice-recording/](https://cleanmyaudio.pro/clean-up-voice-recording/) |
| **Podcast Background Noise Remover** | Clean podcast intros, guest tracks & spoken clips without losing host warmth | [cleanmyaudio.pro/podcast-noise-remover/](https://cleanmyaudio.pro/podcast-noise-remover/) |
| **Clean Dialogue Audio Online** | Gentle 50% wet/dry cleanup for voiceovers, dubbing & short-drama dialogue tracks | [cleanmyaudio.pro/clean-dialogue-audio/](https://cleanmyaudio.pro/clean-dialogue-audio/) |
| **Clean Audio Before Transcription** | Local pre-transcription denoising before Whisper, auto-captions & SRT tools | [cleanmyaudio.pro/clean-audio-for-transcription/](https://cleanmyaudio.pro/clean-audio-for-transcription/) |
| **Remove Static From Audio** | Separating steady hiss from clicks, crackle, clipping & 50/60 Hz hum | [cleanmyaudio.pro/remove-static-from-audio/](https://cleanmyaudio.pro/remove-static-from-audio/) |
| **Reproducible Noise Examples** | Download & compare controlled Original vs. Processed WAV clips | [cleanmyaudio.pro/examples/](https://cleanmyaudio.pro/examples/) |
| **All Audio & Video Tools** | Full tool directory with format and duration boundaries | [cleanmyaudio.pro/tools/](https://cleanmyaudio.pro/tools/) |

---

## Capabilities & Honest Boundaries

| What CleanMyAudio Can Clean | What Needs a Dedicated Repair Tool |
|---|---|
| Steady computer fan & HVAC airflow | Sudden clicks, pops & loose-cable crackle (use a de-clicker) |
| Continuous room tone & light preamp hiss | Clipped or distorted peaks on loud words |
| Consistent background hum behind clear speech | Strong narrow 50/60 Hz mains hum harmonics (use a notch filter) |
| Mono & stereo channels processed independently | Heavy room reverb/echo or overlapping speakers |

### Supported Formats & Processing Caps
- **Audio**: `WAV` (16-bit PCM, mono/stereo, 44.1 or 48 kHz), `MP3`, or `AAC M4A` — up to **25 MiB** and **5 minutes** (30-second A/B preview first, then full 48 kHz 16-bit WAV export).
- **Video preview**: `MP4` / `MOV` (H.264 + AAC, constant frame rate up to 30 fps, max 720p / 921,600 pixels, up to 50 MiB & 2 minutes) — exports a **30-second MP4 preview** so you can verify speech clarity before cleaning the full audio track separately.

---

## Zero-Dependency WAV Pre-Flight CLI

Before uploading or batch-cleaning recordings, run `bin/wav-check.mjs` locally with Node.js (v18+, zero npm dependencies) to verify WAV compatibility and check for digital clipping:

```bash
node bin/wav-check.mjs path/to/recording.wav
```

Or output machine-readable JSON:

```bash
node bin/wav-check.mjs path/to/recording.wav --json
```

Example output:

```text
File:       authorized-demo-original.wav (0.92 MiB)
Format:     PCM 16-bit, 1ch @ 48000 Hz
Duration:   10.00s
Levels:     Peak -3.2 dBFS | RMS -21.4 dBFS | Clipped: 0
Status:     READY for https://cleanmyaudio.pro/
```

---

## Audio Cleanup Guides

Practical troubleshooting and workflow guides are maintained on the [CleanMyAudio Blog](https://cleanmyaudio.pro/blog/), including:
- [How to Remove Fan Noise From Audio Without Losing Speech](https://cleanmyaudio.pro/blog/remove-fan-noise-from-audio/)
- [How to Remove Hiss From Audio and Keep Speech Natural](https://cleanmyaudio.pro/blog/remove-hiss-from-audio/)
- [How to Clean Up Voice Memo Audio Before You Share It](https://cleanmyaudio.pro/blog/clean-voice-memo-audio/)
- [Why Noise Removal Can Make a Voice Sound Robotic](https://cleanmyaudio.pro/blog/why-noise-removal-sounds-robotic/)
- [Audacity vs Browser Noise Removal: Which Workflow Fits?](https://cleanmyaudio.pro/blog/audacity-vs-browser-noise-removal/)

---

## Attribution & License

- **Speech reference dataset**: Controlled examples use VOiCES corpus sample `sp0307/ch127535/sg0042` (SRI International & Lab41, In-Q-Tel), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- **Noise suppression engine**: RNNoise (BSD-3-Clause) compiled to WebAssembly.
- **CLI & repository files**: Licensed under the [MIT License](./LICENSE).
