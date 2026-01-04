const User = require('../models/User');
const Discussion = require('../models/Discussion');
const Resource = require('../models/Resource');

/**
 * @route   PUT /api/v1/profile
 * @desc    Update user profile
 * @access  Private
 */
exports.updateProfile = async (req, res, next) => {
  try {
    const { username, bio } = req.body;

    // Users cannot edit their email address
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { username, bio },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        email: user.email,
        username: user.username,
        bio: user.bio,
        profilePicture: user.profilePicture
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/v1/profile/picture
 * @desc    Upload profile picture
 * @access  Private
 */
exports.uploadProfilePicture = async (req, res, next) => {
  try {
    // In a real application, use multer to handle file uploads
    // For this implementation, we'll accept a URL or base64 string
    const { imageUrl } = req.body;

    if (!imageUrl) {
      return res.status(400).json({
        error: 'Image URL is required'
      });
    }

    // Validate image size (mock validation)
    // In production, check actual file size
    
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { profilePicture: imageUrl },
      { new: true }
    );

    res.status(200).json({
      message: 'Profile picture uploaded successfully',
      profilePicture: user.profilePicture
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/v1/profile/activity
 * @desc    Get user's activity (discussions and resources)
 * @access  Private
 */
exports.getActivity = async (req, res, next) => {
  try {
    const discussions = await Discussion.find({ author: req.user._id })
      .populate('community', 'name')
      .sort('-createdAt')
      .limit(10);

    const resources = await Resource.find({ author: req.user._id })
      .populate('community', 'name')
      .sort('-createdAt')
      .limit(10);

    res.status(200).json({
      activity: {
        discussions,
        resources
      }
    });
  } catch (error) {
    next(error);
  }
};