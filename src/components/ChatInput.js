import React, { useState, useEffect, useRef } from 'react';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';

const ChatInput = ({ 
  onSendMessage, 
  onEndSession, 
  isLoading, 
  isWebcamEnabled, 
  onWebcamToggle 
}) => {
  const [inputValue, setInputValue] = useState('');
  
  // Get all necessary values from our upgraded speech recognition hook
  const { isListening, transcript, audioBlob, startListening, hasRecognitionSupport } = useSpeechRecognition();
  
  // Ref for the hidden file input element
  const fileInputRef = useRef(null);
  // State to hold the user's selected file (can be audio, image, etc.)
  const [selectedFile, setSelectedFile] = useState(null);
  
  // --- DEFINITIVE BUG FIX for Microphone Repetition ---
  // This ref tracks the last transcript we successfully processed.
  const processedTranscriptRef = useRef("");

  // This effect handles the result of a live speech recognition event.
  useEffect(() => {
    // It will only run if we have a NEW, unprocessed transcript and the corresponding audio.
    if (transcript && audioBlob && transcript !== processedTranscriptRef.current) {
      // 1. Mark this transcript as processed to prevent re-sending.
      processedTranscriptRef.current = transcript;

      // 2. Automatically send the message with both text and audio from the live speech.
      //    The video file is null because this is not from a file upload.
      onSendMessage(transcript, audioBlob, null);
      setInputValue(''); // 3. Clear the input field.
    }
  }, [transcript, audioBlob, onSendMessage]);

  // Handler for sending a message typed manually or with an attached file.
  const handleSend = () => {
    // We can send even if the text is empty, as long as a file is attached.
    if (inputValue.trim() || selectedFile) {
      let fileToSend = selectedFile;
      let audioToSend = null;
      let videoToSend = null;

      // Determine if the uploaded file is audio or an image/video frame.
      if (fileToSend) {
        if (fileToSend.type.startsWith('audio/')) {
          audioToSend = fileToSend;
        } else if (fileToSend.type.startsWith('image/')) {
          videoToSend = fileToSend;
        }
      }

      onSendMessage(inputValue, audioToSend, videoToSend);
      
      // Reset all inputs for the next message
      setInputValue('');
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = ""; // Important for allowing re-upload of the same file
      }
    }
  };

  // Handler for sending via the "Enter" key.
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };
  
  // Handler for when a user selects a file from the upload dialog.
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      // Update the input field to give the user feedback that a file is attached.
      setInputValue(`(File: ${file.name})`);
    }
  };

  // Handler to programmatically trigger the hidden file input.
  const handleUploadClick = () => {
    fileInputRef.current.click();
  };
  
  // Dynamic CSS classes to provide visual feedback for button states.
  const micButtonClass = isListening ? "mic-button listening" : "mic-button";
  const webcamButtonClass = isWebcamEnabled ? "webcam-button enabled" : "webcam-button";

  return (
    <div className="chat-input">
      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyPress={handleKeyPress}
        placeholder={isListening ? "Listening..." : "Type, talk, or attach a file..."}
        disabled={isLoading || isListening}
      />
      
      {/* Hidden file input for audio and image uploads */}
      <input 
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        style={{ display: 'none' }}
        accept="audio/*,image/*" // Allow audio and image file types
      />
      
      {/* Visible Upload Button */}
      <button onClick={handleUploadClick} disabled={isLoading} className="upload-button" title="Upload Audio/Image File">
        📎
      </button>

      {/* Live Speech (Microphone) Button */}
      {hasRecognitionSupport && (
        <button onClick={startListening} disabled={isLoading || isListening} className={micButtonClass} title="Speak Message">
          🎤
        </button>
      )}
      
      {/* Webcam Toggle Button */}
      <button onClick={onWebcamToggle} disabled={isLoading} className={webcamButtonClass} title="Toggle Camera">
        📷
      </button>
      
      {/* Send Message Button */}
      <button onClick={handleSend} disabled={isLoading || isListening} title="Send Message">
        ➤
      </button>
      
      {/* End Session Button */}
      <button onClick={onEndSession} disabled={isLoading} className="end-session-button" title="End Session & View Summary">
        ✓
      </button>
    </div>
  );
};

export default ChatInput;