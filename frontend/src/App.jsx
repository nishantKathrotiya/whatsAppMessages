import { useState } from 'react';
import QRCode from 'react-qr-code';
import './App.css';
import Connect from './Connect';
import { Routes,Route } from 'react-router-dom';
import Send from './Send';

function App() {
  

  return (
    <div className='mainContainer'>
     <Routes>
      <Route path="/" element={<Connect />}></Route>
      <Route path="/send/:id" element={<Send />}></Route>
     </Routes>
    </div>
  );
}

export default App;
