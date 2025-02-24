import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';

import './App.css'
const Send = () => {
  const { id } = useParams();
  const [number, setNumber] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate()
  const handleSendMessage = async () => {
    if (!number || !message) return;
    setLoading(true);
    console.log({ phoneNumber: Number(number), message })
    try {
      const response = await fetch(`http://localhost:3000/send-message/${id}`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json' // 🔥 Add this header
        },
        body: JSON.stringify({ phoneNumber: Number(number), message })
      })
      const data = await response.json();
      console.log('Message Sent:', data);
    } catch (error) {
      console.error('Error sending message:', error);
    }
    
    setLoading(false);
  };

  const logoutHandler = async () => {
   
    setLoading(true);
    console.log({ phoneNumber: Number(number), message })
    try {
      const response = await fetch(`http://localhost:3000/logout/${id}`, {
        method: 'GET',
      })
      const data = await response.json();
      console.log('Message Sent:', data);
      navigate('/')
    } catch (error) {
      console.error('Error sending message:', error);
    }
    
    setLoading(false);
  };

  return (
    <div>
      <h1>Send Message</h1>
      <p>Sending message From ID: {id}</p>
      <div className='inputConatienr'>
        <input 
          type='text' 
          value={number} 
          onChange={(e) => setNumber(e.target.value)} 
          placeholder='Enter recipient number...'
          className='PhoneInput'
        />
        <input 
          type='text' 
          value={message} 
          onChange={(e) => setMessage(e.target.value)} 
          placeholder='Enter your message...'
          className='PhoneInput'
        />
      </div>
      <button onClick={handleSendMessage} disabled={!number || !message || loading} className='PhoneBtn'>
        {loading ? 'Sending...' : 'Send'}
      </button>
      <button onClick={logoutHandler} className='PhoneBtn red'>
        Logout
      </button>
    </div>
  );
};

export default Send;