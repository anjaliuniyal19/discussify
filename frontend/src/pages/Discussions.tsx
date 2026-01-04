import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Discussion } from '../types';
import './Discussions.css';

const Discussions: React.FC = () => {
  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDiscussions();
  }, []);

  const fetchDiscussions = async (): Promise<void> => {
    try {
      const response = await api.get('/discussions');
      setDiscussions(response.data.discussions);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching discussions:', err);
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading discussions...</div>;
  }

  return (
    <div className="container">
      <h1>All Discussions</h1>

      <div className="discussions-list">
        {discussions.length > 0 ? (
          discussions.map(discussion => (
            <div
              key={discussion._id}
              className="discussion-item"
              onClick={() => navigate(`/discussions/${discussion._id}`)}
            >
              <h3>{discussion.title}</h3>
              <p className="discussion-preview">
                {discussion.content.substring(0, 150)}...
              </p>
              <div className="discussion-meta">
                <span>By {discussion.author?.username}</span>
                <span>in {discussion.community?.name}</span>
                <span>{discussion.comments.length} comments</span>
              </div>
            </div>
          ))
        ) : (
          <p className="no-results">No discussions found.</p>
        )}
      </div>
    </div>
  );
};

export default Discussions;