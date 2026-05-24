// screen-recognizer.jsx - Douyin pause-to-capture recognition flow

function RecognizerScreen({ onBack, onSaved }) {
  const [mediaType, setMediaType] = React.useState('');
  const [previewUrl, setPreviewUrl] = React.useState('');
  const [fileName, setFileName] = React.useState('');
  const [status, setStatus] = React.useState('idle');
  const [savedToast, setSavedToast] = React.useState('');
  const [analysisResult, setAnalysisResult] = React.useState(null);
  const [saveStatus, setSaveStatus] = React.useState('idle');

  const fileInputRef = React.useRef(null);
  const videoRef = React.useRef(null);
  const canvasRef = React.useRef(null);
  const objectUrlRef = React.useRef('');
  const lastPauseMarkRef = React.useRef('');
  const sessionIdRef = React.useRef(0);
  const activeSessionRef = React.useRef(0);
  const isProcessingRef = React.useRef(false);

  React.useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  React.useEffect(() => {
    if (!savedToast) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => setSavedToast(''), 1800);
    return () => window.clearTimeout(timeoutId);
  }, [savedToast]);

  function pushLog(type, detail, payload) {
    if (typeof window !== 'undefined') {
      if (typeof window.app?.api?.recordFrontendEvent === 'function') {
        window.app.api.recordFrontendEvent('info', 'recognizer', type, {
          detail,
          payload: payload || null
        });
      }
    }
  }

  function revokePreviewUrl() {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = '';
    }
  }

  function resetRuntimeState(nextType, nextFileName) {
    setMediaType(nextType);
    setFileName(nextFileName || '');
    setStatus(nextType === 'video' ? 'waiting' : nextType === 'image' ? 'processing' : 'idle');
    setAnalysisResult(null);
    setSaveStatus('idle');
    lastPauseMarkRef.current = '';
    isProcessingRef.current = false;
  }

  function readFileAsDataUrl(file) {
    if (file && typeof file.type === 'string' && file.type.startsWith('image/') && typeof document !== 'undefined') {
      return new Promise((resolve, reject) => {
        const objectUrl = URL.createObjectURL(file);
        const image = new Image();

        image.onload = function onLoad() {
          try {
            const maxSide = 1440;
            const width = image.naturalWidth || image.width;
            const height = image.naturalHeight || image.height;
            const scale = Math.min(1, maxSide / Math.max(width, height));
            const targetWidth = Math.max(1, Math.round(width * scale));
            const targetHeight = Math.max(1, Math.round(height * scale));

            const canvas = document.createElement('canvas');
            canvas.width = targetWidth;
            canvas.height = targetHeight;
            const context = canvas.getContext('2d');

            if (!context) {
              throw new Error('无法创建压缩画布');
            }

            context.drawImage(image, 0, 0, targetWidth, targetHeight);
            const preferredType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
            const nextDataUrl = canvas.toDataURL(preferredType, 0.88);
            URL.revokeObjectURL(objectUrl);
            resolve(nextDataUrl);
          } catch (error) {
            URL.revokeObjectURL(objectUrl);
            reject(error);
          }
        };

        image.onerror = function onError() {
          URL.revokeObjectURL(objectUrl);
          reject(new Error('图片加载失败'));
        };

        image.src = objectUrl;
      }).catch(() => {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = function onLoad() {
            resolve(typeof reader.result === 'string' ? reader.result : '');
          };
          reader.onerror = function onError() {
            reject(new Error('文件读取失败'));
          };
          reader.readAsDataURL(file);
        });
      });
    }

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = function onLoad() {
        resolve(typeof reader.result === 'string' ? reader.result : '');
      };
      reader.onerror = function onError() {
        reject(new Error('文件读取失败'));
      };
      reader.readAsDataURL(file);
    });
  }

  function formatVideoTime(seconds) {
    const safeSeconds = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
    const whole = Math.floor(safeSeconds);
    const mins = Math.floor(whole / 60);
    const secs = whole % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  async function simulateRecognition(payload) {
    const currentSessionId = activeSessionRef.current;
    if (isProcessingRef.current) {
      pushLog('skip', '上一次识别流程还没结束，已忽略本次重复触发', {
        trigger: payload.trigger
      });
      return;
    }

    isProcessingRef.current = true;
    setStatus('processing');

    pushLog(
      'recognize',
      payload.trigger === 'video_pause'
        ? `检测到暂停，准备处理 ${formatVideoTime(payload.captureTime)} 的视频帧`
        : '检测到图片上传，准备调用真实识别接口',
      {
        trigger: payload.trigger,
        fileName: payload.fileName || '',
        captureTime: typeof payload.captureTime === 'number' ? payload.captureTime : null
      }
    );

    try {
      const runtimeRecognizer = window.app?.api?.recognizeClothing;
      if (typeof runtimeRecognizer !== 'function') {
        throw new Error('window.app.api.recognizeClothing 不可用');
      }

      const result = await runtimeRecognizer(payload.imageBase64);

      if (activeSessionRef.current !== currentSessionId) {
        isProcessingRef.current = false;
        return;
      }

      setStatus('done');
      setAnalysisResult({
        ...result,
        originalImageUrl: result.originalImageUrl || payload.imageBase64 || ''
      });
      pushLog('done', '识别成功，可存穿搭', {
        trigger: payload.trigger,
        name: result?.name || '',
        productLinkCount: Array.isArray(result?.productLinks) ? result.productLinks.length : 0
      });
    } catch (error) {
      setStatus('error');
      pushLog('recognize_error', error.message || '识别失败', {
        trigger: payload.trigger,
        fileName: payload.fileName || ''
      });
    } finally {
      isProcessingRef.current = false;
    }
  }

  async function handleImageUpload(file, currentSessionId) {
    const imageBase64 = await readFileAsDataUrl(file);
    if (sessionIdRef.current !== currentSessionId) {
      return;
    }

    await simulateRecognition({
      trigger: 'image_upload',
      fileName: file.name,
      imageBase64
    });
  }

  async function captureCurrentFrame() {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas || !video.videoWidth || !video.videoHeight) {
      pushLog('capture_skip', '视频还没加载完成，当前无法截帧', {
        fileName
      });
      return;
    }

    const captureTime = Number(video.currentTime || 0);
    const pauseMark = captureTime.toFixed(2);
    if (lastPauseMarkRef.current === pauseMark) {
      pushLog('capture_skip', `同一暂停时刻 ${formatVideoTime(captureTime)} 已处理过`, {
        fileName,
        captureTime
      });
      return;
    }

    lastPauseMarkRef.current = pauseMark;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext('2d');
    if (!context) {
      setStatus('error');
      pushLog('capture_error', '无法创建 canvas 上下文', {
        fileName,
        captureTime
      });
      return;
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const imageBase64 = canvas.toDataURL('image/jpeg', 0.92);

    pushLog('captured', `已抓取 ${formatVideoTime(captureTime)} 的暂停帧`, {
      fileName,
      captureTime,
      width: canvas.width,
      height: canvas.height
    });

    await simulateRecognition({
      trigger: 'video_pause',
      fileName,
      captureTime,
      imageBase64
    });
  }

  async function handleUploadChange(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) {
      return;
    }

    const nextType = file.type.startsWith('video/')
      ? 'video'
      : file.type.startsWith('image/')
        ? 'image'
        : '';

    if (!nextType) {
      setStatus('error');
      pushLog('upload_error', '当前只支持图片或视频文件', {
        fileName: file.name,
        mimeType: file.type
      });
      event.target.value = '';
      return;
    }

    sessionIdRef.current += 1;
    const currentSessionId = sessionIdRef.current;
    activeSessionRef.current = currentSessionId;

    revokePreviewUrl();
    const nextPreviewUrl = URL.createObjectURL(file);
    objectUrlRef.current = nextPreviewUrl;

    resetRuntimeState(nextType, file.name);
    setPreviewUrl(nextPreviewUrl);
    pushLog('upload', `已上传${nextType === 'image' ? '图片' : '视频'}：${file.name}`, {
      mediaType: nextType,
      fileName: file.name,
      mimeType: file.type
    });

    if (nextType === 'image') {
      try {
        await handleImageUpload(file, currentSessionId);
      } catch (error) {
        setStatus('error');
        pushLog('recognize_error', error.message || '图片处理失败', {
          mediaType: nextType,
          fileName: file.name
        });
      }
      return;
    }

    pushLog('wait', '视频已准备好，播放后在任意时刻暂停即可自动截帧', {
      mediaType: nextType,
      fileName: file.name
    });
  }

  function handleVideoPause() {
    const video = videoRef.current;
    if (!video || video.ended) {
      return;
    }

    pushLog('pause', `用户在 ${formatVideoTime(video.currentTime)} 触发了暂停`, {
      fileName,
      captureTime: Number(video.currentTime || 0)
    });
    captureCurrentFrame().catch((error) => {
      setStatus('error');
      pushLog('capture_error', error.message || '暂停截帧失败', {
        fileName,
        captureTime: Number(video.currentTime || 0)
      });
    });
  }

  function handleVideoPlay() {
    setStatus('waiting');
    pushLog('play', '视频继续播放，等待下一次暂停', {
      fileName
    });
  }

  function handleReset() {
    sessionIdRef.current += 1;
    activeSessionRef.current = sessionIdRef.current;
    revokePreviewUrl();
    resetRuntimeState('', '');
    setPreviewUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    pushLog('reset', '已清空当前素材');
  }

  async function handleSaveOutfit() {
    if (!analysisResult || saveStatus === 'saving' || typeof window.app?.saveRecognizedOutfitWithPixelAvatar !== 'function') {
      return;
    }

    try {
      setSaveStatus('saving');
      setSavedToast('正在生成像素小人');
      pushLog('save_start', '开始生成像素小人并保存穿搭', {
        name: analysisResult.name || ''
      });

      const outfit = await window.app.saveRecognizedOutfitWithPixelAvatar(analysisResult, analysisResult.originalImageUrl || '');
      setSaveStatus('saved');
      setSavedToast('已收藏进衣橱');
      pushLog('save', '已收藏进衣橱', {
        outfitId: outfit.id,
        name: outfit.name || '',
        hasPixelAvatarUrl: Boolean(outfit.pixelAvatarUrl),
        productLinkCount: Array.isArray(outfit.productLinks) ? outfit.productLinks.length : 0
      });
      if (typeof onSaved === 'function') {
        window.setTimeout(() => {
          onSaved();
        }, 500);
      }
    } catch (error) {
      setSaveStatus('idle');
      setStatus('error');
      setSavedToast('保存失败，请重试');
      pushLog('save_error', error.message || '保存失败');
    }
  }

  const statusMeta = {
    idle: { label: '等待上传', color: '#6B7280', bg: '#F3F4F6' },
    waiting: { label: '视频预览中', color: '#7C3AED', bg: '#F3EEFF' },
    processing: { label: '', color: '#C2410C', bg: '#FFEDD5' },
    done: { label: '可保存', color: '#047857', bg: '#D1FAE5' },
    error: { label: '处理失败', color: '#B91C1C', bg: '#FEE2E2' }
  }[status] || { label: '等待上传', color: '#6B7280', bg: '#F3F4F6' };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: COLORS.page, fontFamily: FONT }}>
      <AppStatusBar />
      <NavHeader title="暂停识万物" onBack={onBack} />

      <div style={{ flex: 1, overflow: 'auto', padding: '0 16px 20px' }}>
        <div style={{ marginBottom: 14, borderRadius: 22, padding: 18, background: 'linear-gradient(135deg,#1F1B2E 0%,#7C3AED 45%,#F472B6 100%)', color: COLORS.white, position: 'relative', overflow: 'hidden' }}>
          <Sparkles count={4} style={{ opacity: 0.7 }} />
          <div style={{ position: 'relative' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 10px', borderRadius: 999, background: 'rgba(255,255,255,0.14)', fontSize: 11, fontWeight: 700, marginBottom: 10 }}>
              抖音识万物
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, lineHeight: 1.2, marginBottom: 8 }}>
              看见喜欢的穿搭
              <br />
              一键存进你的衣橱
            </div>
            <div style={{ fontSize: 12, lineHeight: 1.7, color: 'rgba(255,255,255,0.82)' }}>
              上传图片，或暂停视频停在喜欢的那一帧，识别完成后即可保存。
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gap: 14 }}>
          <div style={{ borderRadius: 20, background: COLORS.white, border: `1px solid ${COLORS.border}`, padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 12 }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.dark }}>素材上传</div>
                <div style={{ fontSize: 12, color: COLORS.textMuted, marginTop: 4 }}>支持图片或视频，视频需要手动播放后暂停才能触发截帧。</div>
              </div>
              {status !== 'processing' && statusMeta.label ? (
                <div style={{ padding: '6px 10px', borderRadius: 999, background: statusMeta.bg, color: statusMeta.color, fontSize: 12, fontWeight: 700 }}>
                  {statusMeta.label}
                </div>
              ) : null}
            </div>

            <label style={{ display: 'block', borderRadius: 18, border: `1.5px dashed ${COLORS.primaryLight}`, background: COLORS.primaryBg, padding: 16, cursor: 'pointer' }}>
              <input ref={fileInputRef} type="file" accept="image/*,video/*" onChange={handleUploadChange} style={{ display: 'none' }} />
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.dark, marginBottom: 4 }}>
                    {fileName || '点击上传图片或视频'}
                  </div>
              <div style={{ fontSize: 12, color: COLORS.textSec }}>
                支持从图片或视频中保存喜欢的穿搭。
              </div>
                </div>
                <div style={{ width: 44, height: 44, borderRadius: 14, background: COLORS.white, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 20px rgba(124,58,237,0.12)' }}>
                  {IC.plus(COLORS.primary, 22)}
                </div>
              </div>
            </label>

            <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
              <AppButton variant="outline" onClick={handleReset} style={{ flex: 1 }}>
                清空素材
              </AppButton>
            </div>
          </div>

          <div style={{ borderRadius: 24, overflow: 'hidden', background: '#12111A', minHeight: 280, position: 'relative', boxShadow: '0 16px 40px rgba(31,27,46,0.18)' }}>
            {!previewUrl && (
              <div style={{ minHeight: 280, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, textAlign: 'center', color: 'rgba(255,255,255,0.8)' }}>
                <div style={{ width: 78, height: 78, borderRadius: 24, background: 'rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
                  {IC.robot(COLORS.white, 34)}
                </div>
                <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>等待导入素材</div>
                <div style={{ fontSize: 12, lineHeight: 1.7, maxWidth: 260 }}>
                  上传图片即可开始识别。
                  <br />
                  视频暂停在喜欢的画面后，也可以直接保存这套穿搭。
                </div>
              </div>
            )}

            {previewUrl && mediaType === 'image' && (
              <div style={{ position: 'relative', minHeight: 280 }}>
                <img src={previewUrl} alt="uploaded preview" style={{ width: '100%', height: 320, objectFit: 'cover', display: 'block' }} />
                <div style={{ position: 'absolute', inset: 'auto 14px 14px 14px', borderRadius: 18, padding: 14, background: 'rgba(18,17,26,0.78)', backdropFilter: 'blur(10px)', color: COLORS.white }}>
                  <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>图片模式</div>
                  <div style={{ fontSize: 12, lineHeight: 1.6, color: 'rgba(255,255,255,0.76)' }}>
                    识别完成后会出现“存穿搭”按钮。
                  </div>
                </div>
              </div>
            )}

            {previewUrl && mediaType === 'video' && (
              <div style={{ position: 'relative' }}>
                <video
                  ref={videoRef}
                  src={previewUrl}
                  controls
                  playsInline
                  onPause={handleVideoPause}
                  onPlay={handleVideoPlay}
                  onEnded={() => pushLog('ended', '视频播放结束，本次未继续触发暂停识别')}
                  style={{ width: '100%', height: 320, objectFit: 'cover', display: 'block', background: '#000' }}
                />
              </div>
            )}

            {status === 'done' && analysisResult && (
              <div style={{ position: 'absolute', right: 16, bottom: 16 }}>
                <button
                  onClick={handleSaveOutfit}
                  disabled={saveStatus === 'saving'}
                  style={{
                    border: 'none',
                    background: saveStatus === 'saving' ? 'linear-gradient(135deg,#9CA3AF,#6B7280)' : 'linear-gradient(135deg,#8B5CF6,#7C3AED)',
                    color: '#fff',
                    borderRadius: 999,
                    padding: '12px 18px',
                    fontFamily: FONT,
                    fontSize: 14,
                    fontWeight: 700,
                    boxShadow: '0 14px 30px rgba(124,58,237,0.28)',
                    cursor: saveStatus === 'saving' ? 'default' : 'pointer'
                  }}
                >
                  {saveStatus === 'saving' ? '生成中...' : '存穿搭'}
                </button>
              </div>
            )}

            {status === 'error' && (
              <div style={{ position: 'absolute', right: 16, bottom: 16 }}>
                <div
                  style={{
                    background: 'rgba(17,24,39,0.78)',
                    color: '#fff',
                    borderRadius: 999,
                    padding: '12px 18px',
                    fontFamily: FONT,
                    fontSize: 14,
                    fontWeight: 700,
                    backdropFilter: 'blur(8px)'
                  }}
                >
                  未识别到穿搭
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <canvas ref={canvasRef} style={{ display: 'none' }} />
      {savedToast && (
        <div style={{ position: 'absolute', left: '50%', bottom: 42, transform: 'translateX(-50%)', padding: '10px 16px', borderRadius: 999, background: 'rgba(17,24,39,0.88)', color: '#fff', fontSize: 12, fontWeight: 600 }}>
          {savedToast}
        </div>
      )}
    </div>
  );
}

Object.assign(window, { RecognizerScreen });
