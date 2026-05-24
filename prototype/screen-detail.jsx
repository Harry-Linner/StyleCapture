// screen-detail.jsx — Outfit detail + Collections screens

/* ─── Outfit Detail Screen ─── */
function DetailScreen({ outfit, onBack, onTabChange }) {
  const [liked, setLiked] = React.useState(outfit?.liked || false);
  const [bookmarked, setBookmarked] = React.useState(false);
  const toast = useToast();
  if (!outfit) return null;
  const description = getOutfitDescription(outfit);
  const products = getOutfitProducts(outfit);
  const tags = getOutfitTags(outfit);
  const sourceLabel = getOutfitSourceLabel(outfit);
  const savedDate = formatOutfitSavedDate(outfit);

  const sideActions = [
  { icon: () => liked ? IC.heartFill(COLORS.heart, 20) : IC.heart('#fff', 20),
    action: () => { setLiked(!liked); toast.show(liked ? '已取消喜欢' : '已添加到喜欢', liked ? '🤍' : '❤️'); },
    label: '喜欢' },
  { icon: () => IC.share('#fff', 20),
    action: () => { toast.show('链接已复制，快去分享吧~', '🔗'); },
    label: '分享' },
  { icon: () => IC.bookmark(bookmarked ? COLORS.primary : '#fff', 20),
    action: () => { setBookmarked(!bookmarked); toast.show(bookmarked ? '已取消收藏' : '已加入收藏夹', bookmarked ? '📖' : '⭐'); },
    label: '收藏' },
  { icon: () => IC.copy('#fff', 20),
    action: () => { toast.show('穿搭信息已复制', '📋'); },
    label: '复制' }];


  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: COLORS.page, fontFamily: FONT }}>
      <AppStatusBar />
      <NavHeader title="穿搭详情" onBack={onBack} rightIcon={IC.edit(COLORS.textSec, 20)} />

      <div style={{ flex: 1, overflow: 'auto' }}>
        {/* Outfit display — dual column */}
        <div style={{ margin: '0 16px 16px', display: 'flex', gap: 10 }}>
          {/* Left: generated pixel avatar */}
          <div style={{ flex: 1, position: 'relative', borderRadius: 16, background: 'linear-gradient(180deg,#F3EEFF 0%,#FFF5F9 100%)', padding: '16px 8px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 240 }}>
            <OutfitImage outfit={outfit} alt={outfit.name} style={{ height: 150, maxWidth: '88%', objectFit: 'contain' }} />
            <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
              {(tags.length > 0 ? tags.slice(0, 2) : ['像素小人']).map((tag, index) => (
                <span key={index} style={{ fontSize: 10, background: index === 0 ? COLORS.primaryBgDeep : COLORS.accentLight, color: index === 0 ? COLORS.primary : COLORS.heart, padding: '2px 8px', borderRadius: 8, fontWeight: 500 }}>{tag}</span>
              ))}
            </div>
            {/* Side action buttons */}
            <div style={{ position: 'absolute', left: 6, top: '50%', transform: 'translateY(-50%)', display: 'flex', flexDirection: 'column', gap: 6 }}>
              {sideActions.map((a, i) =>
              <div key={i} onClick={a.action} style={{ width: 28, height: 28, borderRadius: 14, background: 'rgba(0,0,0,0.2)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'transform 0.15s', active: { transform: 'scale(0.9)' } }}>
                  {a.icon()}
                </div>
              )}
            </div>
          </div>
          {/* Right: original screenshot */}
          <div style={{ flex: 1, borderRadius: 16, background: '#F9FAFB', border: '1.5px dashed #E5E7EB', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 240, gap: 8, position: 'relative', overflow: 'hidden' }}>
            {outfit.originalImageUrl ? (
              <>
                <img src={outfit.originalImageUrl} alt="真实穿搭图" style={{ width: '100%', height: '100%', minHeight: 240, objectFit: 'cover', display: 'block' }} />
                <span style={{ position: 'absolute', left: 10, bottom: 10, fontSize: 11, fontWeight: 700, color: '#fff', background: 'rgba(31,27,46,0.55)', borderRadius: 8, padding: '3px 9px' }}>真人穿搭图</span>
              </>
            ) : (
              <>
                <div style={{ width: '100%', height: '100%', position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#FFF5F9 0%,#F3EEFF 50%,#EDE9FE 100%)', opacity: 0.4 }}></div>
                <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none"><rect x="2" y="4" width="20" height="16" rx="3" stroke={COLORS.textMuted} strokeWidth="1.5"/><circle cx="8.5" cy="10" r="2" stroke={COLORS.textMuted} strokeWidth="1.5"/><path d="M2 16l5-4 3 2 5-5 7 7" stroke={COLORS.textMuted} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  <span style={{ fontSize: 11, color: COLORS.textMuted, textAlign: 'center', lineHeight: 1.4 }}>真实穿搭图</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Source info */}
        <div style={{ padding: '0 20px 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill={COLORS.primary}><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z" /></svg>
              <span style={{ fontSize: 13, color: COLORS.textSec }}>来自{sourceLabel}</span>
            </div>
            <span style={{ fontSize: 12, color: COLORS.textMuted }}>{savedDate ? `${savedDate} 收藏` : '已收藏'}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 16, overflow: 'hidden' }}>
              <img src={ASSETS.avatars.user} alt="creator" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <span style={{ fontSize: 14, color: COLORS.dark, fontWeight: 500 }}>{outfit.name || '未命名穿搭'}</span>
            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 3 }}>
              {IC.heartFill('#ddd', 14)}
              <span style={{ fontSize: 12, color: COLORS.textMuted }}>{products.length} 个链接</span>
            </div>
          </div>
        </div>

        {/* Outfit description */}
        <div style={{ padding: '0 20px 18px' }}>
          <div style={{ borderRadius: 16, background: COLORS.white, border: `1px solid ${COLORS.border}`, padding: 14 }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: COLORS.dark, marginBottom: 8 }}>配装描述</div>
            <div style={{ fontSize: 12, color: COLORS.textSec, lineHeight: 1.7 }}>{description}</div>
          </div>
        </div>

        {/* Related products */}
        <div style={{ padding: '0 20px 24px' }}>
          <div style={{ fontWeight: 700, fontSize: 15, color: COLORS.dark, marginBottom: 12 }}>相关商品 <span style={{ color: COLORS.textMuted, fontWeight: 400 }}>({products.length})</span></div>
          {products.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
            {products.slice(0, 6).map((p, index) =>
            <div key={`${p.url}-${index}`} style={{ cursor: 'pointer', minWidth: 0 }} onClick={() => p.url ? window.open(p.url, '_blank') : toast.show('暂无商品链接', '🔍')}>
                <div style={{ aspectRatio: '1', borderRadius: 12, background: 'linear-gradient(135deg,#F3EEFF,#FFF5F9)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 6, overflow: 'hidden' }}>
                  {p.picUrl
                    ? <img src={p.picUrl} alt={p.title || '商品'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : <OutfitImage outfit={outfit} alt={p.title || '商品'} style={{ height: 48, maxWidth: '80%', objectFit: 'contain' }} />
                  }
                </div>
                <div style={{ fontSize: 11, color: COLORS.text, lineHeight: 1.3, marginBottom: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.title || '商品链接'}</div>
                <div style={{ fontSize: 12, color: COLORS.heart, fontWeight: 600 }}>{p.price ? `¥${p.price}` : (p.shopTitle || '查看同款')}</div>
              </div>
            )}
          </div>
          ) : (
            <div style={{ padding: '22px 12px', borderRadius: 14, background: COLORS.white, color: COLORS.textMuted, fontSize: 12, textAlign: 'center' }}>暂无商品链接</div>
          )}
        </div>
      </div>

      {/* Bottom action bar */}
      <div style={{ display: 'flex', gap: 12, padding: '12px 20px 36px', background: COLORS.white, borderTop: `1px solid ${COLORS.border}`, flexShrink: 0 }}>
        <AppButton variant="outline" onClick={() => { setBookmarked(true); toast.show('已加入收藏夹', '⭐'); }} style={{ flex: 1 }}>
          {IC.bookmark(COLORS.textSec, 16)} 加入收藏夹
        </AppButton>
        <AppButton variant="pink" onClick={() => toast.show('正在搜索同款商品...', '🔍')} style={{ flex: 1.2 }}>查看同款</AppButton>
      </div>

      {/* Toast animation */}
      <style>{`@keyframes toastIn{0%{opacity:0;transform:translate(-50%,-50%) scale(0.8)}100%{opacity:1;transform:translate(-50%,-50%) scale(1)}}`}</style>
      <toast.ToastUI />
    </div>);

}

/* ─── Collections Screen ─── */
function CollectionsScreen({ onBack, onOutfitTap, onTabChange }) {
  const [selectedCol, setSelectedCol] = React.useState(null);
  const { outfits, collections } = useAppStateSnapshot();
  const toast = useToast();

  // Get outfits for the selected collection using runtime state.
  const getCollectionOutfits = (colId) => {
    const collection = collections.find((item) => item.id === colId);
    const outfitIds = collection?.outfitIds || [];
    return outfitIds.map(id => outfits.find(o => o.id === id)).filter(Boolean);
  };

  const selectedOutfits = selectedCol ? getCollectionOutfits(selectedCol) : [];
  const selectedCollection = collections.find(c => c.id === selectedCol);
  const handleCreateCollection = () => {
    const rawName = window.prompt('请输入收藏夹名称');
    const name = String(rawName || '').trim();
    if (!name) {
      return;
    }

    if (typeof window.app?.createCollection !== 'function') {
      toast.show('新建收藏夹不可用');
      return;
    }

    const created = window.app.createCollection(name);
    if (created) {
      setSelectedCol(created.id);
      toast.show(`已新建收藏夹：${created.name}`);
    }
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: COLORS.page, fontFamily: FONT }}>
      <AppStatusBar />
      <NavHeader title="我的收藏夹" onBack={onBack} rightLabel="管理" onRight={() => {}} />

      <div style={{ flex: 1, overflow: 'auto', padding: '0 16px' }}>
        {/* Collections grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
          {/* Create new */}
          <div onClick={handleCreateCollection} style={{ cursor: 'pointer' }}>
            <div style={{ aspectRatio: '1', borderRadius: 16, background: COLORS.white, border: `2px dashed ${COLORS.border}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              {IC.plus(COLORS.textMuted, 28)}
            </div>
            <div style={{ textAlign: 'center', marginTop: 6, fontSize: 12, color: COLORS.textSec }}>新建收藏夹</div>
          </div>

          {/* Existing collections */}
          {collections.map((col) =>
          <div key={col.id} onClick={() => setSelectedCol(selectedCol === col.id ? null : col.id)} style={{ cursor: 'pointer' }}>
              <div style={{ aspectRatio: '1', borderRadius: 16, background: `linear-gradient(135deg, ${col.color}, ${col.color}88)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, position: 'relative', border: selectedCol === col.id ? `2px solid ${COLORS.primary}` : '2px solid transparent', transition: 'border 0.2s', overflow: 'hidden' }}>
                {col.folderImage
                  ? <img src={col.folderImage} alt={col.name} style={{ width: 52, height: 52, objectFit: 'contain' }} />
                  : <span style={{ fontSize: 28 }}>{col.emoji}</span>
                }
                <div style={{ position: 'absolute', bottom: 4, right: 4, background: 'rgba(255,255,255,0.7)', borderRadius: 10, padding: '2px 6px', fontSize: 10, color: COLORS.textSec, fontWeight: 500 }}>{(col.outfitIds || []).length}套</div>
              </div>
              <div style={{ textAlign: 'center', marginTop: 6 }}>
                <div style={{ fontSize: 12, color: COLORS.dark, fontWeight: 500 }}>{col.name}</div>
                <div style={{ fontSize: 11, color: COLORS.textMuted }}>{(col.outfitIds || []).length}套</div>
              </div>
            </div>
          )}
        </div>

        {/* Collection outfits */}
        {selectedCol && selectedCollection &&
        <div>
            <div style={{ fontWeight: 700, fontSize: 15, color: COLORS.dark, marginBottom: 12 }}>
              {selectedCollection.name}收藏 <span style={{ color: COLORS.textMuted, fontWeight: 400 }}>({selectedOutfits.length})</span>
            </div>
            {selectedOutfits.length > 0 ?
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, paddingBottom: 20 }}>
                {selectedOutfits.map((o) =>
              <OutfitCard key={o.id} outfit={o} small onTap={() => onOutfitTap && onOutfitTap(o)} />
              )}
                {/* Add more placeholder */}
                <div onClick={() => {}} style={{ aspectRatio: '3/4', borderRadius: 14, background: COLORS.white, border: `2px dashed ${COLORS.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                  {IC.plus(COLORS.textMuted, 24)}
                </div>
              </div>
            :
            <div style={{ textAlign: 'center', padding: '40px 0', color: COLORS.textMuted, fontSize: 13 }}>
                这个收藏夹还没有穿搭哦~
              </div>
            }
          </div>
        }
      </div>

      <TabBar active="collections" onChange={onTabChange || ((tab) => { if (tab === 'home') onBack && onBack(); })} />
      <toast.ToastUI />
    </div>);

}

Object.assign(window, { DetailScreen, CollectionsScreen });
