import React, { useState } from 'react';
import './Login.css';

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!username.trim()) {
      setError('Please enter a username.');
      return;
    }
    setIsLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('username', username);

      // Call the backend's /users/login endpoint
      const response = await fetch('http://127.0.0.1:8000/users/login', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Login failed. Please try again.');
      }

      const userData = await response.json();
      // On success, call the onLogin function passed down from App.js
      // This will set the user state in the parent and switch the view.
      onLogin(userData);

    } catch (err) {
      setError(err.message);
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleLogin();
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>Welcome to Kai</h2>
        <p>Please enter a username to begin or continue your journey.</p>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Enter your username"
          disabled={isLoading}
        />
        <button onClick={handleLogin} disabled={isLoading}>
          {isLoading ? 'Logging in...' : 'Start Conversation'}
        </button>
        {error && <p className="error-message">{error}</p>}
      </div>
    </div>
  );
};

export default Login;