const express = require("express");
const router = express.Router();
const { getGitHubUser } = require("../controllers/github.controller");

// GET /api/github/:username
router.get("/:username", getGitHubUser);

module.exports = router;
