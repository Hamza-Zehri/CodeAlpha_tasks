const User = require('./User');
const Post = require('./Post');
const Comment = require('./Comment');
const sequelize = require('../config/db');

// Post Associations
User.hasMany(Post, { foreignKey: 'userId', onDelete: 'CASCADE' });
Post.belongsTo(User, { foreignKey: 'userId' });

// Comment Associations
User.hasMany(Comment, { foreignKey: 'userId', onDelete: 'CASCADE' });
Comment.belongsTo(User, { foreignKey: 'userId' });

Post.hasMany(Comment, { foreignKey: 'postId', onDelete: 'CASCADE' });
Comment.belongsTo(Post, { foreignKey: 'postId' });

// Like Associations (Many-to-Many using a junction table)
Post.belongsToMany(User, { through: 'Likes', as: 'LikedBy' });
User.belongsToMany(Post, { through: 'Likes', as: 'LikedPosts' });

// Follow Associations (Self-referencing Many-to-Many)
User.belongsToMany(User, {
    through: 'Follows',
    as: 'Followers',
    foreignKey: 'followingId',
    otherKey: 'followerId'
});
User.belongsToMany(User, {
    through: 'Follows',
    as: 'Following',
    foreignKey: 'followerId',
    otherKey: 'followingId'
});

module.exports = { User, Post, Comment, sequelize };
