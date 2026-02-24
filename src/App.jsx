import React, { useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Float, Text3D, Center } from '@react-three/drei';
import * as THREE from 'three';
import './App.css';

// 1. The 3D Floating Coin Component
const FloatingCoin = ({ position, color, speed }) => {
  const meshRef = React.useRef();
  
  useFrame((state) => {
    meshRef.current.rotation.x += speed;
    meshRef.current.rotation.y += speed;
  });

  return (
    <Float speed={2} rotationIntensity={1.5} floatIntensity={2}>
      <mesh ref={meshRef} position={position}>
        <cylinderGeometry args={[1, 1, 0.2, 32]} />
        <meshStandardMaterial color={color} metalness={0.8} roughness={0.2} />
      </mesh>
    </Float>
  );
};

// 2. The 3D Background Scene
const Scene3D = () => {
  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1.5} />
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      
      {/* Decorative 3D Elements */}
      <FloatingCoin position={[-4, 2, -5]} color="#FFD700" speed={0.01} />
      <FloatingCoin position={[4, -2, -3]} color="#C0C0C0" speed={0.015} />
      <FloatingCoin position={[-3, -3, -4]} color="#CD7F32" speed={0.008} />
      
      <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.5} />
    </>
  );
};

// 3. The Main Application
export default function App() {
  const [rates, setRates] = useState({});
  const [amount, setAmount] = useState(1);
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('EUR');
  const [convertedAmount, setConvertedAmount] = useState(null);

  // Fetch Currency Data
  useEffect(() => {
    fetch('https://api.frankfurter.app/latest')
      .then((res) => res.json())
      .then((data) => {
        setRates(data.rates);
      })
      .catch((err) => console.error("Error fetching rates:", err));
  }, []);

  // Conversion Logic
  useEffect(() => {
    if (rates[toCurrency]) {
      if (fromCurrency === 'EUR') {
        setConvertedAmount((amount * rates[toCurrency]).toFixed(2));
      } else {
        // Frankfurter API uses EUR as base. Convert via EUR if 'from' isn't EUR.
        fetch(`https://api.frankfurter.app/latest?amount=${amount}&from=${fromCurrency}&to=${toCurrency}`)
          .then(res => res.json())
          .then(data => setConvertedAmount(data.rates[toCurrency]))
          .catch(err => console.error(err));
      }
    }
  }, [amount, fromCurrency, toCurrency, rates]);

  return (
    <div className="app-container">
      {/* 3D Canvas Background */}
      <div className="canvas-container">
        <Canvas camera={{ position: [0, 0, 10], fov: 50 }}>
          <Scene3D />
        </Canvas>
      </div>

      {/* Glassmorphism UI Overlay */}
      <div className="ui-layer">
        <div className="converter-card">
          <h1>3D Currency Converter</h1>
          
          <div className="input-group">
            <input 
              type="number" 
              value={amount} 
              onChange={(e) => setAmount(e.target.value)} 
              min="0"
            />
            <select value={fromCurrency} onChange={(e) => setFromCurrency(e.target.value)}>
              <option value="EUR">EUR</option>
              <option value="USD">USD</option>
              <option value="GBP">GBP</option>
              <option value="JPY">JPY</option>
              <option value="INR">INR</option>
            </select>
          </div>

          <div className="to-section">
            <span className="arrow">⬇</span>
          </div>

          <div className="input-group">
            <div className="result-box">{convertedAmount || '...'}</div>
            <select value={toCurrency} onChange={(e) => setToCurrency(e.target.value)}>
              <option value="EUR">EUR</option>
              <option value="USD">USD</option>
              <option value="GBP">GBP</option>
              <option value="JPY">JPY</option>
              <option value="INR">INR</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}