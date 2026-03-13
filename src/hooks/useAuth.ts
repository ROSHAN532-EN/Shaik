import { useState, useEffect } from 'react';
import { User } from '../types';
import { v4 as uuidv4 } from 'uuid';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('ts_user');
    if (stored) {
      setUser(JSON.parse(stored));
    } else {
      // For demo, create a random user if none exists
      const newUser: User = {
        id: uuidv4(),
        name: `User_${Math.floor(Math.random() * 1000)}`,
        city: '',
        rating: 5.0
      };
      localStorage.setItem('ts_user', JSON.stringify(newUser));
      setUser(newUser);
    }
    setLoading(false);
  }, []);

  const updateCity = async (city: string) => {
    if (!user) return;
    const updated = { ...user, city };
    setUser(updated);
    localStorage.setItem('ts_user', JSON.stringify(updated));
    
    // Sync with backend
    await fetch('/api/users/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated)
    });
  };

  return { user, loading, updateCity };
}
