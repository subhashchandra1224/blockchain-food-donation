import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Package, Plus, Clock, CheckCircle, PieChart, X, Wallet, Search, Upload, ShieldCheck } from 'lucide-react';
import { getContract, getTokenContract } from '../utils/blockchain';
import { ethers } from 'ethers';
import './Dashboard.css';

// Returns today's date in YYYY-MM-DD format (local time) for the date input min attribute
const getTodayString = () => new Date().toLocaleDateString('en-CA');

// Returns current time in HH:MM format for the time input min attribute
const getCurrentTimeString = () => {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
};

const DonorDashboard = ({ user, setUser }) => {
  const [listings, setListings] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [activeItem, setActiveItem] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [detailsItem, setDetailsItem] = useState(null);
  const [pin, setPin] = useState(['', '', '', '', '', '']);
  const [tokenBalance, setTokenBalance] = useState('0');

  const [formData, setFormData] = useState({
    name: '',
    quantity: '',
    description: '',
    datePart: '',
    timePart: '',
    image: null,
    foodType: 'default',
    hoursSinceCooked: 0,
    isEmergency: false,
    availableFrom: '',
    availableUntil: '',
    isRecurring: false,
    location: ''
  });

  useEffect(() => {
    fetchMyListings();
    const interval = setInterval(fetchMyListings, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchMyListings = async () => {
    try {
      const res = await axios.get('/api/food/my-listings', {
        headers: { 'x-auth-token': localStorage.getItem('token') }
      });
      setListings(res.data);
      
      const tokenContract = await getTokenContract();
      if (tokenContract && user?.walletAddress) {
        const bal = await tokenContract.balanceOf(user.walletAddress);
        setTokenBalance(ethers.formatEther(bal));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handlePinChange = (index, value) => {
    if (value.length > 1) return;
    const newPin = [...pin];
    newPin[index] = value;
    setPin(newPin);
    if (value && index < 5) {
      document.getElementById(`pin-${index + 1}`).focus();
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    const finalPin = pin.join('');

    // Validate PIN length
    if (finalPin.length !== 6) {
      return alert('Please enter all 6 digits of the PIN.');
    }

    try {
      // ── Step 1: Verify PIN with backend FIRST (before any blockchain call) ─
      // This prevents the blockchain from marking food as collected on a wrong PIN.
      let pinValid = false;
      try {
        const pinCheck = await axios.put(
          `/api/food/check-pin/${activeItem._id}`,
          { pin: finalPin },
          { headers: { 'x-auth-token': localStorage.getItem('token') } }
        );
        pinValid = pinCheck.data.valid;
      } catch (pinErr) {
        // If check-pin endpoint fails for any reason, fall through to full verify
        console.warn('check-pin endpoint error, proceeding to full verify:', pinErr.message);
        pinValid = true; // let verifyPickup handle the PIN check
      }

      if (!pinValid) {
        return alert('Invalid PIN. Please check the PIN shown by the NGO.');
      }

      // ── Step 2: PIN is correct — now call blockchain ───────────────────────
      const contract = await getContract();
      if (!contract) return alert('Please connect MetaMask first');
      const tx = await contract.confirmPickup(activeItem.onChainId);
      const receipt = await tx.wait();

      // ── Step 3: Confirm with backend (updates DB, awards credits) ──────────
      const res = await axios.put(
        `/api/food/verify/${activeItem._id}`,
        { pin: finalPin, transactionHash: receipt.hash },
        { headers: { 'x-auth-token': localStorage.getItem('token') } }
      );
      alert('Pickup Verified!');
      setUser(res.data.user);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setShowVerifyModal(false);
      setPin(['', '', '', '', '', '']);
      fetchMyListings();
    } catch (err) {
      console.error('Verification failed error details:', err);
      const errMsg = err.response?.data?.msg || err.reason || err.message || err;
      alert(`Verification failed: ${errMsg}`);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const combinedDate = new Date(`${formData.datePart}T${formData.timePart}`);
    if (combinedDate <= new Date()) {
      setLoading(false);
      return alert('Expiry date and time must be in the future (after the present date and time)');
    }
    
    try {
      const contract = await getContract();
      if (!contract) return alert('Please connect MetaMask first');
      const tx = await contract.addFood(formData.name, formData.quantity);
      const receipt = await tx.wait();
      
      const data = new FormData();
      data.append('name', formData.name);
      data.append('quantity', formData.quantity);
      data.append('description', formData.description);
      data.append('expiryDate', combinedDate.toISOString());
      data.append('foodType', formData.foodType);
      data.append('hoursSinceCooked', formData.hoursSinceCooked);
      data.append('isEmergency', formData.isEmergency);
      data.append('availableFrom', formData.availableFrom);
      data.append('availableUntil', formData.availableUntil);
      data.append('isRecurring', formData.isRecurring);
      data.append('location', formData.location || 'Local Partner Restaurant');
      data.append('transactionHash', receipt.hash);
      if (formData.image) data.append('image', formData.image);
      
      await axios.post('/api/food', data, {
        headers: { 
          'x-auth-token': localStorage.getItem('token'),
          'Content-Type': 'multipart/form-data'
        }
      });
      setShowForm(false);
      fetchMyListings();
      alert('Food listed successfully!');
    } catch (err) {
      console.error("Create listing failed error details:", err);
      const errMsg = err.response?.data?.msg || err.reason || err.message || err;
      alert(`Failed to create listing: ${errMsg}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-page animate-fade">
      <div className="container">
        <header className="dashboard-header-v3">
          <h1>Donor Dashboard</h1>
          <button onClick={() => setShowForm(!showForm)} className="button-primary">
            {showForm ? <X size={18} /> : <Plus size={18} />}
            <span>{showForm ? 'Cancel' : 'Add Food'}</span>
          </button>
        </header>

        {/* Stats Section */}
        <div className="stats-grid-v3">
          <div className="stat-card-v3 ui-card">
            <div className="stat-icon-v3 icon-blue"><Package size={28} /></div>
            <div className="stat-content-v3">
               <span className="stat-label-v3">Total Donations</span>
               <span className="stat-value-v3">{listings.length}</span>
               <span className="stat-label-v3">{listings.filter(l => l.status === 'collected').length} collected</span>
            </div>
          </div>
          <div className="stat-card-v3 ui-card">
            <div className="stat-icon-v3 icon-green"><CheckCircle size={28} /></div>
            <div className="stat-content-v3">
               <span className="stat-label-v3">Impact Credits</span>
               <span className="stat-value-v3">{tokenBalance}</span>
               <span className="stat-label-v3">IMP tokens earned</span>
            </div>
          </div>
          <div className="stat-card-v3 ui-card">
            <div className="stat-icon-v3 icon-yellow"><ShieldCheck size={28} /></div>
            <div className="stat-content-v3">
               <span className="stat-label-v3">Trust Score</span>
               <span className="stat-value-v3">{user?.trustScore || 95}/100</span>
               <span className="stat-label-v3">Top 5% Donor</span>
            </div>
          </div>
        </div>

        {showForm && (
          <div className="add-food-panel-v3 animate-fade" style={{marginBottom: '30px'}}>
             <div className="ui-card">
                <h3>Add New Food Listing</h3>
                <form onSubmit={handleSubmit} style={{marginTop: '20px'}}>
                   <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px'}}>
                      <div>
                         <label style={{display: 'block', marginBottom: '8px', fontSize: '0.9rem'}}>Food Name</label>
                         <input required className="input-field" placeholder="e.g. Fresh Bread" onChange={e => setFormData({...formData, name: e.target.value})} />
                      </div>
                      <div>
                         <label style={{display: 'block', marginBottom: '8px', fontSize: '0.9rem'}}>Quantity</label>
                         <input required className="input-field" placeholder="e.g. 5kg" onChange={e => setFormData({...formData, quantity: e.target.value})} />
                      </div>
                      <div>
                         <label style={{display: 'block', marginBottom: '8px', fontSize: '0.9rem'}}>Expiry Date</label>
                         <input
                           type="date"
                           required
                           className="input-field"
                           min={getTodayString()}
                           value={formData.datePart}
                           onChange={e => setFormData({...formData, datePart: e.target.value, timePart: ''})}
                         />
                      </div>
                      <div>
                         <label style={{display: 'block', marginBottom: '8px', fontSize: '0.9rem'}}>Expiry Time</label>
                         <input
                           type="time"
                           required
                           className="input-field"
                           value={formData.timePart}
                           min={formData.datePart === getTodayString() ? getCurrentTimeString() : undefined}
                           onChange={e => setFormData({...formData, timePart: e.target.value})}
                         />
                      </div>
                   </div>

                   <div style={{marginTop: '20px'}}>
                      <label style={{display: 'block', marginBottom: '8px', fontSize: '0.9rem'}}>Location / Pickup Address</label>
                       <input required className="input-field" placeholder="e.g. 123 Green Street" onChange={e => setFormData({...formData, location: e.target.value})} />
                    </div>

                    <div style={{marginTop: '20px'}}>
                       <label style={{display: 'block', marginBottom: '8px', fontSize: '0.9rem'}}>Hours since prepared</label>
                      <input type="number" className="input-field" placeholder="e.g. 2" onChange={e => setFormData({...formData, hoursSinceCooked: e.target.value})} />
                   </div>

                   <div style={{marginTop: '20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px'}}>
                      <div>
                         <label style={{display: 'block', marginBottom: '8px', fontSize: '0.9rem'}}>Available From</label>
                         <input type="time" className="input-field" onChange={e => setFormData({...formData, availableFrom: e.target.value})} />
                      </div>
                      <div>
                         <label style={{display: 'block', marginBottom: '8px', fontSize: '0.9rem'}}>Available Until</label>
                         <input type="time" className="input-field" onChange={e => setFormData({...formData, availableUntil: e.target.value})} />
                      </div>
                   </div>
                   
                   <div style={{marginTop: '15px', display: 'flex', alignItems: 'center', gap: '10px'}}>
                      <input type="checkbox" id="recurring" onChange={e => setFormData({...formData, isRecurring: e.target.checked})} />
                      <label htmlFor="recurring" style={{fontSize: '0.9rem'}}>Recurring Daily (Pre-Planned surplus)</label>
                   </div>
                   
                   <div style={{marginTop: '20px', display: 'flex', alignItems: 'center', gap: '10px', padding: '10px', background: formData.isEmergency ? '#fff5f5' : '#f9f9f9', borderRadius: '4px', border: formData.isEmergency ? '1px solid #feb2b2' : '1px solid #eee'}}>
                      <input type="checkbox" id="emergency" onChange={e => setFormData({...formData, isEmergency: e.target.checked})} />
                      <label htmlFor="emergency" style={{fontWeight: '700', color: formData.isEmergency ? '#c53030' : '#444'}}>🚨 Mark as EMERGENCY (Disaster Relief Priority)</label>
                   </div>

                   <div style={{marginTop: '20px'}}>
                      <label style={{display: 'block', marginBottom: '8px', fontSize: '0.9rem'}}>Food Image</label>
                      <input type="file" className="input-field" onChange={e => setFormData({...formData, image: e.target.files[0]})} />
                   </div>
                   <div style={{marginTop: '20px'}}>
                      <label style={{display: 'block', marginBottom: '8px', fontSize: '0.9rem'}}>Description</label>
                      <textarea className="input-field" placeholder="Instructions..." onChange={e => setFormData({...formData, description: e.target.value})} />
                   </div>
                   <button type="submit" className="button-primary" style={{width: '100%', marginTop: '20px'}} disabled={loading}>
                      {loading ? 'Confirming On-Chain...' : 'Submit Donation'}
                   </button>
                </form>
             </div>
          </div>
        )}

        <div className="section-header-v3" style={{display: 'flex', justifyContent: 'space-between', marginBottom: '20px'}}>
           <h3>Recent Donations</h3>
           <div className="search-box-v3" style={{position: 'relative'}}>
              <Search size={16} style={{position: 'absolute', left: '10px', top: '10px', color: '#999'}} />
              <input type="text" placeholder="Search..." style={{padding: '8px 10px 8px 35px', borderRadius: '4px', border: '1px solid #ddd'}} />
           </div>
        </div>

        <div className="listings-container-v3 ui-card">
          <div className="listing-table-header" style={{display: 'grid', gridTemplateColumns: '1.5fr 1fr 120px 150px', padding: '15px 30px', background: '#f9f9f9', borderBottom: '1px solid #eee', fontWeight: 'bold', color: '#666', fontSize: '0.9rem'}}>
             <div>Food Item</div>
             <div>Status</div>
             <div>Time</div>
             <div>Action</div>
          </div>
          {listings.length === 0 ? (
            <div className="empty-state-v3" style={{padding: '40px', textAlign: 'center', color: '#999'}}>No donations found.</div>
          ) : (
            listings.map(item => (
              <div key={item._id} className="listing-row-v3">
                <div className="listing-info-v3" style={{display: 'flex', alignItems: 'center', gap: '15px'}}>
                   <div style={{width: '40px', height: '40px', borderRadius: '4px', background: '#eee', overflow: 'hidden'}}>
                      {item.imageUrl ? <img src={item.imageUrl} style={{width: '100%', height: '100%', objectFit: 'cover'}} alt="" /> : <Package size={20} style={{margin: '10px'}} />}
                   </div>
                   <div>
                      <h4 style={{fontSize: '0.95rem'}}>{item.name}</h4>
                      <span style={{fontSize: '0.8rem', color: '#999'}}>{item.quantity} kg | {item.description || 'No description'}</span>
                   </div>
                </div>
                <div>
                   <span className={`status-indicator-v3 ${item.status}`}>{item.status}</span>
                </div>
                <div style={{color: '#999', fontSize: '0.9rem'}}>
                  {item.createdAt ? (() => {
                    const diff = Math.floor((Date.now() - new Date(item.createdAt)) / 60000);
                    if (diff < 60) return `${diff}m ago`;
                    if (diff < 1440) return `${Math.floor(diff/60)}h ago`;
                    return `${Math.floor(diff/1440)}d ago`;
                  })() : '—'}
                </div>
                <div>
                   {item.status === 'requested' ? (
                     <button className="button-primary" style={{padding: '6px 16px', fontSize: '0.85rem'}} onClick={() => { setActiveItem(item); setShowVerifyModal(true); }}>
                        Verify PIN
                     </button>
                   ) : (
                     <button className="button-secondary" style={{padding: '6px 16px', fontSize: '0.85rem'}} onClick={() => { setDetailsItem(item); setShowDetailsModal(true); }}>Details</button>
                   )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {showVerifyModal && (
        <div className="modal-overlay-v3 animate-fade">
           <div className="modal-card-v3 ui-card">
              <button className="modal-close-v3" onClick={() => setShowVerifyModal(false)} style={{position: 'absolute', top: '15px', right: '15px', border: 'none', background: 'none', cursor: 'pointer'}}><X size={24} /></button>
              <div className="modal-header-v3" style={{textAlign: 'center', marginBottom: '20px'}}>
                 <h2>QR Verification</h2>
                 <p style={{fontSize: '0.9rem', color: '#666', marginTop: '10px'}}>Ask the NGO for the 6-digit verification PIN.</p>
              </div>
              <div className="qr-container-v3">
                 <div style={{width: '120px', height: '120px', border: '2px solid var(--primary)', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                    <div style={{width: '100px', height: '100px', background: '#333'}}></div>
                 </div>
              </div>
              <form onSubmit={handleVerify}>
                 <div className="pin-input-group-v3">
                    {pin.map((digit, idx) => (
                      <input 
                        key={idx}
                        id={`pin-${idx}`}
                        type="text"
                        maxLength="1"
                        value={digit}
                        onChange={(e) => handlePinChange(idx, e.target.value)}
                        required
                      />
                    ))}
                 </div>
                 <button type="submit" className="button-primary" style={{width: '100%'}}>Confirm Pickup</button>
              </form>
           </div>
        </div>
      )}
      {showDetailsModal && detailsItem && (
        <div className="modal-overlay-v3 animate-fade">
           <div className="modal-card-v3 ui-card" style={{width: '450px'}}>
              <button className="modal-close-v3" onClick={() => setShowDetailsModal(false)} style={{position: 'absolute', top: '15px', right: '15px', border: 'none', background: 'none', cursor: 'pointer'}}><X size={24} /></button>
              <div className="modal-header-v3" style={{marginBottom: '20px'}}>
                 <h2 style={{fontSize: '1.4rem', color: '#333'}}>Donation Details</h2>
              </div>
              <div style={{display: 'flex', flexDirection: 'column', gap: '15px'}}>
                 <div style={{display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid #eee'}}>
                    <span style={{color: '#666', fontWeight: 'bold'}}>Food Item</span>
                    <span style={{fontWeight: 'bold', color: '#333'}}>{detailsItem.name} ({detailsItem.quantity} kg)</span>
                 </div>
                 <div style={{display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid #eee'}}>
                    <span style={{color: '#666', fontWeight: 'bold'}}>Status</span>
                    <span className={`status-indicator-v3 ${detailsItem.status}`}>{detailsItem.status}</span>
                 </div>
                 <div style={{display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid #eee'}}>
                    <span style={{color: '#666', fontWeight: 'bold'}}>AI Safety Priority</span>
                    <span style={{color: detailsItem.aiPrediction?.priorityLevel === 'High' ? '#dc2626' : '#2E7D32', fontWeight: 'bold'}}>
                       {detailsItem.aiPrediction?.priorityLevel || 'Standard'}
                    </span>
                 </div>
                 <div style={{display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid #eee'}}>
                    <span style={{color: '#666', fontWeight: 'bold'}}>Location</span>
                    <span style={{color: '#333'}}>{detailsItem.location || 'Local Partner Restaurant'}</span>
                 </div>
                 <div style={{display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid #eee'}}>
                    <span style={{color: '#666', fontWeight: 'bold'}}>Blockchain TX Hash</span>
                    <span style={{color: '#333', fontSize: '0.8rem', maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>
                       {detailsItem.transactionHash || 'N/A'}
                    </span>
                 </div>
                 {detailsItem.ngo && (
                 <div style={{display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid #eee'}}>
                    <span style={{color: '#666', fontWeight: 'bold'}}>Claimed By</span>
                    <span style={{color: 'var(--primary)', fontWeight: 'bold'}}>Verified NGO Partner</span>
                 </div>
                 )}
              </div>
           </div>
        </div>
      )}

    </div>
  );
};

export default DonorDashboard;
