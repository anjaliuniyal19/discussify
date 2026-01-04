const User = require('../models/User');
const Community = require('../models/Community');

/**
 * @route   DELETE /api/v1/admin/users/:userId
 * @desc    Delete a user (Admin only)
 * @access  Private (Admin)
 */
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.userId);

    if (!user) {
      return res.status(404).json({
        error: 'User not found'
      });
    }

    // Remove user from all communities
    await Community.updateMany(
      { members: user._id },
      { $pull: { members: user._id } }
    );

    await user.deleteOne();

    res.status(200).json({
      message: 'User deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/v1/admin/users/:userId
 * @desc    Update user information (Admin only)
 * @access  Private (Admin)
 */
exports.updateUser = async (req, res, next) => {
  try {
    const { username, bio, isAdmin } = req.body;

    // Admin cannot edit user's email
    const user = await User.findByIdAndUpdate(
      req.params.userId,
      { username, bio, isAdmin },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({
        error: 'User not found'
      });
    }

    res.status(200).json({
      message: 'User updated successfully',
      user
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/v1/admin/users
 * @desc    Get all users (Admin only)
 * @access  Private (Admin)
 */
exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password');

    res.status(200).json({
      users
    });
  } catch (error) {
    next(error);
  }
};