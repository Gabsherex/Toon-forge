Forge.exportMP4 = async (p) => {
  const out = document.createElement("canvas"),
    frame = Forge.load(out, p);
  const { width, height, fps } = p;
  const target = new Mp4Muxer.ArrayBufferTarget(),
    mux = new Mp4Muxer.Muxer({
      target,
      video: { codec: "avc", width, height },
      fastStart: "in-memory",
    });
  let failure;
  const encoder = new VideoEncoder({
    output: (a, b) => mux.addVideoChunk(a, b),
    error: (e) => (failure = e),
  });
  encoder.configure({
    codec: "avc1.420028",
    width,
    height,
    bitrate: 6000000,
    framerate: fps,
  });
  for (let i = 0; i < p.frames; i++) {
    frame(i);
    const v = new VideoFrame(out, {
      timestamp: Math.round((i * 1e6) / fps),
      duration: Math.round(1e6 / fps),
    });
    encoder.encode(v, { keyFrame: i % fps === 0 });
    v.close();
    if (encoder.encodeQueueSize > 8) await encoder.flush();
    if (failure) throw failure;
  }
  await encoder.flush();
  encoder.close();
  mux.finalize();
  return new Blob([target.buffer], { type: "video/mp4" });
};
