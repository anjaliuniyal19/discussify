import React, { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Discussion } from '../types';
import './DiscussionDetail.css';

const DiscussionDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [discussion, setDiscussion] = useState<Discussion | null>(null);
  const [comment, setComment] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetchDiscussion();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchDiscussion = async (): Promise<void> => {
    try {
      const response = await api.get(`/discussions/${id}`);
      setDiscussion(response.data.discussion);
      setLoading(false);
    } catch (err: any) {
      alert('Failed to fetch discussion');
      navigate('/discussions');
    }
  };

  const handleAddComment = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    
    try {
      await api.post(`/discussions/${id}/participate`, { content: comment });
      setComment('');
      fetchDiscussion();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to add comment');
    }
  };

  if (loading) {
    return <div className="loading">Loading discussion...</div>;
  }

  if (!discussion) {
    return <div className="container">Discussion not found</div>;
  }

  return (
    <div className="container">
      <button onClick={() => navigate(-1)} className="btn btn-secondary back-btn">
        ← Back
      </button>

      <div className="discussion-detail">
        <div className="card">
          <h1>{discussion.title}</h1>
          <p className="discussion-author">
            By {discussion.author?.username} in {discussion.community?.name}
          </p>
          <div className="discussion-content">{discussion.content}</div>
        </div>

        <div className="comments-section">
          <h2>Comments ({discussion.comments.length})</h2>

          <form onSubmit={handleAddComment} className="comment-form">
            <textarea
              className="form-control"
              rows={3}
              placeholder="Add a comment..."
              value={comment}
              onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setComment(e.target.value)}
              required
            />
            <button type="submit" className="btn btn-primary">
              Post Comment
            </button>
          </form>

          <div className="comments-list">
            {discussion.comments.length > 0 ? (
              discussion.comments.map((comment, index) => (
                <div key={index} className="comment">
                  <div className="comment-header">
                    <strong>{comment.user?.username}</strong>
                    <span className="comment-date">
                      {new Date(comment.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="comment-content">{comment.content}</p>
                </div>
              ))
            ) : (
              <p className="no-results">No comments yet. Be the first to comment!</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DiscussionDetail;