// screen-chat.jsx — AI companion chat screen

function ChatScreen({ onBack, onTabChange }) {
  const [messages, setMessages] = React.useState([
  { id: 1, from: 'ai', text: '嘻嘻！我是你的穿搭闺蜜 💜\n今天想听你分享什么呢？' }]
  );
  const [inputText, setInputText] = React.useState('');
  const [showOutfitPicker, setShowOutfitPicker] = React.useState(false);
  const [aiThinking, setAiThinking] = React.useState(false);
  const chatEndRef = React.useRef(null);

  React.useEffect(() => {
    chatEndRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  const sendMessage = (text) => {
    if (!text.trim()) return;
    const newMsg = { id: Date.now(), from: 'user', text };
    setMessages((prev) => [...prev, newMsg]);
    setInputText('');

    // Simulate AI response
    if (text.includes('穿') || text.includes('约会') || text.includes('哪套')) {
      setShowOutfitPicker(true);
      setTimeout(() => {
        setMessages((prev) => [...prev, { id: Date.now() + 1, from: 'ai', type: 'outfit_compare', outfitA: MOCK_OUTFITS[0], outfitB: MOCK_OUTFITS[2] }]);
        setTimeout(() => {
          setAiThinking(true);
          setTimeout(() => {
            setAiThinking(false);
            setMessages((prev) => [...prev, { id: Date.now() + 2, from: 'ai', text: '我更喜欢方案 A 呀！\n粉色真的太温柔了，显得整个人甜甜的～而且很有约会氛围感！你一定会很美 💕', hasQuickReplies: true }]);
          }, 1500);
        }, 500);
      }, 800);
    } else {
      setAiThinking(true);
      setTimeout(() => {
        setAiThinking(false);
        setMessages((prev) => [...prev, { id: Date.now() + 1, from: 'ai', text: '好呀！有什么穿搭问题都可以问我哦～\n我可以帮你对比两套穿搭，给你一些建议 💜' }]);
      }, 1200);
    }
  };

  const sendAiMessage = async (text) => {
    const safeText = String(text || '').trim();
    if (!safeText || aiThinking) return;

    const history = messages
      .filter((msg) => msg && (msg.from === 'user' || msg.from === 'ai') && typeof msg.text === 'string')
      .map((msg) => ({ from: msg.from, text: msg.text }));
    const userMessage = { id: Date.now(), from: 'user', text: safeText };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setShowOutfitPicker(false);
    setAiThinking(true);

    try {
      if (typeof window.app?.chatWithBestie !== 'function') {
        throw new Error('local ai bestie chain unavailable');
      }

      const reply = await window.app.chatWithBestie(safeText, { history });
      const normalizedReply = String(reply || '').trim();
      if (!normalizedReply) {
        throw new Error('empty ai bestie reply');
      }

      setMessages((prev) => [...prev, { id: Date.now() + 1, from: 'ai', text: normalizedReply }]);
    } catch (error) {
      if (typeof window.app?.api?.recordFrontendEvent === 'function') {
        window.app.api.recordFrontendEvent('error', 'ai_bestie', 'chat_screen_real_reply_failed', {
          messageLength: safeText.length
        }, error);
      }
      setMessages((prev) => [...prev, {
        id: Date.now() + 1,
        from: 'ai',
        text: '本地 AI 闺蜜链路还没有连通，请先确认服务已启动并配置了 LLM_API_KEY。'
      }]);
    } finally {
      setAiThinking(false);
    }
  };

  const quickReplies = ['换一组看看', '告诉我原因'];

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: COLORS.page, fontFamily: FONT }}>
      <AppStatusBar />

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 16px 10px', background: COLORS.white }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 32, height: 32, borderRadius: 16, overflow: 'hidden', background: 'linear-gradient(135deg,#6366F1,#8B5CF6)' }}>
            <img src={ASSETS.avatars.ai} alt="AI闺蜜" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <span style={{ fontWeight: 700, fontSize: 17, color: COLORS.dark }}>AI闺蜜</span>
        </div>
        <span style={{ fontSize: 14, color: COLORS.textSec, cursor: 'pointer' }}>对话记录</span>
      </div>

      {/* Chat area */}
      <div style={{ flex: 1, overflow: 'auto', padding: '16px' }}>
        {messages.map((msg) =>
        <div key={msg.id}>
            {msg.from === 'ai' && !msg.type &&
          <div style={{ display: 'flex', gap: 8, marginBottom: 16, alignItems: 'flex-start' }}>
                <div style={{ width: 28, height: 28, borderRadius: 14, overflow: 'hidden', flexShrink: 0, marginTop: 2 }}>
                  <img src={ASSETS.avatars.ai} alt="AI" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div style={{ background: COLORS.white, borderRadius: '4px 16px 16px 16px', padding: '12px 16px', maxWidth: '78%', fontSize: 14, color: COLORS.text, lineHeight: 1.6, boxShadow: '0 1px 4px rgba(0,0,0,0.04)', whiteSpace: 'pre-line' }}>
                  {msg.text}
                </div>
              </div>
          }

            {msg.from === 'user' &&
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
                <div style={{ background: `linear-gradient(135deg, ${COLORS.primary}, ${COLORS.primaryDark})`, borderRadius: '16px 4px 16px 16px', padding: '12px 16px', maxWidth: '78%', fontSize: 14, color: COLORS.white, lineHeight: 1.6 }}>
                  {msg.text}
                </div>
              </div>
          }

            {msg.type === 'outfit_compare' &&
          <div style={{ display: 'flex', gap: 8, marginBottom: 16, alignItems: 'flex-start' }}>
                <div style={{ width: 28, height: 28, borderRadius: 14, overflow: 'hidden', flexShrink: 0, marginTop: 2 }}>
                  <img src={ASSETS.avatars.ai} alt="AI" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  {[{ label: '方案 A', outfit: msg.outfitA }, { label: '方案 B', outfit: msg.outfitB }].map((plan, i) =>
              <div key={i} style={{ borderRadius: 16, background: COLORS.white, padding: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', width: 120 }}>
                      <div style={{ borderRadius: 12, background: 'linear-gradient(180deg,#F3EEFF,#FFF5F9)', padding: '8px 4px', display: 'flex', justifyContent: 'center', overflow: 'hidden' }}>
                        <img src={OUTFIT_CHAR_MAP[plan.outfit.outfit % OUTFIT_CHAR_MAP.length]} alt={plan.label} style={{ height: 80, maxWidth: '90%', objectFit: 'contain' }} />
                      </div>
                      <div style={{ textAlign: 'center', marginTop: 6, fontSize: 12, color: COLORS.textSec, fontWeight: 500 }}>{plan.label}</div>
                    </div>
              )}
                </div>
              </div>
          }

            {msg.hasQuickReplies &&
          <div style={{ display: 'flex', gap: 8, marginBottom: 16, paddingLeft: 36 }}>
                {quickReplies.map((qr, i) =>
            <div key={i} onClick={() => sendMessage(qr)} style={{ padding: '8px 16px', borderRadius: 20, border: `1.5px solid ${COLORS.border}`, background: COLORS.white, fontSize: 13, color: COLORS.textSec, cursor: 'pointer', fontWeight: 500, transition: 'all 0.2s' }}>
                    {qr}
                  </div>
            )}
              </div>
          }
          </div>
        )}

        {aiThinking &&
        <div style={{ display: 'flex', gap: 8, marginBottom: 16, alignItems: 'flex-start' }}>
            <div style={{ width: 28, height: 28, borderRadius: 14, overflow: 'hidden', flexShrink: 0 }}>
              <img src={ASSETS.avatars.ai} alt="AI" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div style={{ background: COLORS.white, borderRadius: '4px 16px 16px 16px', padding: '12px 20px', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
              <div style={{ display: 'flex', gap: 4 }}>
                {[0, 1, 2].map((i) =>
              <div key={i} style={{ width: 6, height: 6, borderRadius: 3, background: COLORS.primaryLight, animation: `dotBounce 1.2s ease-in-out ${i * 0.2}s infinite` }}></div>
              )}
              </div>
            </div>
          </div>
        }
        <div ref={chatEndRef}></div>
      </div>

      {/* Predefined quick messages */}
      {messages.length <= 1 &&
      <div style={{ padding: '0 16px 8px', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {['今天约会穿哪套好呢？', '帮我看看这套搭配', '想要日常通勤穿搭建议'].map((q, i) =>
        <div key={i} onClick={() => sendMessage(q)} style={{ padding: '8px 14px', borderRadius: 20, background: COLORS.white, border: `1px solid ${COLORS.border}`, fontSize: 12, color: COLORS.textSec, cursor: 'pointer' }}>
              {q}
            </div>
        )}
        </div>
      }

      {/* Input bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px 32px', background: COLORS.white, borderTop: `1px solid ${COLORS.border}`, flexShrink: 0 }}>
        <input
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendAiMessage(inputText)}
          placeholder="和闺蜜聊聊穿搭吧~"
          style={{ flex: 1, padding: '10px 16px', borderRadius: 24, border: `1.5px solid ${COLORS.border}`, background: COLORS.page, fontSize: 14, fontFamily: FONT, outline: 'none', color: COLORS.text }} />
        
        <div onClick={() => sendAiMessage(inputText)} style={{ width: 38, height: 38, borderRadius: 19, background: `linear-gradient(135deg, ${COLORS.primary}, ${COLORS.primaryDark})`, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}>
          {IC.send('#fff', 18)}
        </div>
      </div>

      <style>{`@keyframes dotBounce{0%,80%,100%{transform:translateY(0)}40%{transform:translateY(-6px)}}`}</style>

      <TabBar active="ai" onChange={onTabChange} />
    </div>);

}

Object.assign(window, { ChatScreen });
