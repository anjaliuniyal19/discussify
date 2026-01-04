import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Resource } from '../types';
import './Resources.css';

const Resources: React.FC = () => {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async (): Promise<void> => {
    try {
      const response = await api.get('/resources');
      setResources(response.data.resources);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching resources:', err);
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading resources...</div>;
  }

  return (
    <div className="container">
      <h1>All Resources</h1>

      <div className="resources-grid">
        {resources.length > 0 ? (
          resources.map(resource => (
            <div key={resource._id} className="resource-card">
              <div className="resource-type-badge">{resource.type}</div>
              <h3>{resource.title}</h3>
              {resource.description && (
                <p className="resource-description">{resource.description}</p>
              )}
              <div className="resource-meta">
                <span>By {resource.author?.username}</span>
                <span>in {resource.community?.name}</span>
              </div>
              
                <a href={resource.link}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                View Resource
              </a>
            </div>
          ))
        ) : (
          <p className="no-results">No resources found.</p>
        )}
      </div>
    </div>
  );
};

export default Resources;