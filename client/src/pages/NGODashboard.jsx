import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Package, Clock, ShieldCheck, QrCode, X, Search, Star, Download } from 'lucide-react';
import { generateCertificate } from '../utils/certificate';
import './Dashboard.css';

const NGODashboard = ({ user }) => {
  const [claims, setClaims] = useState([]);
  const [showPIN, setShowPIN] = useState(false);
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewData, setReviewData] = useState({ rating: 5, review: '' });

  useEffect(() => {
    fetchMyClaims();
    const interval = setInterval(fetchMyClaims, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchMyClaims = async () => {
    try {
      const res = await axios.get('/api/food/my-claims', {
        headers: { 'x-auth-token': localStorage.getItem('token') }
      });
      setClaims(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const openPIN = (item) => {
    setSelectedClaim(item);
    setShowPIN(true);
  };

  const openReview = (item) => {
    setSelectedClaim(item);
    setShowReviewModal(true);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`/api/food/review/${selectedClaim._id}`, reviewData, {
        headers: { 'x-auth-token': localStorage.getItem('token') }
      });
      setShowReviewModal(false);
      setReviewData({ rating: 5, review: '' });
      fetchMyClaims();
      alert("Feedback submitted!");
    } catch (err) {
      alert("Failed to submit review");
    }
  };

  return (
    <div className="dashboard-page animate-fade">
      <div className="container">
        <header className="dashboard-header-v3">
          <h1>NGO Dashboard</h1>
          <button className="button-secondary" style={{padding: '8px 16px', fontSize: '0.9rem'}} onClick={fetchMyClaims}>
             Refresh History
          </button>
        </header>

        {/* Stats Row for NGO */}
        <div className="stats-grid-v3">
          <div className="stat-card-v3 ui-card">
            <div className="stat-icon-v3 icon-blue"><Package size={28} /></div>
            <div className="stat-content-v3">
               <span className="stat-label-v3">Total Claims</span>
               <span className="stat-value-v3">{claims.length}</span>
            </div>
          </div>
          <div className="stat-card-v3 ui-card">
            <div className="stat-icon-v3 icon-yellow"><Clock size={28} /></div>
            <div className="stat-content-v3">
               <span className="stat-label-v3">Pending</span>
               <span className="stat-value-v3">{claims.filter(c => c.status === 'requested').length}</span>
            </div>
          </div>
          <div className="stat-card-v3 ui-card">
            <div className="stat-icon-v3 icon-green"><ShieldCheck size={28} /></div>
            <div className="stat-content-v3">
               <span className="stat-label-v3">Completed</span>
               <span className="stat-value-v3">{claims.filter(c => c.status === 'collected').length}</span>
            </div>
          </div>
        </div>

        <div className="section-header-v3" style={{display: 'flex', justifyContent: 'space-between', marginBottom: '20px'}}>
           <h3>Donation History</h3>
           <div className="search-box-v3" style={{position: 'relative'}}>
              <Search size={16} style={{position: 'absolute', left: '10px', top: '10px', color: '#999'}} />
              <input type="text" placeholder="Filter..." style={{padding: '8px 10px 8px 35px', borderRadius: '4px', border: '1px solid #ddd'}} />
           </div>
        </div>

        <div className="listings-container-v3 ui-card">
          <div className="listing-table-header" style={{display: 'grid', gridTemplateColumns: '1.5fr 1fr 120px 150px', padding: '15px 30px', background: '#f9f9f9', borderBottom: '1px solid #eee', fontWeight: 'bold', color: '#666', fontSize: '0.9rem'}}>
             <div>Food Item</div>
             <div>Donor</div>
             <div>Time</div>
             <div>Action</div>
          </div>
          {claims.length === 0 ? (
            <div className="empty-state-v3" style={{padding: '40px', textAlign: 'center', color: '#999'}}>No history found.</div>
          ) : (
            claims.map(item => (
              <div key={item._id} className="listing-row-v3">
                <div className="listing-info-v3">
                   <h4>{item.name}</h4>
                   <span style={{fontSize: '0.8rem', color: '#999'}}>{item.quantity} | {item.status === 'collected' ? 'Verified & Collected' : 'Pending Pickup'}</span>
                </div>
                <div>
                   <span style={{fontWeight: '600'}}>{item.donor?.name || 'Unknown Donor'}</span>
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
                   {item.status === 'requested' && (
                     <button className="button-primary" style={{padding: '6px 16px', fontSize: '0.85rem'}} onClick={() => openPIN(item)}>
                        Show PIN
                     </button>
                   )}
                   {item.status === 'collected' && (
                       <div style={{display: 'flex', gap: '10px', alignItems: 'center'}}>
                          {!item.rating ? (
                             <button className="button-secondary" style={{padding: '6px 12px', fontSize: '0.8rem'}} onClick={() => openReview(item)}>Rate</button>
                          ) : (
                             <span style={{fontSize: '0.85rem', color: '#f59e0b', fontWeight: 'bold'}}>{item.rating}★</span>
                          )}
                          <button 
                             className="button-primary" 
                             style={{padding: '6px 12px', fontSize: '0.8rem', background: '#2E7D32'}}
                             onClick={() => generateCertificate(item)}
                          >
                             <Download size={14} />
                             <span style={{marginLeft: '5px'}}>PDF</span>
                          </button>
                       </div>
                    )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* PIN Modal matching "Request Confirmed" Screen */}
        {showPIN && selectedClaim && (
          <div className="modal-overlay-v3 animate-fade">
             <div className="modal-card-v3 ui-card" style={{width: '400px'}}>
                <button onClick={() => setShowPIN(false)} style={{position: 'absolute', top: '15px', right: '15px', border: 'none', background: 'none', cursor: 'pointer'}}><X size={24} /></button>
                <div className="modal-header-v3" style={{textAlign: 'center', marginBottom: '20px'}}>
                   <h2>Request Confirmed</h2>
                </div>
                <div className="qr-container-v3">
                   <div style={{width: '140px', height: '140px', border: '1px solid #ddd', margin: '0 auto', padding: '10px'}}>
                      <QrCode size={120} />
                   </div>
                </div>
                <div className="pin-display-v3" style={{display: 'flex', justifyContent: 'center', gap: '15px', margin: '20px 0'}}>
                   {(selectedClaim.plainPin || "793100").slice(0, 6).split('').map((digit, idx) => (
                      <div key={idx} style={{width: '45px', height: '55px', border: '1px solid #ddd', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold'}}>
                         {digit}
                      </div>
                   ))}
                </div>
                <p style={{fontSize: '0.85rem', color: '#666', textAlign: 'center', padding: '0 20px'}}>
                   Show this QR code to the donor, and share the PIN code upon successful food pickup confirmation.
                </p>
                <p style={{fontSize: '0.85rem', color: '#666', textAlign: 'center', marginTop: '10px'}}>
                   A confirmation email has been sent to your registered email address.
                </p>
                <button className="button-primary" style={{width: '100%', marginTop: '30px'}} onClick={() => setShowPIN(false)}>Close</button>
             </div>
          </div>
        )}

        {/* Review Modal */}
        {showReviewModal && (
           <div className="modal-overlay-v3 animate-fade">
              <div className="ui-card modal-v3" style={{width: '400px'}}>
                 <div className="modal-header-v3">
                    <h3>Rate Donation</h3>
                    <button onClick={() => setShowReviewModal(false)}><X size={20} /></button>
                 </div>
                 <form onSubmit={handleReviewSubmit} style={{padding: '20px'}}>
                    <div style={{textAlign: 'center', marginBottom: '20px'}}>
                       <p>How was the food quality?</p>
                       <div style={{display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '10px'}}>
                          {[1, 2, 3, 4, 5].map(num => (
                             <Star 
                                key={num} 
                                size={28} 
                                className={reviewData.rating >= num ? 'star-active' : 'star-inactive'}
                                onClick={() => setReviewData({...reviewData, rating: num})}
                                fill={reviewData.rating >= num ? "currentColor" : "none"}
                                style={{cursor: 'pointer', color: reviewData.rating >= num ? '#f59e0b' : '#ddd'}}
                             />
                          ))}
                       </div>
                    </div>
                    <textarea 
                       placeholder="Leave a comment..."
                       value={reviewData.review}
                       onChange={(e) => setReviewData({...reviewData, review: e.target.value})}
                       style={{width: '100%', height: '80px', padding: '10px', borderRadius: '4px', border: '1px solid #ddd', marginBottom: '20px'}}
                    />
                    <button type="submit" className="button-primary" style={{width: '100%'}}>Submit Feedback</button>
                 </form>
              </div>
           </div>
        )}
      </div>
    </div>
  );
};

export default NGODashboard;
