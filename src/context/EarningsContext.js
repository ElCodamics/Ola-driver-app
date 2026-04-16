import React, { createContext, useState, useContext, useCallback } from 'react';
import api from '../services/api';

const EarningsContext = createContext();

export const EarningsProvider = ({ children }) => {
  const [dashboard, setDashboard] = useState({ today_earnings: 0, today_rides: 0 });
  const [history, setHistory] = useState([]);
  const [weeklyEarnings, setWeeklyEarnings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchEarnings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [dbRes, hsRes, wkRes] = await Promise.all([
        api.get('/earnings/get_dashboard.php'),
        api.get('/earnings/get_history.php'),
        api.get('/driver/weekly_earnings.php')
      ]);

      if (dbRes.data.success) {
        setDashboard(dbRes.data.dashboard);
      }
      
      if (hsRes.data.success) {
        setHistory(hsRes.data.history);
      }

      if (wkRes.data.success) {
        setWeeklyEarnings(wkRes.data.weeklyEarnings);
      }
    } catch (e) {
      console.error('Error fetching earnings:', e);
      setError('Failed to load earnings data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  const clearEarnings = () => {
    setDashboard({ today_earnings: 0, today_rides: 0 });
    setHistory([]);
    setWeeklyEarnings([]);
    setError(null);
  };

  return (
    <EarningsContext.Provider value={{ 
      dashboard, 
      history, 
      weeklyEarnings,
      loading, 
      error, 
      fetchEarnings, 
      clearEarnings 
    }}>
      {children}
    </EarningsContext.Provider>
  );
};

export const useEarnings = () => useContext(EarningsContext);
