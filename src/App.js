import React, { useState } from 'react';
import './App.css';
import Login from './components/Login'; // Import the Login component
import ChatWindow from './components/ChatWindow';
import ScoreSummary from './components/ScoreSummary';
import './components/ScoreSummary.css';
import SettingsPanel from './components/SettingsPanel';

function App() {
  // State to hold the logged-in user object {user_id, username}
  const [user, setUser] = useState(null);

  const [sessionSummary, setSessionSummary] = useState(null);
  const [chatKey, setChatKey] = useState(Date.now());
  const [isMuted, setIsMuted] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState(null);

  const handleSessionEnd = (summary) => {
    setSessionSummary(summary);
  };

  const handleRestart = () => {
    window.speechSynthesis.cancel();
    setSessionSummary(null);
    setChatKey(Date.now());
  };
  
  const handleMuteToggle = () => {
    if (!isMuted === true) {
        window.speechSynthesis.cancel();
    }
    setIsMuted(prev => !prev);
  };

  const handleVoiceChange = (voice) => {
    setSelectedVoice(voice);
  };


  // If no user is logged in, show the Login component.
  if (!user) {
    // The `setUser` function is passed down as the `onLogin` prop.
    // When the Login component successfully gets user data from the backend,
    // it will call this function to update the state and switch the view.
    return <Login onLogin={setUser} />;
  }

  // If a user IS logged in, show the main chat application.
  return (
    <div className="App">
      <header className="chat-header">
        <h1>Empathetic AI Companion</h1>
        <span className="username-display">User: {user.username}</span>
      </header>
      
      <SettingsPanel
        isMuted={isMuted}
        onMuteToggle={handleMuteToggle}
        onVoiceChange={handleVoiceChange}
      />
      
      {/* The valid `user` object is now passed down to the ChatWindow */}
      <ChatWindow 
        key={chatKey}
        user={user} 
        onSessionEnd={handleSessionEnd}
        isMuted={isMuted}
        selectedVoice={selectedVoice}
      />
      
      {sessionSummary && <ScoreSummary summary={sessionSummary} onRestart={handleRestart} />}
    </div>
  );
}

export default App;