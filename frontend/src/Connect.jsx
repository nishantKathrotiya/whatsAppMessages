import { useState, useEffect } from 'react';
import QRCode from 'react-qr-code';
import { io } from 'socket.io-client';
import { useNavigate } from 'react-router-dom';
import './App.css';

const socket = io("http://localhost:3000");

function Connect() {
  const [value, setValue] = useState('');
  const [qrData, setQrData] = useState(null);
  const [status, setStatus] = useState('Enter ID and Connect');
  const navigate = useNavigate(); 

  useEffect(() => {
    socket.on("qr", (data) => {
      setQrData(data.qrCode);
      setStatus("Scan the QR Code");
    });

    socket.on("status", (data) => {
      setStatus(data.status);
      if (data.status === "READY") {
        console.log(data.userId)
        navigate(`/send/${data.userId}`);
        setQrData(null); // Hide QR when ready
      }
    });

    return () => {
      socket.off("qr");
      socket.off("status");
    };
  }, []);

  const handleGenerateQR = () => {
    if (!value) return;
    setStatus("Connecting...");
    socket.emit("login", value); // Emit login event with user ID
  };

  return (
    <div className='mainContainer'>
      <div className='leftContainer'>
        <h5>Enter ID to Connect with WhatsApp</h5>
        <input 
          type='text' 
          value={value} 
          onChange={(e) => setValue(e.target.value)} 
          placeholder='Enter ID here...'
        />
        <button onClick={handleGenerateQR} disabled={!value}>
          Connect
        </button>
      </div>

      <div className='rightContainer'>
        {qrData ? (
          <>
            <h5>Scan this QR</h5>
            <QRCode value={qrData} />
          </>
        ) : (
          <h1>{status}</h1>
        )}
      </div>
    </div>
  );
}

export default Connect;
