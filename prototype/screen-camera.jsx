// screen-camera.jsx — "拍照识万物" camera & pixelation screen

function CameraScreen({ onBack, onSaveToWardrobe }) {
  const [step, setStep] = React.useState('capture');
  const [photo, setPhoto] = React.useState(null);
  const [pixelated, setPixelated] = React.useState(null);
  const [pixelSize, setPixelSize] = React.useState(10);
  const [saved, setSaved] = React.useState(false);
  const fileInputRef = React.useRef(null);
  const cameraInputRef = React.useRef(null);
  const canvasRef = React.useRef(null);

  const handleFile = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setPhoto(ev.target.result);
      setStep('preview');
    };
    reader.readAsDataURL(file);
  };

  const applyPixelation = (size) => {
    const img = new Image();
    img.onload = () => {
      const canvas = canvasRef.current;
      const maxDim = 600;
      let w = img.naturalWidth, h = img.naturalHeight;
      if (w > maxDim || h > maxDim) {
        const r = Math.min(maxDim / w, maxDim / h);
        w = Math.round(w * r);
        h = Math.round(h * r);
      }
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      const pw = Math.max(1, Math.floor(w / size));
      const ph = Math.max(1, Math.floor(h / size));
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, 0, 0, pw, ph);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(canvas, 0, 0, pw, ph, 0, 0, w, h);
      setPixelated(canvas.toDataURL('image/png'));
      setStep('result');
    };
    img.src = photo;
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => {
      onSaveToWardrobe && onSaveToWardrobe({ realPhoto: photo, pixelPhoto: pixelated });
    }, 1600);
  };

  const reset = () => {
    setPhoto(null);
    setPixelated(null);
    setSaved(false);
    setStep('capture');
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: step === 'capture' ? '#0E0B1A' : COLORS.page, fontFamily: FONT }}>
      <canvas ref={canvasRef} style={{ display: 'none' }} />
      <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFile} />
      <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" style={{ display: 'none' }} onChange={handleFile} />

      {/* Status bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 24px 8px', fontFamily: FONT }}>
        <span style={{ fontWeight: 600, fontSize: 15, color: step === 'capture' ? '#fff' : COLORS.dark }}>9:41</span>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', opacity: 0.85 }}>
          <svg width="17" height="11" viewBox="0 0 17 11"><rect x="0" y="7" width="3" height="4" rx="0.6" fill={step === 'capture' ? '#fff' : COLORS.dark} /><rect x="4.5" y="4.5" width="3" height="6.5" rx="0.6" fill={step === 'capture' ? '#fff' : COLORS.dark} /><rect x="9" y="2" width="3" height="9" rx="0.6" fill={step === 'capture' ? '#fff' : COLORS.dark} /><rect x="13.5" y="0" width="3" height="11" rx="0.6" fill={step === 'capture' ? '#fff' : COLORS.dark} /></svg>
        </div>
      </div>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', padding: '2px 16px 12px', gap: 12 }}>
        <div onClick={onBack} style={{ width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', borderRadius: 18, background: step === 'capture' ? 'rgba(255,255,255,0.12)' : COLORS.white }}>
          {IC.back(step === 'capture' ? '#fff' : COLORS.dark, 20)}
        </div>
        <span style={{ fontWeight: 700, fontSize: 17, color: step === 'capture' ? '#fff' : COLORS.dark, letterSpacing: -0.2 }}>拍照识万物</span>
        {step !== 'capture' && (
          <div onClick={reset} style={{ marginLeft: 'auto', fontSize: 13, color: COLORS.primary, fontWeight: 500, cursor: 'pointer', padding: '4px 10px', borderRadius: 10, background: COLORS.primaryBgDeep }}>
            重新拍摄
          </div>
        )}
      </div>

      {step === 'capture' && (
        <CaptureStep
          onCamera={() => cameraInputRef.current && cameraInputRef.current.click()}
          onAlbum={() => fileInputRef.current && fileInputRef.current.click()}
        />
      )}

      {step === 'preview' && photo && (
        <PreviewStep
          photo={photo}
          pixelSize={pixelSize}
          onPixelSizeChange={setPixelSize}
          onPixelate={() => applyPixelation(pixelSize)}
        />
      )}

      {step === 'result' && photo && pixelated && !saved && (
        <ResultStep
          photo={photo}
          pixelated={pixelated}
          pixelSize={pixelSize}
          onPixelSizeChange={(v) => { setPixelSize(v); applyPixelation(v); }}
          onSave={handleSave}
        />
      )}

      {saved && <SavedStep onBack={onSaveToWardrobe} />}
    </div>
  );
}

function CaptureStep({ onCamera, onAlbum }) {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px 48px' }}>
      {/* Viewfinder */}
      <div style={{ flex: 1, width: '100%', maxHeight: 380, position: 'relative', borderRadius: 24, overflow: 'hidden', background: '#1A1525', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
        {/* Corner guides */}
        {[['top:16px', 'left:16px'], ['top:16px', 'right:16px'], ['bottom:16px', 'left:16px'], ['bottom:16px', 'right:16px']].map((pos, i) => {
          const [vt, hz] = pos;
          const isTop = vt.includes('top');
          const isLeft = hz.includes('left');
          return (
            <div key={i} style={{ position: 'absolute', [vt.split(':')[0]]: vt.split(':')[1], [hz.split(':')[0]]: hz.split(':')[1], width: 24, height: 24, borderTop: isTop ? '2.5px solid rgba(255,255,255,0.7)' : 'none', borderBottom: !isTop ? '2.5px solid rgba(255,255,255,0.7)' : 'none', borderLeft: isLeft ? '2.5px solid rgba(255,255,255,0.7)' : 'none', borderRight: !isLeft ? '2.5px solid rgba(255,255,255,0.7)' : 'none', borderRadius: isTop && isLeft ? '6px 0 0 0' : isTop ? '0 6px 0 0' : isLeft ? '0 0 0 6px' : '0 0 6px 0' }} />
          );
        })}
        {/* Center crosshair */}
        <div style={{ width: 40, height: 40, position: 'relative' }}>
          <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: 1, background: 'rgba(255,255,255,0.3)' }} />
          <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: 1, background: 'rgba(255,255,255,0.3)' }} />
        </div>
        {/* Instruction overlay */}
        <div style={{ position: 'absolute', bottom: 16, left: 0, right: 0, textAlign: 'center' }}>
          <div style={{ display: 'inline-block', background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)', borderRadius: 20, padding: '6px 16px' }}>
            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.85)' }}>对准穿搭，自动识别风格</span>
          </div>
        </div>
      </div>

      {/* Tips */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 28, alignSelf: 'stretch' }}>
        {[
          { icon: '👗', text: '路人穿搭' },
          { icon: '🪟', text: '橱窗款式' },
          { icon: '📱', text: '视频截图' },
        ].map((t, i) => (
          <div key={i} style={{ flex: 1, textAlign: 'center', background: 'rgba(255,255,255,0.07)', borderRadius: 14, padding: '10px 6px' }}>
            <div style={{ fontSize: 20, marginBottom: 4 }}>{t.icon}</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.65)' }}>{t.text}</div>
          </div>
        ))}
      </div>

      {/* Action buttons */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
        {/* Album */}
        <div onClick={onAlbum} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
          <div style={{ width: 48, height: 48, borderRadius: 14, background: 'rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><rect x="2" y="2" width="20" height="20" rx="4" stroke="rgba(255,255,255,0.8)" strokeWidth="1.8" /><circle cx="8" cy="8" r="2" stroke="rgba(255,255,255,0.8)" strokeWidth="1.5" /><path d="M2 15l5-4 4 3 3-2 8 6" stroke="rgba(255,255,255,0.8)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
          <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)' }}>相册</span>
        </div>

        {/* Shutter button */}
        <div onClick={onCamera} style={{ cursor: 'pointer' }}>
          <div style={{ width: 72, height: 72, borderRadius: 36, background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: 58, height: 58, borderRadius: 29, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 0 2px rgba(255,255,255,0.4)' }}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" stroke={COLORS.dark} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /><circle cx="12" cy="13" r="4" stroke={COLORS.dark} strokeWidth="1.8" /></svg>
            </div>
          </div>
        </div>

        {/* AI hint */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 48, height: 48, borderRadius: 14, background: `linear-gradient(135deg, ${COLORS.primary}33, ${COLORS.accent}33)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><rect x="4" y="8" width="16" height="12" rx="3" stroke={COLORS.primaryLight} strokeWidth="1.8" /><circle cx="9" cy="14" r="1.5" fill={COLORS.primaryLight} /><circle cx="15" cy="14" r="1.5" fill={COLORS.primaryLight} /><path d="M12 4v4M10 4h4" stroke={COLORS.primaryLight} strokeWidth="1.8" strokeLinecap="round" /></svg>
          </div>
          <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)' }}>AI识别</span>
        </div>
      </div>
    </div>
  );
}

function PreviewStep({ photo, pixelSize, onPixelSizeChange, onPixelate }) {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Photo preview */}
      <div style={{ flex: 1, overflow: 'hidden', margin: '0 16px', borderRadius: 20 }}>
        <img src={photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      </div>

      {/* Controls */}
      <div style={{ padding: '16px 24px 32px', background: COLORS.white, borderTop: `1px solid ${COLORS.border}`, flexShrink: 0 }}>
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 13, color: COLORS.textSec, fontWeight: 500 }}>像素粒度</span>
            <span style={{ fontSize: 13, color: COLORS.primary, fontWeight: 600 }}>{pixelSize}px</span>
          </div>
          <input
            type="range" min="4" max="20" value={pixelSize}
            onChange={(e) => onPixelSizeChange(Number(e.target.value))}
            style={{ width: '100%', accentColor: COLORS.primary }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
            <span style={{ fontSize: 10, color: COLORS.textMuted }}>精细</span>
            <span style={{ fontSize: 10, color: COLORS.textMuted }}>像素感强</span>
          </div>
        </div>
        <button
          onClick={onPixelate}
          style={{ width: '100%', padding: '14px', borderRadius: 24, border: 'none', cursor: 'pointer', background: `linear-gradient(135deg, ${COLORS.primary}, ${COLORS.primaryDark})`, color: '#fff', fontWeight: 700, fontSize: 16, fontFamily: FONT, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><rect x="2" y="2" width="5" height="5" rx="1" fill="white" /><rect x="9" y="2" width="5" height="5" rx="1" fill="white" opacity="0.6" /><rect x="16" y="2" width="6" height="5" rx="1" fill="white" opacity="0.3" /><rect x="2" y="9" width="5" height="5" rx="1" fill="white" opacity="0.6" /><rect x="9" y="9" width="5" height="5" rx="1" fill="white" /><rect x="16" y="9" width="6" height="5" rx="1" fill="white" opacity="0.6" /><rect x="2" y="16" width="5" height="6" rx="1" fill="white" opacity="0.3" /><rect x="9" y="16" width="5" height="6" rx="1" fill="white" opacity="0.6" /><rect x="16" y="16" width="6" height="6" rx="1" fill="white" /></svg>
          开始像素化
        </button>
      </div>
    </div>
  );
}

function ResultStep({ photo, pixelated, pixelSize, onPixelSizeChange, onSave }) {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Side by side comparison */}
      <div style={{ flex: 1, display: 'flex', gap: 10, padding: '0 16px', overflow: 'hidden' }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ borderRadius: 16, overflow: 'hidden', flex: 1, position: 'relative' }}>
            <img src={photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <div style={{ position: 'absolute', bottom: 8, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
              <div style={{ background: 'rgba(0,0,0,0.5)', borderRadius: 12, padding: '3px 12px', fontSize: 11, color: '#fff' }}>原始照片</div>
            </div>
          </div>
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ borderRadius: 16, overflow: 'hidden', flex: 1, position: 'relative', background: 'linear-gradient(135deg, #F3EEFF, #FFF5F9)' }}>
            <img src={pixelated} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', imageRendering: 'pixelated' }} />
            <div style={{ position: 'absolute', bottom: 8, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
              <div style={{ background: `rgba(139,92,246,0.7)`, borderRadius: 12, padding: '3px 12px', fontSize: 11, color: '#fff' }}>像素风格</div>
            </div>
          </div>
        </div>
      </div>

      {/* Pixel size adjustment */}
      <div style={{ padding: '12px 24px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
          <span style={{ fontSize: 12, color: COLORS.textSec }}>调整像素粒度</span>
          <span style={{ fontSize: 12, color: COLORS.primary, fontWeight: 600 }}>{pixelSize}px</span>
        </div>
        <input
          type="range" min="4" max="24" value={pixelSize}
          onChange={(e) => onPixelSizeChange(Number(e.target.value))}
          style={{ width: '100%', accentColor: COLORS.primary }}
        />
      </div>

      {/* Style tags */}
      <div style={{ padding: '10px 24px 0', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {['甜美系', '粉色调', '休闲风', '日系'].map((t, i) => (
          <span key={i} style={{ fontSize: 12, background: i === 0 ? COLORS.primaryBgDeep : COLORS.page, color: i === 0 ? COLORS.primary : COLORS.textSec, padding: '4px 12px', borderRadius: 10, fontWeight: 500 }}>
            {t}
          </span>
        ))}
      </div>

      {/* Save button */}
      <div style={{ padding: '12px 24px 36px', flexShrink: 0 }}>
        <button
          onClick={onSave}
          style={{ width: '100%', padding: '14px', borderRadius: 24, border: 'none', cursor: 'pointer', background: `linear-gradient(135deg, ${COLORS.primary}, ${COLORS.primaryDark})`, color: '#fff', fontWeight: 700, fontSize: 16, fontFamily: FONT, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          保存到衣橱
        </button>
      </div>
    </div>
  );
}

function SavedStep({ onBack }) {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, padding: '0 40px' }}>
      <div style={{ width: 80, height: 80, borderRadius: 40, background: `linear-gradient(135deg, ${COLORS.primary}, ${COLORS.accent})`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 12px 32px rgba(139,92,246,0.35)' }}>
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17l-5-5" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontWeight: 700, fontSize: 20, color: COLORS.dark, marginBottom: 8 }}>已保存到衣橱！</div>
        <div style={{ fontSize: 14, color: COLORS.textSec, lineHeight: 1.6 }}>真人照片和像素风格版本已同步添加到你的穿搭收藏</div>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        {['甜美系', '粉色调', '日系'].map((t, i) => (
          <span key={i} style={{ fontSize: 12, background: COLORS.primaryBgDeep, color: COLORS.primary, padding: '4px 14px', borderRadius: 10, fontWeight: 500 }}>{t}</span>
        ))}
      </div>
      <button
        onClick={onBack}
        style={{ marginTop: 8, padding: '14px 40px', borderRadius: 24, border: 'none', cursor: 'pointer', background: COLORS.dark, color: '#fff', fontWeight: 700, fontSize: 16, fontFamily: FONT }}
      >
        返回衣橱
      </button>
    </div>
  );
}

Object.assign(window, { CameraScreen });
