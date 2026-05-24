// screen-camera.jsx — 拍照识万物：拍照/选图 → 真人穿搭像素化 → 存入衣橱

/* 真人图片像素化：先缩到小尺寸网格 + 颜色量化，再用最近邻放大得到清晰像素块 */
function pixelateImageElement(img, grid) {
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  if (!w || !h) {
    return '';
  }

  const aspect = w / h;
  let gridW;
  let gridH;
  if (aspect >= 1) {
    gridW = grid;
    gridH = Math.max(1, Math.round(grid / aspect));
  } else {
    gridH = grid;
    gridW = Math.max(1, Math.round(grid * aspect));
  }

  const small = document.createElement('canvas');
  small.width = gridW;
  small.height = gridH;
  const sctx = small.getContext('2d');
  sctx.imageSmoothingEnabled = true;
  sctx.drawImage(img, 0, 0, gridW, gridH);

  // 颜色量化，增强复古像素质感
  const step = 36;
  const pixels = sctx.getImageData(0, 0, gridW, gridH);
  const data = pixels.data;
  for (let i = 0; i < data.length; i += 4) {
    data[i] = Math.min(255, Math.round(data[i] / step) * step);
    data[i + 1] = Math.min(255, Math.round(data[i + 1] / step) * step);
    data[i + 2] = Math.min(255, Math.round(data[i + 2] / step) * step);
  }
  sctx.putImageData(pixels, 0, 0);

  const outLong = 400;
  const outW = aspect >= 1 ? outLong : Math.round(outLong * aspect);
  const outH = aspect >= 1 ? Math.round(outLong / aspect) : outLong;
  const out = document.createElement('canvas');
  out.width = outW;
  out.height = outH;
  const octx = out.getContext('2d');
  octx.imageSmoothingEnabled = false;
  octx.drawImage(small, 0, 0, gridW, gridH, 0, 0, outW, outH);
  return out.toDataURL('image/png');
}

/* 压缩真人原图，便于展示与本地保存 */
function compressImageElement(img, maxSide, quality) {
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const scale = Math.min(1, maxSide / Math.max(w, h));
  const cw = Math.max(1, Math.round(w * scale));
  const ch = Math.max(1, Math.round(h * scale));
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  canvas.getContext('2d').drawImage(img, 0, 0, cw, ch);
  return canvas.toDataURL('image/jpeg', quality);
}

const PIXEL_LEVELS = [
  { label: '粗', grid: 28 },
  { label: '中', grid: 48 },
  { label: '细', grid: 80 }
];

function CameraScreen({ onBack, onSaved }) {
  const [step, setStep] = React.useState('camera'); // camera | processing | result
  const [realImageUrl, setRealImageUrl] = React.useState('');
  const [pixelImageUrl, setPixelImageUrl] = React.useState('');
  const [liveOn, setLiveOn] = React.useState(false);
  const [liveError, setLiveError] = React.useState('');
  const [pixelGrid, setPixelGrid] = React.useState(48);
  const [saved, setSaved] = React.useState(false);
  const toast = useToast();

  const fileInputRef = React.useRef(null);
  const videoRef = React.useRef(null);
  const streamRef = React.useRef(null);
  const objectUrlRef = React.useRef('');
  const realImgElRef = React.useRef(null);
  const gridRef = React.useRef(48);

  const detectedTags = ['粉色', '针织', '甜美'];

  React.useEffect(() => {
    return () => {
      stopLive();
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = '';
      }
    };
  }, []);

  function stopLive() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setLiveOn(false);
  }

  async function startLive() {
    setLiveError('');
    try {
      if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
        throw new Error('unsupported');
      }
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      streamRef.current = stream;
      setLiveOn(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch (error) {
      setLiveError('无法开启摄像头，可改用「相册」或「示例照片」');
      setLiveOn(false);
    }
  }

  function loadImageFromUrl(url) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('图片加载失败'));
      image.src = url;
    });
  }

  async function processRealImage(srcUrl) {
    setSaved(false);
    setPixelImageUrl('');
    setStep('processing');
    try {
      const image = await loadImageFromUrl(srcUrl);
      realImgElRef.current = image;
      const compressedReal = compressImageElement(image, 820, 0.85);
      setRealImageUrl(compressedReal);
      const pixel = pixelateImageElement(image, gridRef.current);
      // 留出像素化处理动画时间
      window.setTimeout(() => {
        setPixelImageUrl(pixel);
        setStep('result');
      }, 850);
    } catch (error) {
      toast.show('图片处理失败，请重试');
      setStep('camera');
    }
  }

  function applyPixelLevel(grid) {
    setPixelGrid(grid);
    gridRef.current = grid;
    const image = realImgElRef.current;
    if (image) {
      setPixelImageUrl(pixelateImageElement(image, grid));
    }
  }

  function handleFileChange(event) {
    const file = event.target.files && event.target.files[0];
    event.target.value = '';
    if (!file || !file.type.startsWith('image/')) {
      if (file) toast.show('请选择图片文件');
      return;
    }
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
    }
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;
    stopLive();
    processRealImage(url);
  }

  function handleShutter() {
    const video = videoRef.current;
    if (liveOn && video && video.videoWidth && video.videoHeight) {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext('2d').drawImage(video, 0, 0);
      const url = canvas.toDataURL('image/jpeg', 0.92);
      stopLive();
      processRealImage(url);
      return;
    }
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  }

  function handleSample() {
    stopLive();
    processRealImage('assets/photos/photo_sweet_pink.png');
  }

  function handleRetake() {
    setRealImageUrl('');
    setPixelImageUrl('');
    setSaved(false);
    setStep('camera');
  }

  function handleSave() {
    if (saved || !pixelImageUrl) {
      return;
    }
    if (typeof window.app?.addOutfit === 'function') {
      const outfit = window.app.addOutfit({
        name: '街拍·粉色系',
        clothingTags: detectedTags,
        originalImageUrl: realImageUrl,
        pixelAvatarUrl: pixelImageUrl,
        featureText: '拍照识万物：真人穿搭实拍，已自动像素化生成数字形象。',
        sourceLabel: '拍照识万物',
        source: '拍照识万物',
        isGenerated: true,
        liked: false,
        savedAt: new Date().toISOString()
      });
      if (outfit && typeof window.app.setCurrentOutfitId === 'function') {
        window.app.setCurrentOutfitId(outfit.id);
      }
    }
    setSaved(true);
    toast.show('已像素化并存入衣橱', '✨');
    if (typeof onSaved === 'function') {
      window.setTimeout(() => onSaved(), 750);
    }
  }

  const cornerBase = { position: 'absolute', width: 26, height: 26, borderColor: 'rgba(255,255,255,0.85)', borderStyle: 'solid', borderWidth: 0 };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: COLORS.page, fontFamily: FONT }}>
      <style>{`
        @keyframes scanMove { 0% { top: 4%; } 50% { top: 92%; } 100% { top: 4%; } }
        @keyframes pixelPulse { 0%,100% { opacity: 0.25; } 50% { opacity: 0.6; } }
      `}</style>
      <AppStatusBar />
      <NavHeader title="拍照识万物" onBack={onBack} />

      <div style={{ flex: 1, overflow: 'auto', padding: '0 16px 24px' }}>
        {/* Intro banner */}
        <div style={{ marginBottom: 14, borderRadius: 22, padding: 18, background: 'linear-gradient(135deg,#1F1B2E 0%,#7C3AED 45%,#F472B6 100%)', color: COLORS.white, position: 'relative', overflow: 'hidden' }}>
          <Sparkles count={4} style={{ opacity: 0.7 }} />
          <div style={{ position: 'relative' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 10px', borderRadius: 999, background: 'rgba(255,255,255,0.14)', fontSize: 11, fontWeight: 700, marginBottom: 10 }}>
              拍照识万物
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, lineHeight: 1.2, marginBottom: 8 }}>
              看到心动穿搭
              <br />
              随手拍下来
            </div>
            <div style={{ fontSize: 12, lineHeight: 1.7, color: 'rgba(255,255,255,0.82)' }}>
              路上的街拍、橱窗里的款式，拍一张就能自动像素化，存进你的数字衣橱。
            </div>
          </div>
        </div>

        {/* ─── Step: camera ─── */}
        {step === 'camera' && (
          <div>
            <div style={{ position: 'relative', borderRadius: 24, overflow: 'hidden', background: '#12111A', aspectRatio: '3/4', boxShadow: '0 16px 40px rgba(31,27,46,0.18)' }}>
              {liveOn ? (
                <video ref={videoRef} playsInline muted style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
              ) : (
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, textAlign: 'center', color: 'rgba(255,255,255,0.82)' }}>
                  <div style={{ width: 76, height: 76, borderRadius: 24, background: 'rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
                    <svg width="34" height="34" viewBox="0 0 24 24" fill="none"><path d="M3 8a2 2 0 012-2h2l1.5-2h7L18 6h2a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round"/><circle cx="12" cy="12.5" r="3.6" stroke="#fff" strokeWidth="1.6"/></svg>
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>对准穿搭，点击下方按钮拍照</div>
                  <div style={{ fontSize: 12, lineHeight: 1.7, maxWidth: 250 }}>
                    支持实时取景拍摄，也可以从相册选择，或先用示例照片体验像素化效果。
                  </div>
                  {liveError ? <div style={{ marginTop: 12, fontSize: 11, color: '#FCA5A5' }}>{liveError}</div> : null}
                </div>
              )}

              {/* Framing brackets */}
              <div style={{ ...cornerBase, top: 16, left: 16, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 8 }} />
              <div style={{ ...cornerBase, top: 16, right: 16, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 8 }} />
              <div style={{ ...cornerBase, bottom: 16, left: 16, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 8 }} />
              <div style={{ ...cornerBase, bottom: 16, right: 16, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 8 }} />
            </div>

            {/* Live toggle */}
            <div style={{ textAlign: 'center', margin: '12px 0 2px' }}>
              <span
                onClick={liveOn ? stopLive : startLive}
                style={{ fontSize: 13, color: COLORS.primaryDark, fontWeight: 600, cursor: 'pointer', borderBottom: `1px dashed ${COLORS.primaryLight}`, paddingBottom: 2 }}
              >
                {liveOn ? '关闭实时取景' : '开启实时取景'}
              </span>
            </div>

            {/* Camera controls */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 18px 4px' }}>
              <button onClick={() => fileInputRef.current && fileInputRef.current.click()} style={{ border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, width: 64 }}>
                <div style={{ width: 48, height: 48, borderRadius: 16, background: COLORS.white, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(124,58,237,0.10)' }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="16" rx="3" stroke={COLORS.primary} strokeWidth="1.7"/><circle cx="8.5" cy="9.5" r="1.8" stroke={COLORS.primary} strokeWidth="1.7"/><path d="M4 17l5-4 4 3 3-2 4 3" stroke={COLORS.primary} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </div>
                <span style={{ fontSize: 11, color: COLORS.textSec }}>相册</span>
              </button>

              <button onClick={handleShutter} style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 0 }} aria-label="拍照">
                <div style={{ width: 74, height: 74, borderRadius: '50%', background: 'linear-gradient(135deg,#8B5CF6,#F472B6)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 12px 28px rgba(124,58,237,0.32)' }}>
                  <div style={{ width: 60, height: 60, borderRadius: '50%', border: '3px solid #fff' }} />
                </div>
              </button>

              <button onClick={handleSample} style={{ border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, width: 64 }}>
                <div style={{ width: 48, height: 48, borderRadius: 16, background: COLORS.white, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(124,58,237,0.10)' }}>
                  <svg width="22" height="22" viewBox="0 0 24 24"><path d="M12 2l2.4 7.6H22l-6.2 4.6L18.2 22 12 17.3 5.8 22l2.4-7.8L2 9.6h7.6L12 2z" fill={COLORS.accent}/></svg>
                </div>
                <span style={{ fontSize: 11, color: COLORS.textSec }}>示例照片</span>
              </button>
            </div>

            <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handleFileChange} style={{ display: 'none' }} />
          </div>
        )}

        {/* ─── Step: processing ─── */}
        {step === 'processing' && (
          <div style={{ borderRadius: 24, overflow: 'hidden', background: '#12111A', position: 'relative', aspectRatio: '3/4', boxShadow: '0 16px 40px rgba(31,27,46,0.18)' }}>
            {realImageUrl ? <img src={realImageUrl} alt="拍摄的穿搭" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', filter: 'saturate(1.05)' }} /> : null}
            {/* pixel grid overlay */}
            <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(255,255,255,0.18) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.18) 1px, transparent 1px)', backgroundSize: '18px 18px', animation: 'pixelPulse 1.2s ease-in-out infinite' }} />
            {/* scanning line */}
            <div style={{ position: 'absolute', left: '4%', right: '4%', height: 3, borderRadius: 3, background: 'linear-gradient(90deg, transparent, #C4B5FD, #F472B6, transparent)', boxShadow: '0 0 16px rgba(196,181,253,0.9)', animation: 'scanMove 1.6s ease-in-out infinite' }} />
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '18px 16px', background: 'linear-gradient(180deg, transparent, rgba(18,17,26,0.85))', color: '#fff', textAlign: 'center' }}>
              <div style={{ fontSize: 15, fontWeight: 700 }}>正在像素化…</div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.78)', marginTop: 4 }}>识别穿搭并生成你的像素形象</div>
            </div>
          </div>
        )}

        {/* ─── Step: result ─── */}
        {step === 'result' && (
          <div>
            <div style={{ display: 'flex', alignItems: 'stretch', gap: 10 }}>
              <div style={{ flex: 1, position: 'relative', borderRadius: 16, overflow: 'hidden', border: `1px solid ${COLORS.border}`, background: '#000', minHeight: 200 }}>
                <img src={realImageUrl} alt="真人穿搭" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                <span style={{ position: 'absolute', left: 8, bottom: 8, fontSize: 10, fontWeight: 700, color: '#fff', background: 'rgba(31,27,46,0.55)', borderRadius: 6, padding: '2px 7px' }}>真人穿搭</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{ width: 30, height: 30, borderRadius: 15, background: COLORS.white, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(124,58,237,0.18)' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M4 12h14M13 6l6 6-6 6" stroke={COLORS.primary} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </div>
              </div>

              <div style={{ flex: 1, position: 'relative', borderRadius: 16, overflow: 'hidden', border: `1px solid ${COLORS.primaryLight}`, background: 'linear-gradient(180deg,#F6F1FF,#FFF5FA)', minHeight: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {pixelImageUrl ? (
                  <img src={pixelImageUrl} alt="像素形象" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', imageRendering: 'pixelated' }} />
                ) : null}
                <span style={{ position: 'absolute', left: 8, bottom: 8, fontSize: 10, fontWeight: 700, color: COLORS.primaryDark, background: 'rgba(255,255,255,0.85)', borderRadius: 6, padding: '2px 7px' }}>像素形象</span>
              </div>
            </div>

            {/* Pixel granularity control */}
            <div style={{ marginTop: 16, borderRadius: 16, background: COLORS.white, border: `1px solid ${COLORS.border}`, padding: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.dark }}>像素粒度</span>
                <span style={{ fontSize: 11, color: COLORS.textMuted }}>实时调整像素化强度</span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {PIXEL_LEVELS.map((level) => {
                  const active = pixelGrid === level.grid;
                  return (
                    <button
                      key={level.grid}
                      onClick={() => applyPixelLevel(level.grid)}
                      style={{
                        flex: 1,
                        border: `1.5px solid ${active ? COLORS.primary : COLORS.border}`,
                        background: active ? COLORS.primary : COLORS.white,
                        color: active ? COLORS.white : COLORS.textSec,
                        borderRadius: 12,
                        padding: '8px 0',
                        fontFamily: FONT,
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      {level.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Detected tags */}
            <div style={{ marginTop: 14 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.dark, marginBottom: 8 }}>识别到的风格</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {detectedTags.map((tag, index) => (
                  <span key={tag} style={{ fontSize: 12, fontWeight: 600, padding: '5px 12px', borderRadius: 999, background: index === 0 ? COLORS.primaryBgDeep : COLORS.accentLight, color: index === 0 ? COLORS.primaryDark : COLORS.heart }}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom action bar (result only) */}
      {step === 'result' && (
        <div style={{ display: 'flex', gap: 12, padding: '12px 20px 36px', background: COLORS.white, borderTop: `1px solid ${COLORS.border}`, flexShrink: 0 }}>
          <AppButton variant="outline" onClick={handleRetake} style={{ flex: 1 }}>重拍</AppButton>
          <AppButton variant="accent" onClick={handleSave} style={{ flex: 1.4 }} disabled={saved}>
            {saved ? '已存入衣橱 ✓' : '保存到衣橱'}
          </AppButton>
        </div>
      )}

      <style>{`@keyframes toastIn{0%{opacity:0;transform:translate(-50%,-50%) scale(0.8)}100%{opacity:1;transform:translate(-50%,-50%) scale(1)}}`}</style>
      <toast.ToastUI />
    </div>
  );
}

Object.assign(window, { CameraScreen, pixelateImageElement });
