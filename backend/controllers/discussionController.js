const Discussion = require('../models/Discussion');
const Community = require('../models/Community');
const notificationService = require('../utils/notificationService');

/**
 * @route   POST /api/v1/discussions
 * @desc    Create a new discussion
 * @access  Private
 */
exports.createDiscussion = async (req, res, next) => {
  try {
    const { title, content, communityId } = req.body;

    // Check if community exists and user is a member
    const community = await Community.findById(communityId);

    if (!community) {
      return res.status(404).json({
        error: 'Community not found'
      });
    }

    if (!community.members.includes(req.user._id)) {
      return res.status(403).json({
        error: 'Must be a community member to create discussions'
      });
    }

    // Create discussion
    const discussion = await Discussion.create({
      title,
      content,
      author: req.user._id,
      community: communityId
    });

    // Notify community members
    await notificationService.notifyMembers(
      communityId,
      req.user._id,
      'new_discussion',
      `New discussion: ${title}`,
      {
        itemType: 'Discussion',
        itemId: discussion._id
      }
    );

    res.status(201).json({
      message: 'Discussion created successfully',
      discussion
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/v1/discussions
 * @desc    Get discussions (filter by community)
 * @access  Private
 */
exports.getDiscussions = async (req, res, next) => {
  try {
    const { communityId } = req.query;

    let query = {};
    if (communityId) {
      query.community = communityId;
    }

    const discussions = await Discussion.find(query)
      .populate('author', 'username profilePicture')
      .populate('community', 'name')
      .sort('-createdAt');

    res.status(200).json({
      discussions
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/v1/discussions/:discussionId
 * @desc    Get single discussion with comments
 * @access  Private
 */
exports.getDiscussion = async (req, res, next) => {
  try {
    const discussion = await Discussion.findById(req.params.discussionId)
      .populate('author', 'username profilePicture')
      .populate('community', 'name')
      .populate('comments.user', 'username profilePicture');

    if (!discussion) {
      return res.status(404).json({
        error: 'Discussion not found'
      });
    }

    res.status(200).json({
      discussion
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/v1/discussions/:discussionId/participate
 * @desc    Add a comment to a discussion
 * @access  Private
 */
exports.participateInDiscussion = async (req, res, next) => {
  try {
    const { content } = req.body;

    const discussion = await Discussion.findById(req.params.discussionId);

    if (!discussion) {
      return res.status(404).json({
        error: 'Discussion not found'
      });
    }

    // Check if user is a member of the community
    const community = await Community.findById(discussion.community);

    if (!community.members.includes(req.user._id)) {
      return res.status(403).json({
        error: 'Must be a community member to participate in discussions'
      });
    }

    // Add comment
    discussion.comments.push({
      user: req.user._id,
      content
    });

    await discussion.save();

    res.status(200).json({
      message: 'Comment added successfully'
    });
  } catch (error) {
    next(error);
  }
};