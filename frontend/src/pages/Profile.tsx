import React, { useState, useEffect } from 'react';
import { Camera, X, Upload, Check, AlertCircle, User, MessageSquare, Video, FileText, Users, Eye, Image } from 'lucide-react';

// Mock API functions (replace with your actual API calls)
const mockApi = {
  uploadImage: async (file) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const url = URL.createObjectURL(file);
        resolve({ data: { url } });
      }, 1000);
    });
  },
  updateProfile: async (data) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Simulate username uniqueness check
        if (data.username === 'taken') {
          reject({ response: { data: { error: 'Username already taken' } } });
        } else {
          resolve({ data: { user: data } });
        }
      }, 800);
    });
  },
  deleteProfilePicture: async () => {
    return new Promise((resolve) => {
      setTimeout(() => resolve({ data: { success: true } }), 500);
    });
  },
  checkUsername: async (username) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const isTaken = username === 'taken';
        resolve({ data: { available: !isTaken } });
      }, 500);
    });
  },
  getUserProfile: async (userId) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          data: {
            user: {
              _id: userId,
              username: 'john_doe',
              bio: 'Nature lover and tech enthusiast',
              profilePicture: null,
              joinedDate: '2024-01-15',
              karma: 1250
            },
            stats: {
              discussions: 45,
              resources: 23,
              comments: 189,
              communities: 8
            },
            recentActivity: {
              discussions: [
                { _id: '1', title: 'Best hiking trails in Colorado', community: { name: 'Outdoor Adventures' }, upvotes: 45, mediaType: 'image' },
                { _id: '2', title: 'React hooks explained', community: { name: 'Web Development' }, upvotes: 78, mediaType: 'text' }
              ],
              resources: [
                { _id: '3', title: 'Photography guide', community: { name: 'Photography' }, mediaType: 'video' }
              ]
            }
          }
        });
      }, 800);
    });
  }
};

// Profile Edit Component
const ProfileEdit = () => {
  const [user, setUser] = useState({
    username: 'current_user',
    bio: 'Hello, I love technology!',
    profilePicture: null
  });
  const [username, setUsername] = useState(user.username);
  const [bio, setBio] = useState(user.bio);
  const [profilePicture, setProfilePicture] = useState(user.profilePicture);
  const [previewUrl, setPreviewUrl] = useState(user.profilePicture);
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [usernameChecking, setUsernameChecking] = useState(false);
  const [usernameAvailable, setUsernameAvailable] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => {
    if (username !== user.username && username.length >= 3) {
      const timer = setTimeout(async () => {
        setUsernameChecking(true);
        try {
          const response = await mockApi.checkUsername(username);
          setUsernameAvailable(response.data.available);
        } catch (err) {
          console.error(err);
        }
        setUsernameChecking(false);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [username]);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('File size must be less than 5MB');
        return;
      }
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setError('');
    }
  };

  const handleUploadPicture = async () => {
    if (!selectedFile) return;
    
    setIsUploading(true);
    setMessage('');
    setError('');

    try {
      const response = await mockApi.uploadImage(selectedFile);
      setProfilePicture(response.data.url);
      setMessage('Profile picture uploaded successfully!');
      setSelectedFile(null);
    } catch (err) {
      setError('Failed to upload picture');
    }
    setIsUploading(false);
  };

  const handleDeletePicture = async () => {
    setIsUploading(true);
    try {
      await mockApi.deleteProfilePicture();
      setProfilePicture(null);
      setPreviewUrl(null);
      setSelectedFile(null);
      setMessage('Profile picture removed');
    } catch (err) {
      setError('Failed to delete picture');
    }
    setIsUploading(false);
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (username !== user.username && !usernameAvailable) {
      setError('Please choose an available username');
      return;
    }

    setIsUploading(true);
    setMessage('');
    setError('');

    try {
      await mockApi.updateProfile({ username, bio, profilePicture });
      setUser({ username, bio, profilePicture });
      setMessage('Profile updated successfully!');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update profile');
    }
    setIsUploading(false);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Edit Profile</h1>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Profile Picture Section */}
        <div className="md:col-span-1">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Profile Picture</h2>
            
            <div className="flex flex-col items-center">
              <div className="relative w-40 h-40 mb-4">
                {previewUrl ? (
                  <>
                    <img 
                      src={previewUrl} 
                      alt="Profile" 
                      className="w-full h-full rounded-full object-cover border-4 border-gray-200"
                    />
                    <button
                      onClick={handleDeletePicture}
                      className="absolute top-0 right-0 bg-red-500 text-white p-2 rounded-full hover:bg-red-600"
                      disabled={isUploading}
                    >
                      <X size={16} />
                    </button>
                  </>
                ) : (
                  <div className="w-full h-full rounded-full bg-gray-200 flex items-center justify-center">
                    <User size={48} className="text-gray-400" />
                  </div>
                )}
              </div>

              <input
                type="file"
                id="profilePicture"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
              
              <label
                htmlFor="profilePicture"
                className="cursor-pointer bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 flex items-center gap-2 mb-2"
              >
                <Camera size={20} />
                Choose Photo
              </label>

              {selectedFile && (
                <button
                  onClick={handleUploadPicture}
                  disabled={isUploading}
                  className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 flex items-center gap-2"
                >
                  <Upload size={20} />
                  {isUploading ? 'Uploading...' : 'Upload'}
                </button>
              )}

              <p className="text-sm text-gray-500 mt-2 text-center">
                Max size: 5MB
              </p>
            </div>
          </div>
        </div>

        {/* Profile Info Section */}
        <div className="md:col-span-2">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Profile Information</h2>
            
            <div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Username</label>
                <div className="relative">
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s/g, '_'))}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                    minLength={3}
                  />
                  {username !== user.username && username.length >= 3 && (
                    <div className="absolute right-3 top-3">
                      {usernameChecking ? (
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500"></div>
                      ) : usernameAvailable ? (
                        <Check className="text-green-500" size={20} />
                      ) : (
                        <X className="text-red-500" size={20} />
                      )}
                    </div>
                  )}
                </div>
                {username !== user.username && username.length >= 3 && !usernameChecking && (
                  <p className={`text-sm mt-1 ${usernameAvailable ? 'text-green-600' : 'text-red-600'}`}>
                    {usernameAvailable ? 'Username available' : 'Username already taken'}
                  </p>
                )}
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Bio</label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows={4}
                  maxLength={500}
                />
                <p className="text-sm text-gray-500 mt-1">{bio.length}/500</p>
              </div>

              {message && (
                <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
                  {message}
                </div>
              )}
              
              {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 flex items-center gap-2">
                  <AlertCircle size={20} />
                  {error}
                </div>
              )}

              <button
                onClick={handleUpdateProfile}
                disabled={isUploading || (username !== user.username && !usernameAvailable)}
                className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isUploading ? 'Updating...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// View Profile Component
const ViewProfile = ({ userId }) => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('discussions');

  useEffect(() => {
    fetchProfile();
  }, [userId]);

  const fetchProfile = async () => {
    try {
      const response = await mockApi.getUserProfile(userId);
      setProfile(response.data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  if (loading) {
    return <div className="text-center py-12">Loading profile...</div>;
  }

  if (!profile) {
    return <div className="text-center py-12">Profile not found</div>;
  }

  const getMediaIcon = (type) => {
    switch (type) {
      case 'image': return <Image size={16} />;
      case 'video': return <Video size={16} />;
      default: return <FileText size={16} />;
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6">
      {/* Profile Header */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex items-start gap-6">
          <div className="w-32 h-32 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0 overflow-hidden">
            {profile.user.profilePicture ? (
              <img src={profile.user.profilePicture} alt={profile.user.username} className="w-full h-full object-cover" />
            ) : (
              <User size={48} className="text-gray-400" />
            )}
          </div>
          
          <div className="flex-1">
            <h1 className="text-3xl font-bold mb-2">u/{profile.user.username}</h1>
            <p className="text-gray-600 mb-4">{profile.user.bio}</p>
            
            <div className="flex gap-6 text-sm text-gray-600 mb-4">
              <span>🏆 {profile.user.karma} karma</span>
              <span>📅 Joined {new Date(profile.user.joinedDate).toLocaleDateString()}</span>
            </div>

            <div className="grid grid-cols-4 gap-4">
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{profile.stats.discussions}</div>
                <div className="text-xs text-gray-600">Discussions</div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{profile.stats.resources}</div>
                <div className="text-xs text-gray-600">Resources</div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">{profile.stats.comments}</div>
                <div className="text-xs text-gray-600">Comments</div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">{profile.stats.communities}</div>
                <div className="text-xs text-gray-600">Communities</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Activity Tabs */}
      <div className="bg-white rounded-lg shadow">
        <div className="border-b">
          <div className="flex">
            <button
              onClick={() => setActiveTab('discussions')}
              className={`px-6 py-3 font-medium ${activeTab === 'discussions' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-600'}`}
            >
              Discussions
            </button>
            <button
              onClick={() => setActiveTab('resources')}
              className={`px-6 py-3 font-medium ${activeTab === 'resources' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-600'}`}
            >
              Resources
            </button>
          </div>
        </div>

        <div className="p-6">
          {activeTab === 'discussions' && (
            <div className="space-y-4">
              {profile.recentActivity.discussions.map((item) => (
                <div key={item._id} className="border-l-4 border-blue-500 pl-4 py-2 hover:bg-gray-50">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        {getMediaIcon(item.mediaType)}
                        <h3 className="font-semibold">{item.title}</h3>
                      </div>
                      <p className="text-sm text-gray-600">
                        Posted in r/{item.community.name} • {item.upvotes} upvotes
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'resources' && (
            <div className="space-y-4">
              {profile.recentActivity.resources.map((item) => (
                <div key={item._id} className="border-l-4 border-green-500 pl-4 py-2 hover:bg-gray-50">
                  <div className="flex items-center gap-2 mb-1">
                    {getMediaIcon(item.mediaType)}
                    <h3 className="font-semibold">{item.title}</h3>
                  </div>
                  <p className="text-sm text-gray-600">Shared in r/{item.community.name}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Main App Component with Demo Tabs
const App = () => {
  const [currentView, setCurrentView] = useState('edit');

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navigation */}
      <div className="bg-white shadow mb-6">
        <div className="max-w-6xl mx-auto px-6 py-4 flex gap-4">
          <button
            onClick={() => setCurrentView('edit')}
            className={`px-4 py-2 rounded-lg flex items-center gap-2 ${currentView === 'edit' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
          >
            <User size={20} />
            Edit Profile
          </button>
          <button
            onClick={() => setCurrentView('view')}
            className={`px-4 py-2 rounded-lg flex items-center gap-2 ${currentView === 'view' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
          >
            <Eye size={20} />
            View Profile
          </button>
        </div>
      </div>

      {/* Content */}
      {currentView === 'edit' ? <ProfileEdit /> : <ViewProfile userId="123" />}
    </div>
  );
};

export default App;