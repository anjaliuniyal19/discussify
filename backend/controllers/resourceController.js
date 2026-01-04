const Resource = require('../models/Resource');
const Community = require('../models/Community');
const notificationService = require('../utils/notificationService');

/**
 * @route   POST /api/v1/resources
 * @desc    Share a new resource
 * @access  Private
 */
exports.shareResource = async (req, res, next) => {
  try {
    const { title, type, link, description, communityId } = req.body;

    // Check if community exists and user is a member
    const community = await Community.findById(communityId);

    if (!community) {
      return res.status(404).json({
        error: 'Community not found'
      });
    }

    if (!community.members.includes(req.user._id)) {
      return res.status(403).json({
        error: 'Must be a community member to share resources'
      });
    }

    // Validate resource size (mock validation)
    // In production, implement actual size checks for different resource types

    // Create resource
    const resource = await Resource.create({
      title,
      type,
      link,
      description,
      author: req.user._id,
      community: communityId
    });

    // Notify community members
    await notificationService.notifyMembers(
      communityId,
      req.user._id,
      'new_resource',
      `New resource shared: ${title}`,
      {
        itemType: 'Resource',
        itemId: resource._id
      }
    );

    res.status(201).json({
      message: 'Resource shared successfully',
      resource
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/v1/resources
 * @desc    Get resources (filter by community)
 * @access  Private
 */
exports.getResources = async (req, res, next) => {
  try {
    const { communityId } = req.query;

    let query = {};
    if (communityId) {
      query.community = communityId;
    }

    const resources = await Resource.find(query)
      .populate('author', 'username profilePicture')
      .populate('community', 'name')
      .sort('-createdAt');

    res.status(200).json({
      resources
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/v1/resources/:resourceId
 * @desc    Get single resource
 * @access  Private
 */
exports.getResource = async (req, res, next) => {
  try {
    const resource = await Resource.findById(req.params.resourceId)
      .populate('author', 'username profilePicture')
      .populate('community', 'name');

    if (!resource) {
      return res.status(404).json({
        error: 'Resource not found'
      });
    }

    res.status(200).json({
      resource
    });
  } catch (error) {
    next(error);
  }
};