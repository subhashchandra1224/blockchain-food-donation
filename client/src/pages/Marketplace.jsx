import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, MapPin, Clock, Package, Filter, ChevronRight } from 'lucide-react';
import { getContract } from '../utils/blockchain';
import './Marketplace.css';

const Marketplace = ({ user }) => {
  const [listings, setListings] = useState([]);
  const [loadingItems, setLoadingItems] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filterMode, setFilterMode] = useState('All');

  useEffect(() => {
    fetchListings();
    const interval = setInterval(fetchListings, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchListings = async () => {
    try {
      const res = await axios.get('/api/food');
      // Sort by Emergency first, then priority level
      const sorted = res.data.sort((a, b) => {
         if (a.isEmergency && !b.isEmergency) return -1;
         if (!a.isEmergency && b.isEmergency) return 1;
         return 0;
      });
      setListings(sorted);
    } catch (err) {
      console.error(err);
    }
  };

  const handleClaim = async (item) => {
    if (!user) return alert('Please login to claim food.');
    if (user.role !== 'ngo') return alert('Only NGOs can claim food.');
    
    setLoadingItems(prev => ({ ...prev, [item._id]: true }));
    try {
      const contract = await getContract();
      const tx = await contract.requestFood(item.onChainId);
      await tx.wait();
      await axios.put(`/api/food/request/${item._id}`, {}, {
        headers: { 'x-auth-token': localStorage.getItem('token') }
      });
      alert(`Request successful!`);
      fetchListings();
    } catch (err) {
      console.error("Claiming food failed error details:", err);
      const errMsg = err.response?.data?.msg || err.reason || err.message || err;
      alert(`Failed to claim food: ${errMsg}`);
    } finally {
      setLoadingItems(prev => ({ ...prev, [item._id]: false }));
    }
  };

  const filteredListings = listings.filter(l => {
    const matchesSearch = l.name.toLowerCase().includes(searchTerm.toLowerCase());
    if (!matchesSearch) return false;
    
    if (filterMode === 'Emergency') return l.isEmergency;
    if (filterMode === 'High Priority') return l.aiPrediction?.priorityLevel === 'High';
    return true;
  });

  return (
    <div className="marketplace-page animate-fade">
      <div className="container">
        <header className="marketplace-header-v3">
          <div className="mkt-info-v3">
             <h1>Food Listings</h1>
             <p>Browse available food donations from local restaurants.</p>
          </div>
          <div className="mkt-actions-v3" style={{display: 'flex', gap: '15px'}}>
             <div className="search-bar-v3" style={{position: 'relative'}}>
                <Search size={18} style={{position: 'absolute', left: '10px', top: '10px', color: '#999'}} />
                <input 
                  type="text" 
                  placeholder="Search listings..." 
                  style={{padding: '8px 10px 8px 35px', borderRadius: '4px', border: '1px solid #ddd'}}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
             </div>
             <div style={{position: 'relative'}}>
               <button 
                 className="button-secondary" 
                 style={{padding: '8px 16px', fontSize: '0.9rem', background: filterMode !== 'All' ? '#eef2ff' : 'white', borderColor: filterMode !== 'All' ? 'var(--primary)' : '#ddd'}}
                 onClick={() => setShowFilters(!showFilters)}
               >
                  <Filter size={16} /> {filterMode === 'All' ? 'Filters' : filterMode}
               </button>
               
               {showFilters && (
                 <div className="ui-card" style={{position: 'absolute', top: '110%', right: '0', padding: '10px', zIndex: 10, width: '180px', display: 'flex', flexDirection: 'column', gap: '5px'}}>
                    <button className="button-secondary" style={{border: 'none', textAlign: 'left', background: filterMode === 'All' ? '#f0f0f0' : 'transparent'}} onClick={() => { setFilterMode('All'); setShowFilters(false); }}>All Items</button>
                    <button className="button-secondary" style={{border: 'none', textAlign: 'left', color: '#dc2626', background: filterMode === 'Emergency' ? '#fef2f2' : 'transparent'}} onClick={() => { setFilterMode('Emergency'); setShowFilters(false); }}>Emergency Only</button>
                    <button className="button-secondary" style={{border: 'none', textAlign: 'left', color: '#f59e0b', background: filterMode === 'High Priority' ? '#fffbeb' : 'transparent'}} onClick={() => { setFilterMode('High Priority'); setShowFilters(false); }}>High Priority</button>
                 </div>
               )}
             </div>
          </div>
        </header>

        <div className="mkt-grid-v3">
           {filteredListings.length === 0 ? (
             <div className="ui-card" style={{padding: '40px', textAlign: 'center', color: '#999'}}>
                <Package size={48} style={{marginBottom: '10px'}} />
                <p>No food listings available at the moment.</p>
             </div>
           ) : (
             filteredListings.map(item => (
               <div key={item._id} className="mkt-card-v3 ui-card">
                     <div className="mkt-icon-v3">
                        <Package size={24} />
                     </div>
                     <div className="mkt-info-v3">
                        <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                           <h3>{item.name}</h3>
                           {item.isEmergency && <span style={{background: '#fee2e2', color: '#dc2626', fontSize: '0.65rem', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold'}}>EMERGENCY</span>}
                        </div>
                        <p>{item.quantity} kg | {item.donor?.name || 'Local Donor'}</p>
                        <div style={{fontSize: '0.8rem', color: '#666', marginTop: '3px'}}>📍 {item.location || 'Local Partner Restaurant'}</div>
                         {item.aiPrediction && (
                            <div style={{marginTop: '5px', display: 'flex', alignItems: 'center', gap: '10px'}}>
                               <span style={{fontSize: '0.75rem', color: item.aiPrediction.priorityLevel === 'High' ? '#dc2626' : '#2E7D32', fontWeight: '700'}}>
                                  AI Safety: {item.aiPrediction.consumptionWindow}
                               </span>
                               <div style={{width: '6px', height: '6px', borderRadius: '50%', background: item.aiPrediction.priorityLevel === 'High' ? '#dc2626' : '#2E7D32'}}></div>
                            </div>
                         )}
                         {item.availableFrom && (
                            <div style={{marginTop: '5px', fontSize: '0.75rem', color: '#666', display: 'flex', alignItems: 'center', gap: '5px'}}>
                               <Clock size={12} /> Ready: {item.availableFrom} - {item.availableUntil}
                               {item.isRecurring && <span style={{color: 'var(--primary)', fontWeight: 'bold'}}>(Daily)</span>}
                            </div>
                         )}
                      </div>
                  <div className="mkt-status-col" style={{borderLeft: '1px solid #eee', paddingLeft: '15px'}}>
                     <div style={{fontSize: '0.7rem', color: '#999', marginBottom: '5px'}}>RESOURCES NEEDED</div>
                     <div style={{display: 'flex', gap: '10px'}}>
                        <div style={{textAlign: 'center'}}>
                           <div style={{fontSize: '0.9rem', fontWeight: 'bold'}}>{Math.ceil(parseInt(item.quantity || 0) / 10) || 1}</div>
                           <div style={{fontSize: '0.6rem', color: '#999'}}>Boxes</div>
                        </div>
                        <div style={{textAlign: 'center'}}>
                           <div style={{fontSize: '0.9rem', fontWeight: 'bold'}}>{Math.ceil(parseInt(item.quantity || 0) / 15) || 1}</div>
                           <div style={{fontSize: '0.6rem', color: '#999'}}>Staff</div>
                        </div>
                     </div>
                  </div>
                  <div className="mkt-action-col">
                     <button 
                        className={item.status === 'available' ? 'button-primary' : 'button-secondary'}
                        style={{width: '100%', fontSize: '0.85rem'}}
                        onClick={() => handleClaim(item)}
                        disabled={loadingItems[item._id] || item.status !== 'available'}
                     >
                        {loadingItems[item._id] ? 'Claiming...' : (item.status === 'available' ? 'Request Item' : 'Requested')}
                     </button>
                  </div>
               </div>
             ))
           )}
        </div>
      </div>
    </div>
  );
};

export default Marketplace;
