const Notification = require('../models/Notification');

exports.getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(notifications);
  } catch (err) {
    res.status(500).send('Server Error');
  }
};

exports.markAsRead = async (req, res) => {
  try {
    await Notification.updateMany({ user: req.user.id, isRead: false }, { isRead: true });
    res.json({ msg: 'Notifications marked as read' });
  } catch (err) {
    res.status(500).send('Server Error');
  }
};

exports.createInternalNotification = async (userId, title, message, type = 'info') => {
  try {
    const notification = new Notification({ user: userId, title, message, type });
    await notification.save();
  } catch (err) {
    console.error("Failed to create internal notification:", err);
  }
};
