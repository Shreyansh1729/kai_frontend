export const speak = (text, voice, isMuted) => {
    // If the user has muted speech, do nothing.
    if (isMuted) {
      return;
    }
    
    if (!window.speechSynthesis) {
      console.warn("Sorry, your browser does not support text-to-speech.");
      return;
    }
    
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    
    // If a specific voice object has been selected, use it.
    if (voice) {
      utterance.voice = voice;
    }
    
    window.speechSynthesis.speak(utterance);
  };