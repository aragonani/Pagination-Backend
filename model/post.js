const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
    userId: {type: String, required: true},
    caption: {type: String, required: true},
    imageUrl: {type: String, required: true},
    createdAt: {type: String, required: true}
})

module.exports = mongoose.model('Post', postSchema);