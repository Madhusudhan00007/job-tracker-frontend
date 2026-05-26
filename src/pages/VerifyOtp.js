import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

function VerifyOtp() {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || '';

  const [otp, setOtp] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:8080/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp })
      });
      const data = await response.json();
      setMessage(data.message);
      if (response.ok) {
        setTimeout(() => {
          navigate('/login');
        }, 1500);
      }
    } catch (error) {
      setMessage('Something went wrong. Is the backend running?');
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Verify Your Email</h2>
        <p style={styles.subtitle}>
          OTP sent to <strong>{email}</strong>
        </p>

        <form onSubmit={handleSubmit}>
          <input
            style={styles.input}
            type="text"
            placeholder="Enter 6-digit OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            maxLength={6}
            required
          />
          <button style={styles.button} type="submit">
            Verify OTP
          </button>
        </form>

        {message && <p style={styles.message}>{message}</p>}

        <p style={styles.link}>
          Wrong email?{' '}
          <span
            style={styles.linkText}
            onClick={() => navigate('/register')}
          >
            Go back
          </span>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0f2f5'
  },
  card: {
    backgroundColor: 'white',
    padding: '40px',
    borderRadius: '12px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
    width: '100%',
    maxWidth: '400px'
  },
  title: {
    textAlign: 'center',
    color: '#1a1a2e',
    marginBottom: '4px'
  },
  subtitle: {
    textAlign: 'center',
    color: '#888',
    marginBottom: '24px',
    fontSize: '14px'
  },
  input: {
    width: '100%',
    padding: '12px',
    marginBottom: '14px',
    borderRadius: '8px',
    border: '1px solid #ddd',
    fontSize: '14px',
    boxSizing: 'border-box',
    textAlign: 'center',
    letterSpacing: '8px',
    fontSize: '20px'
  },
  button: {
    width: '100%',
    padding: '12px',
    backgroundColor: '#4361ee',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    cursor: 'pointer',
    marginTop: '4px'
  },
  message: {
    textAlign: 'center',
    marginTop: '14px',
    color: '#4361ee',
    fontSize: '14px'
  },
  link: {
    textAlign: 'center',
    marginTop: '20px',
    fontSize: '14px',
    color: '#888'
  },
  linkText: {
    color: '#4361ee',
    cursor: 'pointer',
    fontWeight: 'bold'
  }
};

export default VerifyOtp;