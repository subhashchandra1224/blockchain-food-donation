import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, BarChart2, Zap, MoreVertical, TrendingUp, Search, PieChart, FileText, Trash2 } from 'lucide-react';
import './Dashboard.css';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('donations');
  const [stats, setStats] = useState(null);
  const [ngos, setNgos] = useState([]);
  const [allDonations, setAllDonations] = useState([]);

  useEffect(() => {
    fetchStats();
    if (activeTab === 'ngos') fetchNGOs();
    if (activeTab === 'donations') fetchAllDonations();

    const interval = setInterval(() => {
      fetchStats();
      if (activeTab === 'ngos') fetchNGOs();
      if (activeTab === 'donations') fetchAllDonations();
    }, 5000);

    return () => clearInterval(interval);
  }, [activeTab]);

  const fetchStats = async () => {
    try {
      const res = await axios.get('/api/auth/stats', {
        headers: { 'x-auth-token': localStorage.getItem('token') }
      });
      setStats(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAllDonations = async () => {
    try {
      const res = await axios.get('/api/food/all', {
        headers: { 'x-auth-token': localStorage.getItem('token') }
      });
      setAllDonations(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchNGOs = async () => {
    try {
      const res = await axios.get('/api/auth/ngos', {
        headers: { 'x-auth-token': localStorage.getItem('token') }
      });
      setNgos(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleVerifyNGO = async (id) => {
    try {
      await axios.put(`/api/auth/verify-ngo/${id}`, {}, {
        headers: { 'x-auth-token': localStorage.getItem('token') }
      });
      alert('NGO Verified Successfully!');
      fetchNGOs();
    } catch (err) {
      alert('Verification failed');
    }
  };

  const handleDeleteListing = async (id) => {
    if (!window.confirm('Are you sure you want to completely delete this food listing?')) return;
    try {
      await axios.delete(`/api/food/${id}`, {
        headers: { 'x-auth-token': localStorage.getItem('token') }
      });
      fetchAllDonations();
      fetchStats();
    } catch (err) {
      console.error(err);
      alert('Failed to delete listing.');
    }
  };

  return (
    <div className="dashboard-page animate-fade">
      <div className="container">
        <header className="dashboard-header-v3">
          <h1>Admin Dashboard</h1>
        </header>

        {/* Live Stats Cards */}
        <div className="stats-grid-v3" style={{marginBottom: '30px'}}>
          <div className="stat-card-v3 ui-card">
            <div className="stat-icon-v3 icon-blue"><Users size={28} /></div>
            <div className="stat-content-v3">
              <span className="stat-label-v3">Total Users</span>
              <span className="stat-value-v3">{stats ? stats.totalUsers : '...'}</span>
              <span className="stat-label-v3">Donors & NGOs</span>
            </div>
          </div>
          <div className="stat-card-v3 ui-card">
            <div className="stat-icon-v3 icon-green"><BarChart2 size={28} /></div>
            <div className="stat-content-v3">
              <span className="stat-label-v3">Total Donations</span>
              <span className="stat-value-v3">{stats ? stats.totalDonations : '...'}</span>
              <span className="stat-label-v3">All listings</span>
            </div>
          </div>
          <div className="stat-card-v3 ui-card">
            <div className="stat-icon-v3 icon-yellow"><Zap size={28} /></div>
            <div className="stat-content-v3">
              <span className="stat-label-v3">Completed Pickups</span>
              <span className="stat-value-v3">{stats ? stats.totalCollected : '...'}</span>
              <span className="stat-label-v3">Verified collections</span>
            </div>
          </div>
          <div className="stat-card-v3 ui-card">
            <div className="stat-icon-v3 icon-blue"><TrendingUp size={28} /></div>
            <div className="stat-content-v3">
              <span className="stat-label-v3">Total Impact</span>
              <span className="stat-value-v3">{stats ? `${stats.totalImpactKg} kg` : '...'}</span>
              <span className="stat-label-v3">Food saved</span>
            </div>
          </div>
        </div>

        <div className="admin-grid-v3" style={{display: 'grid', gridTemplateColumns: '1fr 350px', gap: '30px'}}>
           <div className="admin-left-col">
              <div className="ui-card" style={{padding: '0', overflow: 'hidden'}}>
                 <div className="admin-tabs-v3" style={{display: 'flex', borderBottom: '1px solid #eee'}}>
                    {['Recent Donations', 'NGOs', 'Reports'].map(tab => (
                       <button 
                          key={tab}
                          className={`admin-tab-btn ${activeTab === tab.toLowerCase() ? 'active' : ''}`}
                          onClick={() => setActiveTab(tab.toLowerCase())}
                          style={{
                             flex: 1, 
                             padding: '15px', 
                             border: 'none', 
                             background: activeTab === tab.toLowerCase() ? 'white' : '#f9f9f9',
                             fontWeight: '600',
                             cursor: 'pointer',
                             borderBottom: activeTab === tab.toLowerCase() ? '2px solid var(--primary)' : 'none'
                          }}
                       >
                          {tab}
                       </button>
                    ))}
                 </div>
                 
                 <div className="admin-table-container-v3">
                    {activeTab === 'donations' && (
                       <>
                          <div style={{display: 'grid', gridTemplateColumns: '1fr 1.5fr 1fr 100px', padding: '15px 30px', background: '#f9f9f9', borderBottom: '1px solid #eee', fontSize: '0.85rem', fontWeight: 'bold', color: '#666'}}>
                             <div>Donor</div>
                             <div>Food Item</div>
                             <div>Status</div>
                             <div>Action</div>
                          </div>
                          {allDonations.length === 0 ? (
                            <div style={{padding: '40px', textAlign: 'center', color: '#999'}}>No donations yet.</div>
                          ) : (
                            allDonations.map(item => (
                              <div key={item._id} className="admin-row-v3" style={{display: 'grid', gridTemplateColumns: '1fr 1.5fr 1fr 100px', padding: '20px 30px', borderBottom: '1px solid #eee', alignItems: 'center'}}>
                                <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
                                  <div style={{width: '40px', height: '40px', background: '#eee', borderRadius: '4px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                                    {item.imageUrl
                                      ? <img src={item.imageUrl} style={{width: '100%', height: '100%', objectFit: 'cover'}} alt="" />
                                      : <FileText size={18} color="#999" />}
                                  </div>
                                  <div>
                                    <h4 style={{fontSize: '0.95rem'}}>{item.donor?.name || 'Unknown'}</h4>
                                    <span style={{fontSize: '0.8rem', color: '#999'}}>{new Date(item.createdAt).toLocaleDateString()}</span>
                                  </div>
                                </div>
                                <div>
                                  <span style={{fontSize: '0.85rem', fontWeight: '600'}}>{item.name}</span><br/>
                                  <span style={{fontSize: '0.8rem', color: '#999'}}>{item.quantity} | ID: {item.onChainId}</span>
                                </div>
                                <div>
                                  <span className={`status-indicator-v3 ${item.status}`} style={{fontSize: '0.75rem', padding: '4px 10px'}}>
                                    {item.status}
                                  </span>
                                </div>
                                <div>
                                   <button 
                                      className="button-secondary" 
                                      style={{padding: '5px', fontSize: '0.8rem', color: '#dc2626', borderColor: 'transparent', background: 'transparent'}}
                                      onClick={() => handleDeleteListing(item._id)}
                                      title="Delete Listing"
                                   >
                                      <Trash2 size={18} />
                                   </button>
                                </div>
                              </div>
                            ))
                          )}
                       </>
                    )}

                    {activeTab === 'ngos' && (
                       <>
                          <div style={{display: 'grid', gridTemplateColumns: '1.5fr 1.5fr 1fr', padding: '15px 30px', background: '#f9f9f9', borderBottom: '1px solid #eee', fontSize: '0.85rem', fontWeight: 'bold', color: '#666'}}>
                             <div>NGO Name</div>
                             <div>Email / Wallet</div>
                             <div>Status</div>
                          </div>
                          {ngos.map(ngo => (
                             <div key={ngo._id} className="admin-row-v3" style={{display: 'grid', gridTemplateColumns: '1.5fr 1.5fr 1fr', padding: '20px 30px', borderBottom: '1px solid #eee', alignItems: 'center'}}>
                                <div>
                                   <h4 style={{fontSize: '0.95rem'}}>{ngo.name}</h4>
                                   <span style={{fontSize: '0.8rem', color: '#999'}}>Registered {new Date(ngo.createdAt).toLocaleDateString()}</span>
                                </div>
                                <div>
                                   <span style={{fontSize: '0.85rem'}}>{ngo.email}</span><br/>
                                   <span style={{fontSize: '0.75rem', color: '#999'}}>{ngo.walletAddress || 'No wallet linked'}</span>
                                </div>
                                <div>
                                   {ngo.isVerified ? (
                                      <span className="status-indicator-v3 available" style={{fontSize: '0.75rem', padding: '4px 10px'}}>Verified</span>
                                   ) : (
                                      <button 
                                         className="button-primary" 
                                         style={{padding: '5px 12px', fontSize: '0.8rem'}}
                                         onClick={() => handleVerifyNGO(ngo._id)}
                                      >
                                         Verify Now
                                      </button>
                                   )}
                                </div>
                             </div>
                          ))}
                       </>
                    )}
                 </div>
              </div>
           </div>

           <div className="admin-right-col">
              <div className="ui-card" style={{marginBottom: '20px'}}>
                 <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'}}>
                    <h3>Platform Summary</h3>
                 </div>
                 <div style={{display: 'flex', flexDirection: 'column', gap: '16px'}}>
                    <div style={{display: 'flex', justifyContent: 'space-between', padding: '12px', background: '#f9f9f9', borderRadius: '6px'}}>
                       <span style={{fontSize: '0.9rem', color: '#666'}}>Available Listings</span>
                       <span style={{fontWeight: 'bold', color: 'var(--primary)'}}>
                         {allDonations.filter(d => d.status === 'available').length}
                       </span>
                    </div>
                    <div style={{display: 'flex', justifyContent: 'space-between', padding: '12px', background: '#f9f9f9', borderRadius: '6px'}}>
                       <span style={{fontSize: '0.9rem', color: '#666'}}>Pending Pickups</span>
                       <span style={{fontWeight: 'bold', color: '#f59e0b'}}>
                         {allDonations.filter(d => d.status === 'requested').length}
                       </span>
                    </div>
                    <div style={{display: 'flex', justifyContent: 'space-between', padding: '12px', background: '#f9f9f9', borderRadius: '6px'}}>
                       <span style={{fontSize: '0.9rem', color: '#666'}}>Completed</span>
                       <span style={{fontWeight: 'bold', color: '#2E7D32'}}>
                         {allDonations.filter(d => d.status === 'collected').length}
                       </span>
                    </div>
                    <div style={{display: 'flex', justifyContent: 'space-between', padding: '12px', background: '#f9f9f9', borderRadius: '6px'}}>
                       <span style={{fontSize: '0.9rem', color: '#666'}}>Emergency Items</span>
                       <span style={{fontWeight: 'bold', color: '#dc2626'}}>
                         {allDonations.filter(d => d.isEmergency).length}
                       </span>
                    </div>
                    <div style={{display: 'flex', justifyContent: 'space-between', padding: '12px', background: '#f9f9f9', borderRadius: '6px'}}>
                       <span style={{fontSize: '0.9rem', color: '#666'}}>Total NGOs</span>
                       <span style={{fontWeight: 'bold', color: '#666'}}>{ngos.length || '—'}</span>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
