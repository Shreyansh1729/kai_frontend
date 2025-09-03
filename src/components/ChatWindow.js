import React, { useState, useEffect, useRef } from 'react';
import Message from './Message';
import ChatInput from './ChatInput';
import { speak } from '../utils/tts';
import WebcamView from './WebcamView';

const ChatWindow = ({ user, onSessionEnd, isMuted, selectedVoice }) => {
  const [messages, setMessages] = useState([
    { sender: 'ai', text: `Hello ${user.username}, I'm Kai. I'm here to listen. What's on your mind today?` }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [streamingResponse, setStreamingResponse] = useState("");
  const [isWebcamEnabled, setIsWebcamEnabled] = useState(false);
  
  const sessionIdRef = useRef(null);
  const webcamRef = useRef(null);
  const latestFrame = useRef(null);
  const messagesEndRef = useRef(null);
  const isInitialMount = useRef(true);

  // --- NEW: WEBSOCKET LISTENER ---
  useEffect(() => {
    // Establish WebSocket connection when the component mounts and user is logged in
    const ws = new WebSocket(`ws://127.0.0.1:8000/ws/${user.id}`);

    ws.onopen = () => {
      console.log("WebSocket connection established.");
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      // Listen for proactive messages from the backend
      if (data.type === "analysis_complete") {
        console.log("Received analysis completion message:", data.payload.message);
        // When the backend pushes a message, add it to the chat
        setMessages(prev => [...prev, { sender: 'ai', text: data.payload.message }]);
      }
    };

    ws.onclose = () => {
      console.log("WebSocket connection closed.");
    };
    
    ws.onerror = (error) => {
        console.error("WebSocket error:", error);
    };

    // Clean up the connection when the component unmounts
    return () => {
      ws.close();
    };
  }, [user.id]); // Reconnect if the user ID ever changes

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamingResponse]);
  
  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    if (isInitialMount.current) {
      isInitialMount.current = false;
    } else if (lastMessage && lastMessage.sender === 'ai' && lastMessage.text) {
      speak(lastMessage.text, selectedVoice, isMuted);
    }
  }, [messages, selectedVoice, isMuted]);

  const handleCaptureFrame = (frameBlob) => {
    latestFrame.current = frameBlob;
  };

  // This function handles the user's immediate request. The UI is not blocked.
  const handleSendMessage = async (userMessage, audioBlob = null, videoBlob = null) => {
    if (isLoading) return;
    setIsLoading(true);

    let frameToUpload = videoBlob;
    if (isWebcamEnabled && webcamRef.current) {
        webcamRef.current.captureFrame();
        await new Promise(resolve => setTimeout(resolve, 100)); 
        frameToUpload = latestFrame.current;
    }

    setMessages(prev => [...prev, { sender: 'user', text: userMessage }]);
    
    let fullResponse = "";

    try {
      const formData = new FormData();
      formData.append('user_id', user.id); 
      formData.append('message', userMessage);
      if (audioBlob) formData.append('audio_file', audioBlob, 'user_audio.webm');
      if (frameToUpload) formData.append('video_frame', frameToUpload, 'user_frame.jpg');
      
      latestFrame.current = null; 

      const response = await fetch('http://127.0.0.1:8000/chat/stream', {
        method: 'POST',
        body: formData,
      });

      if (!response.body) return;
      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        const lines = chunk.split('\n\n');
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const jsonStr = line.substring(6);
            if (jsonStr) {
              const data = JSON.parse(jsonStr);
              if (data.session_id && !sessionIdRef.current) {
                  sessionIdRef.current = data.session_id;
              }
              if (data.token) {
                fullResponse += data.token;
                setStreamingResponse(prev => prev + data.token);
              }
            }
          }
        }
      }
    } catch (error) {
      console.error("Error fetching AI stream:", error);
      fullResponse = "I'm sorry, I'm having trouble connecting. Please try again.";
    } finally {
      setMessages(prev => [...prev, { sender: 'ai', text: fullResponse }]);
      setStreamingResponse("");
      setIsLoading(false);
    }
  };
  
  const handleEndSession = async () => {
    // This now correctly uses the session ID stored in the ref.
    if (!sessionIdRef.current) {
      alert("Please send at least one message before ending the session.");
      return;
    }
    setIsLoading(true);
    try {
      const response = await fetch(`http://127.0.0.1:8000/session/${sessionIdRef.current}/end`, {
        method: 'POST',
      });
      if (!response.ok) throw new Error('Could not fetch session summary.');
      const summaryData = await response.json();
      onSessionEnd(summaryData);
    } catch (error) {
      console.error("Error ending session:", error);
      alert("Sorry, there was an error retrieving your session summary.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <WebcamView ref={webcamRef} isEnabled={isWebcamEnabled} onCapture={handleCaptureFrame} />
      <div className="chat-window">
        {messages.map((msg, index) => (
          <Message key={index} sender={msg.sender} text={msg.text} />
        ))}
        {streamingResponse && <Message sender="ai" text={streamingResponse} />}
        {isLoading && !streamingResponse && <div className="loading-indicator">Kai is thinking...</div>}
        <div ref={messagesEndRef} />
      </div>
      <ChatInput onSendMessage={handleSendMessage} onEndSession={handleEndSession} isLoading={isLoading} isWebcamEnabled={isWebcamEnabled} onWebcamToggle={() => setIsWebcamEnabled(prev => !prev)} />
    </>
  );
};

export default ChatWindow;