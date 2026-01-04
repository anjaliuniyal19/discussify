import React, { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Community } from '../types';
import { useAuth } from '../context/AuthContext';
import './Communities.css';

const Communities: React.FC = () => {
  const [communities, setCommunities] = useState<Community[]>([]);
  const [myCommunities, setMyCommunities] = useState<Community[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [activeTab, setActiveTab] = useState<string>('all');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchCommunities();
    if (isAuthenticated) {
      fetchMyCommunities();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const fetchCommunities = async (search: string = ''): Promise<void> => {
    try {
      const response = await api.get(`/communities?search=${search}`);
      setCommunities(response.data.communities);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch communities');
      setLoading(false);
    }
  };

  const fetchMyCommunities = async (): Promise<void> => {
    try {
      const response = await api.get('/communities?myCommunities=true');
      setMyCommunities(response.data.communities);
    } catch (err) {
      console.error('Error fetching my communities:', err);
    }
  };

  const handleSearch = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    fetchCommunities(searchTerm);
  };

  const handleJoinCommunity = async (communityId: string): Promise<void> => {
    if (!isAuthenticated) {
      alert('Please login to join communities');
      navigate('/login');
      return;
    }

    try {
      await api.post(`/communities/${communityId}/join`);
      alert('Joined community successfully!');
      fetchCommunities();
      fetchMyCommunities();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to join community');
    }
  };

  const handleCreateCommunity = (): void => {
    if (!isAuthenticated) {
      alert('Please login to create communities');
      navigate('/login');
      return;
    }
    navigate('/communities/create');
  };

  const displayedCommunities = activeTab === 'all' ? communities : myCommunities;

  if (loading) {
    return <div className="loading">Loading communities...</div>;
  }

  return (
    <div className="container">
      <div className="communities-header">
        <h1>Communities</h1>
        <button onClick={handleCreateCommunity} className="btn btn-primary">
          Create Community
        </button>
      </div>

      {isAuthenticated && (
        <div className="communities-tabs">
          <button
            className={`tab ${activeTab === 'all' ? 'active' : ''}`}
            onClick={() => setActiveTab('all')}
          >
            All Communities
          </button>
          <button
            className={`tab ${activeTab === 'my' ? 'active' : ''}`}
            onClick={() => setActiveTab('my')}
          >
            My Communities
          </button>
        </div>
      )}

      <form onSubmit={handleSearch} className="search-form">
        <input
          type="text"
          className="form-control"
          placeholder="Search communities..."
          value={searchTerm}
          onChange={(e: ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
        />
        <button type="submit" className="btn btn-primary">
          Search
        </button>
      </form>

      {error && <div className="error">{error}</div>}

      <div className="communities-grid">
        {displayedCommunities.length > 0 ? (
          displayedCommunities.map(community => {
            const isMember = isAuthenticated && community.members.some((m: any) => 
              m._id === user?.id || m._id === user?._id || m === user?.id || m === user?._id
            );

            return (
              <div key={community._id} className="community-card">
                <h3>{community.name}</h3>
                <p className="community-description">{community.description}</p>
                <div className="community-meta">
                  <span>👥 {community.members.length} members</span>
                  <span>{community.isPrivate ? '🔒 Private' : '🌐 Public'}</span>
                </div>
                <div className="community-creator">
                  Created by: {community.creator?.username}
                </div>
                <div className="community-actions">
                  <Link
                    to={`/communities/${community._id}`}
                    className="btn btn-secondary"
                  >
                    View
                  </Link>
                  {!isMember && (
                    <button
                      onClick={() => handleJoinCommunity(community._id)}
                      className="btn btn-primary"
                    >
                      {isAuthenticated ? 'Join' : 'Login to Join'}
                    </button>
                  )}
                  {isMember && (
                    <span className="member-badge">✓ Member</span>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <p className="no-results">
            {activeTab === 'my' 
              ? 'You haven\'t joined any communities yet.'
              : 'No communities found.'}
          </p>
        )}
      </div>
    </div>
  );
};

export default Communities;