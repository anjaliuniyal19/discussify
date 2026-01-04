import React, { useState } from 'react';
import { ArrowUp, ArrowDown, MessageCircle, Share2, Bookmark, MoreHorizontal, Play, Users, Plus, Check, Image, Video, FileText } from 'lucide-react';

// Mock data for discussions
const mockDiscussions = [
  {
    id: '1',
    type: 'image',
    title: 'Beautiful sunset at the Grand Canyon [OC]',
    content: 'Captured this amazing moment during my road trip',
    mediaUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&h=400&fit=crop',
    author: 'nature_lover',
    community: { name: 'EarthPorn', id: 'c1', members: 15400000, isJoined: false },
    upvotes: 12500,
    comments: 342,
    timeAgo: '5h',
    userVote: 0
  },
  {
    id: '2',
    type: 'video',
    title: 'How to make perfect scrambled eggs - Professional chef technique',
    content: 'After years of practice, this is the method I use in my restaurant',
    mediaUrl: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=600&h=400&fit=crop',
    videoThumbnail: true,
    author: 'chef_mike',
    community: { name: 'Cooking', id: 'c2', members: 5200000, isJoined: true },
    upvotes: 8900,
    comments: 567,
    timeAgo: '8h',
    userVote: 1
  },
  {
    id: '3',
    type: 'text',
    title: 'Just passed my PhD defense after 6 years of hard work!',
    content: 'I can\'t believe it\'s finally over. Thank you to everyone who supported me through this journey. For those currently in grad school - you got this! The sleepless nights and endless revisions are worth it. AMA about the PhD experience!',
    author: 'dr_newbie',
    community: { name: 'GradSchool', id: 'c3', members: 234000, isJoined: false },
    upvotes: 15600,
    comments: 892,
    timeAgo: '3h',
    userVote: 0
  },
  {
    id: '4',
    type: 'image',
    title: 'My first woodworking project - a coffee table made from reclaimed wood',
    content: 'Been wanting to try woodworking for years. Finally built this!',
    mediaUrl: 'https://images.unsplash.com/photo-1550581190-9c1c48d21d6c?w=600&h=400&fit=crop',
    author: 'woodwork_newbie',
    community: { name: 'Woodworking', id: 'c4', members: 3100000, isJoined: false },
    upvotes: 4200,
    comments: 178,
    timeAgo: '12h',
    userVote: 0
  },
  {
    id: '5',
    type: 'text',
    title: 'LPT: Keep a spare phone charger in your car',
    content: 'This simple tip has saved me countless times. You never know when you\'ll need it, especially during emergencies or long road trips.',
    author: 'helpful_human',
    community: { name: 'LifeProTips', id: 'c5', members: 21500000, isJoined: true },
    upvotes: 23400,
    comments: 1240,
    timeAgo: '1d',
    userVote: 0
  }
];

const DiscussionCard = ({ discussion, onVote, onJoinCommunity }) => {
  const [localVote, setLocalVote] = useState(discussion.userVote);
  const [localUpvotes, setLocalUpvotes] = useState(discussion.upvotes);
  const [isJoined, setIsJoined] = useState(discussion.community.isJoined);

  const handleVote = (voteType) => {
    let newVote = 0;
    let voteDiff = 0;

    if (voteType === 'up') {
      if (localVote === 1) {
        newVote = 0;
        voteDiff = -1;
      } else if (localVote === -1) {
        newVote = 1;
        voteDiff = 2;
      } else {
        newVote = 1;
        voteDiff = 1;
      }
    } else {
      if (localVote === -1) {
        newVote = 0;
        voteDiff = 1;
      } else if (localVote === 1) {
        newVote = -1;
        voteDiff = -2;
      } else {
        newVote = -1;
        voteDiff = -1;
      }
    }

    setLocalVote(newVote);
    setLocalUpvotes(localUpvotes + voteDiff);
    onVote(discussion.id, newVote);
  };

  const handleJoinCommunity = () => {
    setIsJoined(!isJoined);
    onJoinCommunity(discussion.community.id, !isJoined);
  };

  const formatNumber = (num) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
    return num.toString();
  };

  const getMediaIcon = () => {
    switch (discussion.type) {
      case 'image': return <Image size={14} className="text-blue-500" />;
      case 'video': return <Video size={14} className="text-red-500" />;
      default: return <FileText size={14} className="text-gray-500" />;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow hover:shadow-md transition-shadow mb-4 overflow-hidden">
      <div className="flex">
        {/* Vote Section */}
        <div className="bg-gray-50 flex flex-col items-center py-2 px-3 gap-1">
          <button
            onClick={() => handleVote('up')}
            className={`p-1 rounded hover:bg-gray-200 ${localVote === 1 ? 'text-orange-500' : 'text-gray-600'}`}
          >
            <ArrowUp size={20} />
          </button>
          <span className={`text-sm font-bold ${localVote === 1 ? 'text-orange-500' : localVote === -1 ? 'text-blue-500' : 'text-gray-700'}`}>
            {formatNumber(localUpvotes)}
          </span>
          <button
            onClick={() => handleVote('down')}
            className={`p-1 rounded hover:bg-gray-200 ${localVote === -1 ? 'text-blue-500' : 'text-gray-600'}`}
          >
            <ArrowDown size={20} />
          </button>
        </div>

        {/* Content Section */}
        <div className="flex-1 p-4">
          {/* Header */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <div className="flex items-center gap-1">
                {getMediaIcon()}
                <span className="font-bold hover:underline cursor-pointer">r/{discussion.community.name}</span>
              </div>
              <span>•</span>
              <span>Posted by u/{discussion.author}</span>
              <span>•</span>
              <span>{discussion.timeAgo}</span>
            </div>
            <button
              onClick={handleJoinCommunity}
              className={`px-4 py-1 rounded-full text-sm font-bold transition-colors ${
                isJoined 
                  ? 'bg-gray-200 text-gray-700 hover:bg-gray-300' 
                  : 'bg-blue-500 text-white hover:bg-blue-600'
              }`}
            >
              {isJoined ? (
                <span className="flex items-center gap-1">
                  <Check size={14} />
                  Joined
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <Plus size={14} />
                  Join
                </span>
              )}
            </button>
          </div>

          {/* Title */}
          <h2 className="text-xl font-semibold mb-2 hover:underline cursor-pointer">
            {discussion.title}
          </h2>

          {/* Text Content */}
          {discussion.content && (
            <p className="text-gray-700 mb-3">{discussion.content}</p>
          )}

          {/* Media Content */}
          {discussion.type === 'image' && discussion.mediaUrl && (
            <div className="mb-3 rounded-lg overflow-hidden">
              <img 
                src={discussion.mediaUrl} 
                alt={discussion.title}
                className="w-full max-h-96 object-cover cursor-pointer hover:opacity-95"
              />
            </div>
          )}

          {discussion.type === 'video' && discussion.mediaUrl && (
            <div className="relative mb-3 rounded-lg overflow-hidden group cursor-pointer">
              <img 
                src={discussion.mediaUrl} 
                alt={discussion.title}
                className="w-full max-h-96 object-cover"
              />
              <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center group-hover:bg-opacity-40 transition-all">
                <div className="bg-white rounded-full p-4 group-hover:scale-110 transition-transform">
                  <Play size={32} className="text-blue-500" fill="currentColor" />
                </div>
              </div>
              <div className="absolute bottom-2 right-2 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded">
                5:23
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-4 text-gray-600">
            <button className="flex items-center gap-2 px-3 py-1 rounded hover:bg-gray-100">
              <MessageCircle size={18} />
              <span className="text-sm font-bold">{formatNumber(discussion.comments)} Comments</span>
            </button>
            <button className="flex items-center gap-2 px-3 py-1 rounded hover:bg-gray-100">
              <Share2 size={18} />
              <span className="text-sm font-bold">Share</span>
            </button>
            <button className="flex items-center gap-2 px-3 py-1 rounded hover:bg-gray-100">
              <Bookmark size={18} />
              <span className="text-sm font-bold">Save</span>
            </button>
            <button className="flex items-center gap-2 px-3 py-1 rounded hover:bg-gray-100 ml-auto">
              <MoreHorizontal size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const HomeFeed = () => {
  const [discussions, setDiscussions] = useState(mockDiscussions);
  const [filter, setFilter] = useState('best');

  const handleVote = (discussionId, voteType) => {
    console.log(`Voted ${voteType} on discussion ${discussionId}`);
  };

  const handleJoinCommunity = (communityId, isJoining) => {
    console.log(`${isJoining ? 'Joined' : 'Left'} community ${communityId}`);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-orange-500">reddit</h1>
            <div className="flex gap-2">
              <button className="px-4 py-2 bg-blue-500 text-white rounded-full font-bold hover:bg-blue-600">
                Create Post
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Feed */}
          <div className="lg:col-span-2">
            {/* Filter Bar */}
            <div className="bg-white rounded-lg shadow mb-4 p-2 flex gap-2">
              {['Best', 'Hot', 'New', 'Top', 'Rising'].map((filterType) => (
                <button
                  key={filterType}
                  onClick={() => setFilter(filterType.toLowerCase())}
                  className={`px-4 py-2 rounded-full font-medium transition-colors ${
                    filter === filterType.toLowerCase()
                      ? 'bg-gray-200 text-blue-500'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {filterType}
                </button>
              ))}
            </div>

            {/* Discussions */}
            {discussions.map((discussion) => (
              <DiscussionCard
                key={discussion.id}
                discussion={discussion}
                onVote={handleVote}
                onJoinCommunity={handleJoinCommunity}
              />
            ))}
          </div>

          {/* Sidebar */}
          <div className="hidden lg:block">
            {/* Popular Communities */}
            <div className="bg-white rounded-lg shadow p-4 mb-4">
              <h3 className="font-bold mb-3">Popular Communities</h3>
              <div className="space-y-3">
                {[
                  { name: 'EarthPorn', members: '15.4M', icon: '🌍' },
                  { name: 'Cooking', members: '5.2M', icon: '🍳' },
                  { name: 'Woodworking', members: '3.1M', icon: '🪵' },
                  { name: 'GradSchool', members: '234K', icon: '🎓' },
                  { name: 'LifeProTips', members: '21.5M', icon: '💡' }
                ].map((community) => (
                  <div key={community.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{community.icon}</span>
                      <div>
                        <div className="font-medium text-sm">r/{community.name}</div>
                        <div className="text-xs text-gray-500">{community.members} members</div>
                      </div>
                    </div>
                    <button className="px-3 py-1 bg-blue-500 text-white text-sm rounded-full hover:bg-blue-600">
                      Join
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Info Card */}
            <div className="bg-white rounded-lg shadow p-4">
              <h3 className="font-bold mb-2">Home</h3>
              <p className="text-sm text-gray-600 mb-4">
                Your personal Reddit frontpage. Come here to check in with your favorite communities.
              </p>
              <button className="w-full bg-blue-500 text-white py-2 rounded-full font-bold hover:bg-blue-600 mb-2">
                Create Post
              </button>
              <button className="w-full border border-blue-500 text-blue-500 py-2 rounded-full font-bold hover:bg-blue-50">
                Create Community
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomeFeed;