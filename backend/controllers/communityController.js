const Community = require('../models/Community');
const User = require('../models/User');
const Discussion = require('../models/Discussion');

/**
 * @route   POST /api/v1/communities
 * @desc    Create a new community
 * @access  Private
 */
exports.createCommunity = async (req, res, next) => {
  try {
    const { name, description, isPrivate } = req.body;

    // Check if community name already exists
    const existingCommunity = await Community.findOne({ name });
    if (existingCommunity) {
      return res.status(400).json({
        error: 'Community with this name already exists'
      });
    }

    // Create community
    const community = await Community.create({
      name,
      description,
      creator: req.user._id,
      members: [req.user._id],
      isPrivate: isPrivate || false
    });

    // Add community to user's communities
    await User.findByIdAndUpdate(req.user._id, {
      $push: { communities: community._id }
    });

    res.status(201).json({
      message: 'Community created successfully',
      community
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/v1/communities
 * @desc    Get all public communities or user's communities
 * @access  Private
 */
exports.getCommunities = async (req, res, next) => {
  try {
    const { search, myCommunities } = req.query;

    let query = {};

    if (myCommunities === 'true') {
      // Get user's communities
      query.members = req.user._id;
    } else {
      // Get public communities
      query.isPrivate = false;
    }

    // Add search filter if provided
    if (search) {
      query.$text = { $search: search };
    }

    const communities = await Community.find(query)
      .populate('creator', 'username email')
      .sort('-createdAt');

    res.status(200).json({
      communities
    });
  } catch (error) {
    next(error);
  }
};


/**
 * @route   GET /api/v1/communities/:communityId
 * @desc    Get single community details
 * @access  Public (but limited info for non-members)
 */
exports.getCommunity = async (req, res, next) => {
  try {
    const community = await Community.findById(req.params.communityId)
      .populate('creator', 'username email')
      .populate('members', 'username email profilePicture');

    if (!community) {
      return res.status(404).json({
        error: 'Community not found'
      });
    }

    // If user is not authenticated, still allow viewing public communities
    // But don't show private community content
    if (community.isPrivate) {
      // Check if user is authenticated and is a member
      const userId = req.user?._id;
      const isMember = userId && community.members.some(m => m._id.equals(userId));
      
      if (!isMember) {
        return res.status(403).json({
          error: 'This is a private community. Please join to view content.'
        });
      }
    }

    res.status(200).json({
      community
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/v1/communities/:communityId/join
 * @desc    Join a community
 * @access  Private
 */
exports.joinCommunity = async (req, res, next) => {
  try {
    const community = await Community.findById(req.params.communityId);

    if (!community) {
      return res.status(404).json({
        error: 'Community not found'
      });
    }

    // Check if already a member
    if (community.members.includes(req.user._id)) {
      return res.status(400).json({
        error: 'Already a member of this community'
      });
    }

    // Check if private community
    if (community.isPrivate) {
      // Check if user has an invitation
      const hasInvitation = community.invitations.some(
        inv => inv.user.equals(req.user._id)
      );

      if (!hasInvitation) {
        return res.status(403).json({
          error: 'Cannot join private community without invitation'
        });
      }

      // Remove invitation after joining
      community.invitations = community.invitations.filter(
        inv => !inv.user.equals(req.user._id)
      );
    }

    // Add user to community members
    community.members.push(req.user._id);
    await community.save();

    // Add community to user's communities
    await User.findByIdAndUpdate(req.user._id, {
      $push: { communities: community._id }
    });

    res.status(200).json({
      message: 'Joined community successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/v1/communities/:communityId/invite
 * @desc    Invite user to community
 * @access  Private
 */
exports.inviteUser = async (req, res, next) => {
  try {
    const { userId } = req.body;
    const community = await Community.findById(req.params.communityId);

    if (!community) {
      return res.status(404).json({
        error: 'Community not found'
      });
    }

    // Check if requester is the creator or member
    if (!community.members.includes(req.user._id)) {
      return res.status(403).json({
        error: 'Not authorized to invite users'
      });
    }

    // Check if user already a member
    if (community.members.includes(userId)) {
      return res.status(400).json({
        error: 'User is already a member'
      });
    }

    // Check if already invited
    const alreadyInvited = community.invitations.some(
      inv => inv.user.equals(userId)
    );

    if (alreadyInvited) {
      return res.status(400).json({
        error: 'User already invited'
      });
    }

    // Add invitation
    community.invitations.push({ user: userId });
    await community.save();

    res.status(200).json({
      message: 'User invited successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/v1/communities/:communityId
 * @desc    Update community information
 * @access  Private (Creator or Admin)
 */
exports.updateCommunity = async (req, res, next) => {
  try {
    const { name, description, isPrivate } = req.body;
    const community = await Community.findById(req.params.communityId);

    if (!community) {
      return res.status(404).json({
        error: 'Community not found'
      });
    }

    // Check if user is creator or admin
    if (!community.creator.equals(req.user._id) && !req.user.isAdmin) {
      return res.status(403).json({
        error: 'Not authorized to update this community'
      });
    }

    // Update fields
    if (name) community.name = name;
    if (description) community.description = description;
    if (isPrivate !== undefined) community.isPrivate = isPrivate;

    await community.save();

    res.status(200).json({
      message: 'Community updated successfully',
      community
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/v1/communities/:communityId
 * @desc    Delete a community (Admin only)
 * @access  Private (Admin)
 */
exports.deleteCommunity = async (req, res, next) => {
  try {
    const community = await Community.findById(req.params.communityId);

    if (!community) {
      return res.status(404).json({
        error: 'Community not found'
      });
    }

    // Check for active discussions
    const discussionCount = await Discussion.countDocuments({
      community: community._id
    });

    if (discussionCount > 0) {
      return res.status(400).json({
        error: 'Cannot delete community with active discussions'
      });
    }

    await community.deleteOne();

    // Remove from all users
    await User.updateMany(
      { communities: community._id },
      { $pull: { communities: community._id } }
    );

    res.status(200).json({
      message: 'Community deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};