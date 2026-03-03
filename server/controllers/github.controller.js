const axios = require("axios");

const getGitHubUser = async (req, res) => {
  const { username } = req.params;

  try {
    const headers = {
      Accept: "application/vnd.github.v3+json",
    };

    // Use token if available to increase rate limit
    if (process.env.GITHUB_TOKEN) {
      headers["Authorization"] = `Bearer ${process.env.GITHUB_TOKEN}`;
    }

    const response = await axios.get(
      `https://api.github.com/users/${username}`,
      { headers },
    );

    const {
      name,
      login,
      avatar_url,
      bio,
      public_repos,
      followers,
      following,
      created_at,
      location,
      blog,
    } = response.data;

    res.json({
      name,
      login,
      avatar_url,
      bio,
      public_repos,
      followers,
      following,
      created_at,
      location,
      blog,
    });
  } catch (error) {
    if (error.response) {
      const status = error.response.status;

      if (status === 404) {
        return res.status(404).json({ error: "GitHub user not found." });
      }

      if (status === 403) {
        const resetTime = error.response.headers["x-ratelimit-reset"];
        const resetDate = resetTime
          ? new Date(resetTime * 1000).toLocaleTimeString()
          : "soon";
        return res.status(403).json({
          error: `GitHub API rate limit exceeded. Try again after ${resetDate}.`,
        });
      }

      return res.status(status).json({
        error: error.response.data?.message || "GitHub API error.",
      });
    }

    console.error("GitHub controller error:", error.message);
    res.status(500).json({ error: "Failed to fetch GitHub user data." });
  }
};

module.exports = { getGitHubUser };
