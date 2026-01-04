import React, { useState, FormEvent, ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import './CreateCommunity.css';

const CreateCommunity: React.FC = () => {
  const [name, setName] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [isPrivate, setIsPrivate] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await api.post('/communities', {
        name,
        description,
        isPrivate
      });
      
      alert('Community created successfully!');
      navigate(`/communities/${response.data.community._id}`);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create community');
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="create-community-container">
        <div className="card">
          <h1>Create New Community</h1>
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Community Name *</label>
              <input
                type="text"
                className="form-control"
                value={name}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
                placeholder="Enter community name"
                required
              />
            </div>

            <div className="form-group">
              <label>Description *</label>
              <textarea
                className="form-control"
                rows={5}
                value={description}
                onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setDescription(e.target.value)}
                placeholder="Describe your community..."
                required
                maxLength={1000}
              />
              <small>{description.length}/1000 characters</small>
            </div>

            <div className="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  checked={isPrivate}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setIsPrivate(e.target.checked)}
                />
                <span>Make this community private (invitation only)</span>
              </label>
            </div>

            {error && <div className="error">{error}</div>}

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate('/communities')}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Creating...' : 'Create Community'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateCommunity;