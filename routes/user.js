const express = require('express');
const router = express.Router();
const {getUser, getPost} = require('../controller/user');

router.get('/users', getUser);
router.get('/posts', getPost);

module.exports = router;