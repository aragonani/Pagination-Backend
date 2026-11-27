const User = require('../model/user');
const Post = require('../model/post');

//offset pagination
async function getUser(req, res){
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 50;
    const totalUsers = await User.countDocuments();
    const totalPages = Math.ceil(totalUsers / limit);
    const nextPage = page < totalPages ? page + 1 : null;
    
    
    const skip = (page - 1) * limit;

    let users = await User.find().skip(skip).limit(limit);
    res.status(200).json({
        data: users,
        totalUsers: totalUsers,
        totalPages: totalPages,
        nextpage: nextPage,
    })
    
}


//cursor based pagination
async function getPost(req, res) {
    let {cursor, limit=50} = req.query;

    const users = await Post.find(
        cursor ? {_id:{$gt: cursor}} : {}
    ).sort({_id: 1}).limit(Number(limit));

    res.status(200).json({
        data: users,
        nextCursor: users.at(-1) ?._id || null
    })
}

module.exports = {
    getUser,
    getPost
}