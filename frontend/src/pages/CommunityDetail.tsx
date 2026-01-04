import React, { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Community, Discussion, Resource } from '../types';
import './CommunityDetail.css';

/**
 * Community detail page with discussions and resources
 */
const CommunityDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, isAdmin, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  
  const [community, setCommunity] = useState<Community | null>(null);
  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [activeTab, setActiveTab] = useState<string>('discussions');
  const [loading, setLoading] = useState<boolean>(true);
  
  // New discussion form
  const [showDiscussionForm, setShowDiscussionForm] = useState<boolean>(false);
  const [discussionTitle, setDiscussionTitle] = useState<string>('');
  const [discussionContent, setDiscussionContent] = useState<string>('');
  
  // New resource form
  const [showResourceForm, setShowResourceForm] = useState<boolean>(false);
  const [resourceTitle, setResourceTitle] = useState<string>('');
  const [resourceType, setResourceType] = useState<'article' | 'video' | 'link' | 'other'>('article');
  const [resourceLink, setResourceLink] = useState<string>('');
  const [resourceDescription, setResourceDescription] = useState<string>('');

  useEffect(() => {
    fetchCommunityData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchCommunityData = async (): Promise<void> => {
    try {
      const [communityRes, discussionsRes, resourcesRes] = await Promise.all([
        api.get(`/communities/${id}`),
        api.get(`/discussions?communityId=${id}`),
        api.get(`/resources?communityId=${id}`)
      ]);

      setCommunity(communityRes.data.community);
      setDiscussions(discussionsRes.data.discussions);
      setResources(resourcesRes.data.resources);
      setLoading(false);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to fetch community data');
      navigate('/communities');
    }
  };

  const handleJoinCommunity = async (): Promise<void> => {
    if (!isAuthenticated) {
      alert('Please login to join this community');
      navigate('/login', { state: { from: { pathname: `/communities/${id}` } } });
      return;
    }

    try {
      await api.post(`/communities/${id}/join`);
      alert('Joined community successfully!');
      fetchCommunityData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to join community');
    }
  };

  const handleCreateDiscussion = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();

    if (!isAuthenticated) {
      alert('Please login to create discussions');
      navigate('/login', { state: { from: { pathname: `/communities/${id}` } } });
      return;
    }
    
    try {
      await api.post('/discussions', {
        title: discussionTitle,
        content: discussionContent,
        communityId: id
      });
      
      alert('Discussion created successfully!');
      setShowDiscussionForm(false);
      setDiscussionTitle('');
      setDiscussionContent('');
      fetchCommunityData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to create discussion');
    }
  };

  const handleShareResource = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();

    if (!isAuthenticated) {
      alert('Please login to share resources');
      navigate('/login', { state: { from: { pathname: `/communities/${id}` } } });
      return;
    }
    
    try {
      await api.post('/resources', {
        title: resourceTitle,
        type: resourceType,
        link: resourceLink,
        description: resourceDescription,
        communityId: id
      });
      
      alert('Resource shared successfully!');
      setShowResourceForm(false);
      setResourceTitle('');
      setResourceLink('');
      setResourceDescription('');
      fetchCommunityData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to share resource');
    }
  };

  const handleDeleteCommunity = async (): Promise<void> => {
    if (!window.confirm('Are you sure you want to delete this community?')) {
      return;
    }
    
    try {
      await api.delete(`/communities/${id}`);
      alert('Community deleted successfully!');
      navigate('/communities');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to delete community');
    }
  };

  const handleNewDiscussionClick = (): void => {
    if (!isAuthenticated) {
      alert('Please login to create discussions');
      navigate('/login', { state: { from: { pathname: `/communities/${id}` } } });
      return;
    }
    setShowDiscussionForm(!showDiscussionForm);
  };

  const handleShareResourceClick = (): void => {
    if (!isAuthenticated) {
      alert('Please login to share resources');
      navigate('/login', { state: { from: { pathname: `/communities/${id}` } } });
      return;
    }
    setShowResourceForm(!showResourceForm);
  };

  if (loading) {
    return <div className="loading">Loading community...</div>;
  }

  if (!community) {
    return <div className="container">Community not found</div>;
  }

  const isMember = isAuthenticated && community.members.some((m: any) => 
    m._id === user?.id || m._id === user?._id
  );
  const isCreator = isAuthenticated && (
    community.creator._id === user?.id || community.creator._id === user?._id
  );

  // Show content for public communities or if user is a member
  const canViewContent = !community.isPrivate || isMember;

  return (
    <div className="container">
      <div className="community-detail-header">
        <div>
          <h1>{community.name}</h1>
          <p className="community-detail-description">{community.description}</p>
          <div className="community-detail-meta">
            <span>👥 {community.members.length} members</span>
            <span>{community.isPrivate ? '🔒 Private' : '🌐 Public'}</span>
            <span>Created by {community.creator.username}</span>
          </div>
        </div>
        
        {isAdmin && (
          <button onClick={handleDeleteCommunity} className="btn btn-danger">
            Delete Community
          </button>
        )}
      </div>

      {/* Show join prompt for non-members of public communities */}
      {!isMember && !community.isPrivate && (
        <div className="alert alert-info">
          {isAuthenticated ? (
            <>
              <p>💡 You are not a member of this community yet. Join to participate in discussions and share resources!</p>
              <button 
                onClick={handleJoinCommunity} 
                className="btn btn-primary"
              >
                Join Community
              </button>
            </>
          ) : (
            <>
              <p>💡 Please login to join this community and participate in discussions.</p>
              <button 
                onClick={() => navigate('/login', { state: { from: { pathname: `/communities/${id}` } } })} 
                className="btn btn-primary"
              >
                Login to Join
              </button>
            </>
          )}
        </div>
      )}

      {/* Show warning for private communities */}
      {!isMember && community.isPrivate && (
        <div className="alert alert-warning">
          <p>🔒 This is a private community. You need an invitation to join and view content.</p>
          {!isAuthenticated && (
            <button 
              onClick={() => navigate('/login', { state: { from: { pathname: `/communities/${id}` } } })} 
              className="btn btn-primary"
            >
              Login
            </button>
          )}
        </div>
      )}

      {/* Show content */}
      {canViewContent && (
        <>
          <div className="community-tabs">
            <button
              className={`tab ${activeTab === 'discussions' ? 'active' : ''}`}
              onClick={() => setActiveTab('discussions')}
            >
              Discussions ({discussions.length})
            </button>
            <button
              className={`tab ${activeTab === 'resources' ? 'active' : ''}`}
              onClick={() => setActiveTab('resources')}
            >
              Resources ({resources.length})
            </button>
            <button
              className={`tab ${activeTab === 'members' ? 'active' : ''}`}
              onClick={() => setActiveTab('members')}
            >
              Members ({community.members.length})
            </button>
          </div>

          {activeTab === 'discussions' && (
            <div className="tab-content">
              <div className="tab-content-header">
                <h2>Discussions</h2>
                <button
                  onClick={handleNewDiscussionClick}
                  className="btn btn-primary"
                >
                  {showDiscussionForm ? 'Cancel' : isMember ? 'New Discussion' : 'Login to Post'}
                </button>
              </div>

              {showDiscussionForm && isMember && (
                <div className="card form-card">
                  <h3>Create Discussion</h3>
                  <form onSubmit={handleCreateDiscussion}>
                    <div className="form-group">
                      <label>Title *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={discussionTitle}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => setDiscussionTitle(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Content *</label>
                      <textarea
                        className="form-control"
                        rows={5}
                        value={discussionContent}
                        onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setDiscussionContent(e.target.value)}
                        required
                      />
                    </div>
                    <button type="submit" className="btn btn-primary">
                      Post Discussion
                    </button>
                  </form>
                </div>
              )}

              <div className="items-list">
                {discussions.length > 0 ? (
                  discussions.map(discussion => (
                    <div key={discussion._id} className="item-card">
                      <h3
                        onClick={() => navigate(`/discussions/${discussion._id}`)}
                        style={{ cursor: 'pointer', color: '#007bff' }}
                      >
                        {discussion.title}
                      </h3>
                      <p className="item-meta">
                        By {discussion.author?.username} • {discussion.comments.length} comments
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="no-results">No discussions yet. {isMember ? 'Start one!' : 'Join to start discussions!'}</p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'resources' && (
            <div className="tab-content">
              <div className="tab-content-header">
                <h2>Resources</h2>
                <button
                  onClick={handleShareResourceClick}
                  className="btn btn-primary"
                >
                  {showResourceForm ? 'Cancel' : isMember ? 'Share Resource' : 'Login to Share'}
                </button>
              </div>

              {showResourceForm && isMember && (
                <div className="card form-card">
                  <h3>Share Resource</h3>
                  <form onSubmit={handleShareResource}>
                    <div className="form-group">
                      <label>Title *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={resourceTitle}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => setResourceTitle(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Type *</label>
                      <select
                        className="form-control"
                        value={resourceType}
                        onChange={(e: ChangeEvent<HTMLSelectElement>) => setResourceType(e.target.value as 'article' | 'video' | 'link' | 'other')}
                      >
                        <option value="article">Article</option>
                        <option value="video">Video</option>
                        <option value="link">Link</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Link *</label>
                      <input
                        type="url"
                        className="form-control"
                        value={resourceLink}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => setResourceLink(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Description</label>
                      <textarea
                        className="form-control"
                        rows={3}
                        value={resourceDescription}
                        onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setResourceDescription(e.target.value)}
                      />
                    </div>
                    <button type="submit" className="btn btn-primary">
                      Share Resource
                    </button>
                  </form>
                </div>
              )}

              <div className="items-list">
                {resources.length > 0 ? (
                  resources.map(resource => (
                    <div key={resource._id} className="item-card">
                      <h3>{resource.title}</h3>
                      <p className="resource-type">Type: {resource.type}</p>
                      {resource.description && <p>{resource.description}</p>}
                      
                      <a  href={resource.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary btn-small"
                      >
                        View Resource
                      </a>
                      <p className="item-meta">
                        Shared by {resource.author?.username}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="no-results">No resources yet. {isMember ? 'Share one!' : 'Join to share resources!'}</p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'members' && (
            <div className="tab-content">
              <h2>Members</h2>
              <div className="members-list">
                {community.members.map((member: any) => (
                  <div key={member._id} className="member-card">
                    {member.profilePicture && (
                      <img src={member.profilePicture} alt={member.username} />
                    )}
                    <div className="member-info">
                      <h4>{member.username}</h4>
                      <p>{member.email}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default CommunityDetail;