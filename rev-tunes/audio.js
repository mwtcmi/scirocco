// Rev Tunes audio reader. Pulls just the sound track out of an MP4 or MOV
// (iPhone, GoPro, most cameras) without loading the whole video into memory,
// then decodes it. Works in the browser; the parser also runs in Node for tests.
(function (root) {
  'use strict';
  const td = new TextDecoder('latin1');
  const type = (b, o) => td.decode(b.subarray(o, o + 4));
  const u32 = (b, o) => (b[o] << 24 | b[o + 1] << 16 | b[o + 2] << 8 | b[o + 3]) >>> 0;
  const u16 = (b, o) => b[o] << 8 | b[o + 1];
  const u64 = (b, o) => u32(b, o) * 4294967296 + u32(b, o + 4);

  function err(code, message) { const e = Error(message); e.code = code; return e; }

  // Child boxes of a box payload held in memory.
  function boxes(b, start, end) {
    const out = [];
    for (let o = start; o + 8 <= end;) {
      let size = u32(b, o), head = 8; const t = type(b, o + 4);
      if (size === 1) { size = u64(b, o + 8); head = 16; } else if (size === 0) size = end - o;
      if (size < head || o + size > end) break;
      out.push({ type: t, start: o + head, end: o + size });
      o += size;
    }
    return out;
  }
  const child = (b, box, t) => boxes(b, box.start, box.end).find(c => c.type === t);
  const path = (b, box, ...ts) => ts.reduce((x, t) => x && child(b, x, t), box);

  // Find the moov box by walking the top level with small reads.
  async function findMoov(read, size) {
    for (let o = 0; o + 8 <= size;) {
      const h = await read(o, 16);
      let len = u32(h, 0), head = 8; const t = type(h, 4);
      if (len === 1) { len = u64(h, 8); head = 16; } else if (len === 0) len = size - o;
      if (len < head) break;
      if (t === 'moov') return read(o, len);
      if (!/^[\x20-\x7e]{4}$/.test(t)) break;
      o += len;
    }
    return null;
  }

  function readEsds(b, from, to) {
    for (let i = from; i < to - 4; i++) if (type(b, i) === 'esds') {
      let o = i + 8; const end = i - 4 + u32(b, i - 4);
      const desc = () => { const tag = b[o++]; let len = 0, k; do { k = b[o++]; len = len << 7 | k & 127; } while (k & 128 && o < end); return { tag, len }; };
      while (o < end) {
        const d = desc();
        if (d.tag === 3) { o += 2; const fl = b[o++]; if (fl & 128) o += 2; if (fl & 64) o += b[o] + 1; if (fl & 32) o += 2; }
        else if (d.tag === 4) o += 13;
        else if (d.tag === 5) return b.slice(o, o + d.len);
        else o += d.len;
      }
    }
    return null;
  }

  // Describe every sound track: codec, rate, channels and where each sample lives.
  function parseMoov(m) {
    const moov = { start: 8, end: m.length }, tracks = [];
    for (const trak of boxes(m, moov.start, moov.end).filter(x => x.type === 'trak')) {
      const mdia = child(m, trak, 'mdia'), hdlr = mdia && child(m, mdia, 'hdlr');
      if (!hdlr || type(m, hdlr.start + 8) !== 'soun') continue;
      const stbl = path(m, mdia, 'minf', 'stbl'); if (!stbl) continue;
      const stsd = child(m, stbl, 'stsd'), e = stsd.start + 8, entryEnd = e + u32(m, e), format = type(m, e + 4);
      const v = u16(m, e + 16); let channels = u16(m, e + 24), bits = u16(m, e + 26), rate = u32(m, e + 32) / 65536, flags = 0, extra = 0;
      if (v === 1) extra = 16;
      if (v === 2) { const dv = new DataView(m.buffer, m.byteOffset + e + 40, 32); rate = dv.getFloat64(0); channels = dv.getUint32(8); bits = dv.getUint32(16); flags = dv.getUint32(20); extra = 36; }
      if (/^(in24|in32|fl32|fl64)$/.test(format)) { bits = +format.slice(2); flags = (format[0] === 'f' ? 1 : 0) | 2; for (let i = e + 36; i < entryEnd - 6; i++) if (type(m, i) === 'enda' && u16(m, i + 4) & 255) flags &= ~2; }
      const asc = format === 'mp4a' ? readEsds(m, e + 36 + extra, entryEnd) : null;
      const sz = child(m, stbl, 'stsz'), fixed = u32(m, sz.start + 4), count = u32(m, sz.start + 8);
      const sizes = fixed ? null : Array.from({ length: count }, (_, i) => u32(m, sz.start + 12 + i * 4));
      const stsc = child(m, stbl, 'stsc'), runs = Array.from({ length: u32(m, stsc.start + 4) }, (_, i) => [u32(m, stsc.start + 8 + i * 12), u32(m, stsc.start + 12 + i * 12)]);
      const co = child(m, stbl, 'stco') || child(m, stbl, 'co64'), wide = co.type === 'co64', nc = u32(m, co.start + 4);
      const offsets = Array.from({ length: nc }, (_, i) => wide ? u64(m, co.start + 8 + i * 8) : u32(m, co.start + 8 + i * 4));
      // Chunks: [file offset, first sample, sample count].
      const chunks = []; let s = 0;
      for (let c = 0; c < nc; c++) {
        let per = 0; for (const [first, n] of runs) if (c + 1 >= first) per = n;
        chunks.push([offsets[c], s, per]); s += per;
      }
      tracks.push({ format, channels, bits, rate, flags, asc, fixed, count, sizes, chunks });
    }
    return tracks;
  }

  function ascInfo(asc) {
    let bit = 0; const get = n => { let v = 0; for (let i = 0; i < n; i++, bit++) v = v << 1 | asc[bit >> 3] >> (7 - (bit & 7)) & 1; return v; };
    let ot = get(5); if (ot === 31) ot = 32 + get(6);
    const fi = get(4), freq = fi === 15 ? get(24) : [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350][fi];
    return { ot, fi, ch: get(4), freq };
  }

  // Read the compressed samples of one track, chunk by chunk.
  async function samples(read, t, onProgress) {
    const out = []; let n = 0;
    for (const [off, first, per] of t.chunks) {
      if (!per) continue;
      if (t.format !== 'mp4a') { out.push(await read(off, per * (t.bits >> 3) * t.channels)); continue; }
      const lens = t.sizes ? t.sizes.slice(first, first + per) : Array(per).fill(t.fixed);
      const total = lens.reduce((a, x) => a + x, 0), buf = await read(off, total);
      let o = 0; for (const l of lens) { out.push(buf.subarray(o, o + l)); o += l; }
      if (onProgress && ++n % 20 === 0) onProgress(n / t.chunks.length);
    }
    return out;
  }

  function adts(frames, info) {
    const total = frames.reduce((a, f) => a + f.length + 7, 0), out = new Uint8Array(total);
    const profile = (info.ot === 5 || info.ot === 29 ? 2 : Math.min(4, info.ot)) - 1;
    let o = 0;
    for (const f of frames) {
      const len = f.length + 7;
      out.set([0xFF, 0xF1, profile << 6 | info.fi << 2 | info.ch >> 2, (info.ch & 3) << 6 | len >> 11, len >> 3 & 255, (len & 7) << 5 | 31, 0xFC], o);
      out.set(f, o + 7); o += len;
    }
    return out;
  }

  function pcm(chunks, t) {
    const bytes = t.bits >> 3, frame = bytes * t.channels, big = t.format === 'twos' || (t.format !== 'sowt' && t.format !== 'raw ' && !!(t.flags & 2));
    const isFloat = t.format !== 'twos' && t.format !== 'sowt' && !!(t.flags & 1) && bytes === 4, all = chunks.reduce((a, c) => a + c.length, 0), n = Math.floor(all / frame), out = new Float32Array(n);
    let k = 0;
    for (const c of chunks) {
      const dv = new DataView(c.buffer, c.byteOffset, c.length);
      for (let o = 0; o + frame <= c.length; o += frame, k++) {
        let sum = 0;
        for (let ch = 0; ch < t.channels; ch++) {
          const p = o + ch * bytes;
          sum += isFloat ? dv.getFloat32(p, !big) : bytes === 2 ? dv.getInt16(p, !big) / 32768 : bytes === 3 ? ((big ? dv.getInt8(p) << 16 | dv.getUint8(p + 1) << 8 | dv.getUint8(p + 2) : dv.getInt8(p + 2) << 16 | dv.getUint8(p + 1) << 8 | dv.getUint8(p)) / 8388608) : bytes === 4 ? dv.getInt32(p, !big) / 2147483648 : (dv.getUint8(p) - 128) / 128;
        }
        out[k] = sum / t.channels;
      }
    }
    return out;
  }

  async function decodeAac(frames, t, info, ctx) {
    if (typeof AudioDecoder !== 'undefined') try {
      const config = { codec: 'mp4a.40.' + info.ot, sampleRate: info.freq, numberOfChannels: info.ch || t.channels, description: t.asc };
      if ((await AudioDecoder.isConfigSupported(config)).supported) {
        const parts = []; let len = 0, rate = info.freq, failed = null;
        const dec = new AudioDecoder({ output: d => { const n = d.numberOfFrames, mix = new Float32Array(n), tmp = new Float32Array(n); rate = d.sampleRate; for (let c = 0; c < d.numberOfChannels; c++) { d.copyTo(tmp, { planeIndex: c, format: 'f32-planar' }); for (let i = 0; i < n; i++) mix[i] += tmp[i] / d.numberOfChannels; } d.close(); parts.push(mix); len += n; }, error: e => { failed = e; } });
        dec.configure(config);
        frames.forEach((f, i) => dec.decode(new EncodedAudioChunk({ type: 'key', timestamp: Math.round(i * 1024 / info.freq * 1e6), data: f })));
        // Some browsers never finish here; give up after 15 s and use the ADTS route.
        await Promise.race([dec.flush(), new Promise((_, no) => setTimeout(() => no(Error('decoder timeout')), 15000))]); try { dec.close(); } catch (e) {}
        if (!failed && len) { const data = new Float32Array(len); let o = 0; for (const p of parts) { data.set(p, o); o += p.length; } return { data, sampleRate: rate }; }
      }
    } catch (e) { /* fall through to the ADTS route */ }
    const buf = adts(frames, info).buffer;
    const audio = await new Promise((ok, no) => { try { const p = ctx.decodeAudioData(buf, ok, no); if (p && p.then) p.then(ok, no); } catch (e) { no(e); } });
    const data = new Float32Array(audio.length);
    for (let c = 0; c < audio.numberOfChannels; c++) { const d = audio.getChannelData(c); for (let i = 0; i < d.length; i++) data[i] += d[i] / audio.numberOfChannels; }
    return { data, sampleRate: audio.sampleRate };
  }

  // read(offset, length) -> Promise<Uint8Array>
  async function extract(read, size, ctx, onProgress) {
    const moov = await findMoov(read, size);
    if (!moov) throw err('notmp4', 'Not an MP4 or MOV file.');
    const tracks = parseMoov(moov);
    if (!tracks.length) throw err('noaudio', 'This video has no sound track.');
    const t = tracks.find(x => x.format === 'mp4a' && x.asc) || tracks.find(x => ['sowt', 'twos', 'lpcm', 'raw ', 'in24', 'in32', 'fl32'].includes(x.format));
    if (!t) throw err('codec', 'Unsupported sound format: ' + tracks.map(x => x.format).join(', '));
    const frames = await samples(read, t, onProgress);
    if (t.format !== 'mp4a') return { data: pcm(frames, t), sampleRate: t.rate };
    return decodeAac(frames, t, ascInfo(t.asc), ctx);
  }

  function fromFile(file, ctx, onProgress) {
    const read = async (o, n) => new Uint8Array(await file.slice(o, Math.min(file.size, o + n)).arrayBuffer());
    return extract(read, file.size, ctx, onProgress);
  }

  const api = { extract, fromFile, parseMoov, findMoov, ascInfo, adts, samples };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RevAudio = api;
})(typeof self !== 'undefined' ? self : this);
