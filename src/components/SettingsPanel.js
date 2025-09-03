import React, { useState, useEffect } from 'react';

const SettingsPanel = ({ isMuted, onMuteToggle, onVoiceChange }) => {
  const [voices, setVoices] = useState([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState('');

  // The browser loads voices asynchronously, so we need to listen for when they're ready.
  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      if (availableVoices.length > 0) {
        setVoices(availableVoices);
        // Set a default voice if none is selected
        if (!selectedVoiceURI) {
            // Prefer a default female voice, but fall back to the first available
            const defaultFemaleVoice = availableVoices.find(v => v.name.includes('Female') && v.lang.startsWith('en'));
            const defaultVoice = defaultFemaleVoice || availableVoices.find(v => v.lang.startsWith('en')) || availableVoices[0];
            if (defaultVoice) {
                setSelectedVoiceURI(defaultVoice.voiceURI);
                onVoiceChange(defaultVoice);
            }
        }
      }
    };
    
    // Load voices initially
    loadVoices();
    
    // Voices are loaded async, so we need an event listener for when they change
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, [selectedVoiceURI, onVoiceChange]);

  const handleVoiceSelection = (event) => {
    const uri = event.target.value;
    const selected = voices.find(voice => voice.voiceURI === uri);
    if (selected) {
      setSelectedVoiceURI(uri);
      onVoiceChange(selected);
    }
  };

  return (
    <div className="settings-panel">
      <div className="setting-item">
        <label htmlFor="mute-toggle">🔊 Speak Responses</label>
        <input
          id="mute-toggle"
          type="checkbox"
          checked={!isMuted}
          onChange={onMuteToggle}
        />
      </div>
      <div className="setting-item">
        <label htmlFor="voice-select">Voice</label>
        <select id="voice-select" value={selectedVoiceURI} onChange={handleVoiceSelection}>
          {voices
            // Filter for English voices that seem to be male or female for simplicity
            .filter(v => v.lang.startsWith('en') && (v.name.includes('Female') || v.name.includes('Male') || v.name.includes('David') || v.name.includes('Zira')))
            .map(voice => (
              <option key={voice.voiceURI} value={voice.voiceURI}>
                {voice.name} ({voice.lang})
              </option>
            ))
          }
        </select>
      </div>
    </div>
  );
};

export default SettingsPanel;