import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, User, Wallet, Upload } from 'lucide-react';
import axios from 'axios';
import './Auth.css';

const Auth = ({ setToken, setUser, connectWallet }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'donor',
    walletAddress: ''
  });
  const navigate = useNavigate();
  const location = useLocation();

  React.useEffect(() => {
    if (location.state?.mode === 'signup') setIsLogin(false);
    else setIsLogin(true);
  }, [location.state]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
      const res = await axios.post(endpoint, formData);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setToken(res.data.token);
      setUser(res.data.user);
      const rolePath = res.data.user.role === 'admin' ? '/admin' : (res.data.user.role === 'donor' ? '/donor' : '/ngo');
      navigate(rolePath);
    } catch (err) {
      alert(err.response?.data?.msg || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleWalletConnect = async () => {
    const address = await connectWallet();
    if (address) setFormData({...formData, walletAddress: address});
  };

  return (
    <div className="auth-page animate-fade">
      <div className="container">
        <div className={`auth-card-v3 ui-card ${!isLogin ? 'registration-layout' : ''}`}>
          <div className="auth-header-v3">
             <h2>{isLogin ? 'Login Screen' : 'Registration Screen'}</h2>
          </div>

          <form onSubmit={handleSubmit} className="auth-form-v3">
            {!isLogin && (
               <div className="role-selector-v3">
                  <button type="button" className={formData.role === 'donor' ? 'active' : ''} onClick={() => setFormData({...formData, role: 'donor'})}>Donor</button>
                  <button type="button" className={formData.role === 'ngo' ? 'active' : ''} onClick={() => setFormData({...formData, role: 'ngo'})}>NGO</button>
               </div>
            )}

            <div className="form-group-v3">
               <label>Email</label>
               <div className="input-v3-wrapper">
                  <input type="email" placeholder="Email" required className="input-field" onChange={e => setFormData({...formData, email: e.target.value})} />
                  <Mail className="input-v3-icon" size={18} />
               </div>
            </div>

            {!isLogin && (
               <div className="form-group-v3">
                  <label>Full Name</label>
                  <div className="input-v3-wrapper">
                     <input type="text" placeholder="Full Name" required className="input-field" onChange={e => setFormData({...formData, name: e.target.value})} />
                     <User className="input-v3-icon" size={18} />
                  </div>
               </div>
            )}

            <div className="form-group-v3">
               <label>Password</label>
               <div className="input-v3-wrapper">
                  <input type="password" placeholder="Password" required className="input-field" onChange={e => setFormData({...formData, password: e.target.value})} />
                  <Lock className="input-v3-icon" size={18} />
               </div>
            </div>

            {!isLogin && (
               <div className="form-group-v3">
                  <label>Confirm Password</label>
                  <div className="input-v3-wrapper">
                     <input type="password" placeholder="Confirm Password" required className="input-field" onChange={e => setFormData({...formData, confirmPassword: e.target.value})} />
                     <Lock className="input-v3-icon" size={18} />
                  </div>
               </div>
            )}

            {!isLogin && (
               <div className="form-group-v3">
                  <label>Upload Verification Document (NGO)</label>
                  <div className="upload-box-v3" style={{border: '1px dashed #ddd', padding: '15px', textAlign: 'center', borderRadius: '4px', background: '#fcfcfc'}}>
                     <Upload size={20} style={{color: '#999', marginBottom: '5px'}} />
                     <p style={{fontSize: '0.8rem', color: '#999'}}>Click to upload document</p>
                  </div>
               </div>
            )}

            <button type="button" className="wallet-connect-btn" onClick={handleWalletConnect}>
               <Wallet size={20} />
               <span>{formData.walletAddress ? `${formData.walletAddress.substring(0, 8)}...` : 'Connect Wallet'}</span>
            </button>

            <button type="submit" className="button-primary auth-btn-v3">
               {isLogin ? 'Login' : 'Register'}
            </button>
          </form>

          <p className="auth-footer-v3">
            {isLogin ? 'Register | Forgot Password?' : 'Already have an account? Login'}
            <br/><br/>
            <span onClick={() => setIsLogin(!isLogin)}>
               {isLogin ? 'Create an account' : 'Sign in instead'}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Auth;
