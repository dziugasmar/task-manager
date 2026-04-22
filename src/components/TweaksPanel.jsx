export default function TweaksPanel({ settings, onChange, onClose }) {
  const { darkMode, cardDensity, showFilterBar, boardLayout, swimlaneGrouping } = settings;

  const set = (key, val) => onChange({ ...settings, [key]: val });

  return (
    <>
      <div style={{ position: 'fixed', inset: 0, zIndex: 149 }} onClick={onClose} />
      <div className="tweaks-panel">
        <div className="tweaks-section">
          <div className="tweaks-section-title">Appearance</div>
          <div className="tweaks-row">
            <span className="tweaks-label">Dark mode</span>
            <button className={`toggle-switch ${darkMode ? 'on' : ''}`} onClick={() => set('darkMode', !darkMode)} />
          </div>
          <div className="tweaks-row">
            <span className="tweaks-label">Filter bar</span>
            <button className={`toggle-switch ${showFilterBar ? 'on' : ''}`} onClick={() => set('showFilterBar', !showFilterBar)} />
          </div>
        </div>

        <div className="tweaks-section">
          <div className="tweaks-section-title">Card density</div>
          <div className="tweaks-seg">
            {['comfortable','compact'].map(d => (
              <button key={d} className={`tweaks-seg-btn ${cardDensity === d ? 'active' : ''}`}
                onClick={() => set('cardDensity', d)}>
                {d.charAt(0).toUpperCase() + d.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="tweaks-section">
          <div className="tweaks-section-title">Board layout</div>
          <div className="tweaks-seg" style={{ flexWrap: 'wrap' }}>
            {[['classic','Classic'],['dense','Dense'],['timeline','Timeline']].map(([v,l]) => (
              <button key={v} className={`tweaks-seg-btn ${boardLayout === v ? 'active' : ''}`}
                onClick={() => set('boardLayout', v)}>
                {l}
              </button>
            ))}
          </div>
        </div>

        <div className="tweaks-section">
          <div className="tweaks-section-title">Swimlane grouping</div>
          <div className="tweaks-seg">
            {[['none','None'],['priority','Priority'],['tag','Tag']].map(([v,l]) => (
              <button key={v} className={`tweaks-seg-btn ${swimlaneGrouping === v ? 'active' : ''}`}
                onClick={() => set('swimlaneGrouping', v)}>
                {l}
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
