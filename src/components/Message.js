import React from 'react';

// This component displays a single chat message.
// The `sender` prop determines the styling ('user' or 'ai').
const Message = ({ sender, text }) => {
  return (
    <div className={`message ${sender}`}>
      <div className="content">
        {text}
      </div>
    </div>
  );
};

export default Message;