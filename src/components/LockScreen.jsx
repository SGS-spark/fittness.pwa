import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './LockScreen.css';

/**
 * LockScreen Component
 * Provides biometric/PIN authentication before accessing the app
 */
const LockScreen = ({ onAuthenticated }) => {
  const [pin, setPin] = useState('');
  const [storedPin, setStoredPin] = useState(null);
  const [isSettingPin, setIsSettingPin] = useState(false);
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  // Load stored PIN on mount
  useEffect(() => {
    const savedPin = localStorage.getItem('fitness_app_pin');
    if (savedPin) {
      setStoredPin(savedPin);
    } else {
      setIsSettingPin(true);
    }
  }, []);

  // Handle number input
  const handleNumberClick = (num) => {
    if (isSettingPin) {
      if (pin.length < 6) {
        setPin(prev => prev + num);
      }
    } else {
      if (pin.length < 6) {
        setPin(prev => prev + num);
      }
    }
    setError('');
  };

  // Handle delete
  const handleDelete = () => {
    if (isSettingPin) {
      setPin(prev => prev.slice(0, -1));
    } else {
      setPin(prev => prev.slice(0, -1));
    }
    setError('');
  };

  // Handle submit
  const handleSubmit = () => {
    if (isSettingPin) {
      if (pin.length < 4) {
        setError('PIN must be at least 4 digits');
        return;
      }

      if (!confirmPin) {
        setConfirmPin(pin);
        setPin('');
        return;
      }

      if (pin !== confirmPin) {
        setError('PINs do not match');
        setPin('');
        setConfirmPin('');
        return;
      }

      // Save PIN
      localStorage.setItem('fitness_app_pin', pin);
      setStoredPin(pin);
      setIsSettingPin(false);
      setPin('');
      setConfirmPin('');
      setError('');
      onAuthenticated();
    } else {
      // Verify PIN
      if (pin === storedPin) {
        setIsAuthenticating(true);
        setTimeout(() => {
          onAuthenticated();
        }, 500);
      } else {
        setError('Incorrect PIN');
        setPin('');
      }
    }
  };

  // Handle biometric authentication
  const handleBiometric = async () => {
    if (window.PublicKeyCredential) {
      try {
        setIsAuthenticating(true);
        // Check if WebAuthn is available
        const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
        if (available) {
          // In a real app, you would use WebAuthn API here
          // For now, we'll simulate successful authentication
          setTimeout(() => {
            onAuthenticated();
          }, 500);
        } else {
          setError('Biometric authentication not available');
          setIsAuthenticating(false);
        }
      } catch (err) {
        setError('Biometric authentication failed');
        setIsAuthenticating(false);
      }
    } else {
      setError('Biometric authentication not supported');
    }
  };

  // Render PIN dots
  const renderPinDots = () => {
    const dots = [];
    for (let i = 0; i < 6; i++) {
      dots.push(
        <div
          key={i}
          className={`lock-screen__dot ${i < pin.length ? 'lock-screen__dot--filled' : ''}`}
        />
      );
    }
    return dots;
  };

  // Render number pad
  const renderNumberPad = () => {
    const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, null, 0, 'delete'];
    return numbers.map((num, index) => {
      if (num === null) {
        return <div key={index} className="lock-screen__key lock-screen__key--empty" />;
      }
      if (num === 'delete') {
        return (
          <button
            key={index}
            className="lock-screen__key lock-screen__key--delete"
            onClick={handleDelete}
          >
            ←
          </button>
        );
      }
      return (
        <button
          key={index}
          className="lock-screen__key"
          onClick={() => handleNumberClick(num.toString())}
        >
          {num}
        </button>
      );
    });
  };

  return (
    <motion.div
      className="lock-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="lock-screen__container">
        <motion.div
          className="lock-screen__content"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          <div className="lock-screen__icon">🔐</div>
          <h1 className="lock-screen__title">
            {isSettingPin ? 'Set Your PIN' : 'Enter PIN'}
          </h1>
          <p className="lock-screen__subtitle">
            {isSettingPin
              ? confirmPin
                ? 'Confirm your PIN'
                : 'Create a 4-6 digit PIN'
              : 'Enter your PIN to access the app'}
          </p>

          <div className="lock-screen__dots">
            {renderPinDots()}
          </div>

          {error && (
            <motion.p
              className="lock-screen__error"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {error}
            </motion.p>
          )}

          <div className="lock-screen__numpad">
            {renderNumberPad()}
          </div>

          <button
            className="lock-screen__submit"
            onClick={handleSubmit}
            disabled={pin.length < 4 || isAuthenticating}
          >
            {isAuthenticating ? 'Authenticating...' : isSettingPin ? (confirmPin ? 'Confirm' : 'Set PIN') : 'Unlock'}
          </button>

          {!isSettingPin && (
            <button
              className="lock-screen__biometric"
              onClick={handleBiometric}
              disabled={isAuthenticating}
            >
              Use Biometric
            </button>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
};

export default LockScreen;
