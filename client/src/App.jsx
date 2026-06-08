import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Landing from './pages/Landing';
import Auth from './pages/Auth';
import DonorDashboard from './pages/DonorDashboard';
import Marketplace from './pages/Marketplace';
import NGODashboard from './pages/NGODashboard';
import AdminDashboard from './pages/AdminDashboard';
import Leaderboard from './pages/Leaderboard';
import { connectWallet } from './utils/blockchain';
import axios from 'axios';
import './App.css';

function App() {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [walletAddress, setWalletAddress] = useState(user?.walletAddress || '');

  useEffect(() => {
    const checkWallet = async () => {
      if (window.ethereum) {
        // Check current
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          setWalletAddress(accounts[0]);
          // We don't automatically update backend here on mount to avoid unwanted DB writes,
          // user must intentionally click "Connect Wallet" if it's their first time on a new account, 
          // or we just update the frontend state for now so it displays correctly.
        }

        // Listen for changes
        window.ethereum.on('accountsChanged', (newAccounts) => {
          if (newAccounts.length > 0) {
            setWalletAddress(newAccounts[0]);
            if (token) {
              // If logged in, automatically link the newly selected wallet
              handleConnectWallet(newAccounts[0]);
            }
          } else {
            setWalletAddress('');
          }
        });
      }
    };
    checkWallet();
    
    // Cleanup listener to prevent memory leaks
    return () => {
      if (window.ethereum?.removeListener) {
        window.ethereum.removeAllListeners('accountsChanged');
      }
    };
  }, [token]); // Re-bind if token changes (user logs in/out)

  const handleConnectWallet = async (addressOverride = null) => {
    console.log("App.jsx: handleConnectWallet called", { addressOverride });
    try {
      const address = addressOverride || await connectWallet();
      console.log("App.jsx: Address obtained:", address);
      
      if (address) {
        setWalletAddress(address);
        
        // If logged in, sync with backend
        if (token) {
          console.log("App.jsx: Syncing with backend...");
          const res = await axios.put('/api/auth/wallet', 
            { walletAddress: address },
            { headers: { 'x-auth-token': token } }
          );
          console.log("App.jsx: Backend sync successful:", res.data);
          setUser(res.data);
          localStorage.setItem('user', JSON.stringify(res.data));
          alert("Wallet connected and synced successfully!");
        } else {
          console.log("App.jsx: Guest connection, skipping backend sync");
        }
      }
    } catch (err) {
      console.error("App.jsx: Wallet connection/sync failed", err);
      alert("Failed to connect wallet: " + (err.response?.data?.msg || err.message));
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  return (
    <Router>
      <div className="App">
        <Header 
          user={user} 
          walletAddress={walletAddress}
          onConnectWallet={handleConnectWallet} 
          logout={handleLogout} 
        />
        <main>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/marketplace" element={<Marketplace user={user} />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/login" element={<Auth setToken={setToken} setUser={setUser} connectWallet={handleConnectWallet} />} />
            
            <Route 
              path="/donor" 
              element={user?.role === 'donor' ? <DonorDashboard user={user} setUser={setUser} /> : <Navigate to="/login" />} 
            />
            
            <Route 
              path="/ngo" 
              element={user?.role === 'ngo' ? <NGODashboard user={user} /> : <Navigate to="/login" />} 
            />

            <Route 
              path="/admin" 
              element={user?.role === 'admin' ? <AdminDashboard /> : <Navigate to="/login" />} 
            />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
