import { useState, useEffect, useRef } from 'react';

// Access the browser's SpeechRecognition API, with vendor prefixes for compatibility
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition;
if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.continuous = false; // Stop listening after a single utterance
  recognition.lang = 'en-US';
  recognition.interimResults = false; // We only want the final, confident transcript
}

export const useSpeechRecognition = () => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  
  // New state to hold the recorded audio data as a Blob
  const [audioBlob, setAudioBlob] = useState(null);

  // Refs to manage the MediaRecorder and audio data chunks
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  
  // Ref to track if the component is still mounted, to prevent memory leaks
  const isMounted = useRef(false);

  useEffect(() => {
    isMounted.current = true;
    return () => { isMounted.current = false; };
  }, []);

  useEffect(() => {
    if (!recognition) return;

    // Event handler for when speech is successfully recognized
    recognition.onresult = (event) => {
      const currentTranscript = event.results[0][0].transcript;
      if (isMounted.current) {
        setTranscript(currentTranscript);
      }
    };
    
    // When recognition ends, we also stop the audio recording to finalize the Blob
    recognition.onend = () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
        mediaRecorderRef.current.stop();
      }
      if (isMounted.current) {
        setIsListening(false);
      }
    };
    
    // Event handler for any recognition errors
    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
        mediaRecorderRef.current.stop();
      }
      if (isMounted.current) {
        setIsListening(false);
      }
    };
  }, []);

  const startListening = async () => {
    if (isListening || !recognition) return;
    try {
      // Request microphone access from the user
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Setup MediaRecorder to capture the raw audio stream
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = []; // Clear any previous recording chunks

      // When audio data is available, push it to our chunks array
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      // When the recording is stopped, assemble the chunks into a single Blob
      mediaRecorderRef.current.onstop = () => {
        const audioBlobResult = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        if (isMounted.current) {
          setAudioBlob(audioBlobResult);
        }
        // Stop the microphone track to turn off the browser's "recording" indicator
        stream.getTracks().forEach(track => track.stop());
      };

      // Start both processes simultaneously
      mediaRecorderRef.current.start();
      setTranscript(''); // Clear previous state
      setAudioBlob(null); // Clear previous state
      recognition.start();
      setIsListening(true);
    } catch (error) {
      console.error("Could not get microphone access:", error);
      alert("Microphone access is required for voice input. Please allow access in your browser settings.");
    }
  };

  // Expose all the necessary state and functions to the component using this hook
  return {
    isListening,
    transcript,
    audioBlob,
    startListening,
    hasRecognitionSupport: !!recognition,
  };
};