import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Trophy, Medal, Award, Star, TrendingUp } from 'lucide-react';
import './Dashboard.css';

const Leaderboard = () => {
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchLeaderboard();
    fetchStats();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const res = await axios.get('/api/auth/leaderboard');
      setDonors(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await axios.get('/api/auth/stats');
      setStats(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="dashboard-page animate-fade">
      <div className="container">
        <header className="dashboard-header-v3" style={{textAlign: 'center', display: 'block', marginBottom: '40px'}}>
          <Trophy size={48} color="#f59e0b" style={{marginBottom: '10px'}} />
          <h1>Global Impact Leaderboard</h1>
          <p style={{color: '#666'}}>Celebrating our top heroes in the fight against food waste.</p>
        </header>

        <div className="leaderboard-grid" style={{maxWidth: '800px', margin: '0 auto'}}>
          <div className="ui-card" style={{padding: '0'}}>
             <div style={{display: 'grid', gridTemplateColumns: '80px 1fr 150px 150px', padding: '20px 30px', background: '#f9f9f9', borderBottom: '2px solid #eee', fontWeight: 'bold', color: '#666'}}>
                <div>Rank</div>
                <div>Hero Name</div>
                <div>Impact Credits</div>
                <div>Trust Score</div>
             </div>
             
             {loading ? (
                <div style={{padding: '40px', textAlign: 'center'}}>Loading heroes...</div>
             ) : (
                donors.map((donor, index) => (
                   <div key={donor._id} className="leaderboard-row" style={{display: 'grid', gridTemplateColumns: '80px 1fr 150px 150px', padding: '25px 30px', borderBottom: '1px solid #eee', alignItems: 'center'}}>
                      <div style={{fontSize: '1.2rem', fontWeight: 'bold', color: index < 3 ? '#f59e0b' : '#999'}}>
                         {index === 0 && <Medal size={24} />}
                         {index === 1 && <Award size={24} color="#94a3b8" />}
                         {index === 2 && <Award size={24} color="#b45309" />}
                         {index > 2 && `#${index + 1}`}
                      </div>
                      <div style={{display: 'flex', alignItems: 'center', gap: '15px'}}>
                         <div style={{width: '45px', height: '45px', borderRadius: '50%', background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#666'}}>
                            {donor.name[0]}
                         </div>
                         <div>
                            <div style={{fontWeight: 'bold', fontSize: '1.05rem'}}>{donor.name}</div>
                            <div style={{fontSize: '0.8rem', color: '#999'}}>Verified Donor</div>
                         </div>
                      </div>
                      <div style={{fontWeight: 'bold', color: 'var(--primary)', fontSize: '1.1rem'}}>
                         {donor.impactCredits} pts
                      </div>
                      <div>
                         <div style={{display: 'flex', alignItems: 'center', gap: '5px'}}>
                            <Star size={14} fill="#f59e0b" color="#f59e0b" />
                            <span style={{fontWeight: 'bold'}}>{donor.trustScore}/100</span>
                         </div>
                         <div style={{fontSize: '0.7rem', color: '#999'}}>Reliability</div>
                      </div>
                   </div>
                ))
             )}
          </div>
        </div>

        <div style={{marginTop: '40px', textAlign: 'center'}}>
           <div className="ui-card" style={{display: 'inline-block', padding: '20px 40px', background: 'linear-gradient(135deg, #2E7D32, #1b5e20)', color: 'white'}}>
              <div style={{display: 'flex', alignItems: 'center', gap: '15px'}}>
                 <TrendingUp size={32} />
                 <div style={{textAlign: 'left'}}>
                    <div style={{fontSize: '1.2rem', fontWeight: 'bold'}}>Total Impact: {stats ? stats.totalImpactKg.toLocaleString() : '0'} kg Saved</div>
                    <div style={{fontSize: '0.9rem', opacity: '0.8'}}>Join the top heroes today!</div>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
