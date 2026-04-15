const pool = require("../config/db");

const getDashboardStats = async (req, res) => {
  try {
    const user = req.session.user;

    if (!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userId = user.id;


   const totalAssignmentsResult = await pool.query(
  `
  SELECT COUNT(*)::int AS total
  FROM assignment_attempts
  WHERE user_id = $1
  `,
  [userId]
);
    const totalAssignments = totalAssignmentsResult.rows[0]?.total || 0;


    const attemptedResult = await pool.query(
      `
      SELECT COUNT(*)::int AS attempted
   FROM assignment_attempts
      WHERE user_id = $1
      `,
      [userId]
    );
    const attempted = attemptedResult.rows[0]?.attempted || 0;

    // 3. Average score of this user
    const avgScoreResult = await pool.query(
      `
      SELECT COALESCE(ROUND(AVG(score)), 0)::int AS avg_score
  FROM assignment_attempts
      WHERE user_id = $1
      `,
      [userId]
    );
    const averageScore = avgScoreResult.rows[0]?.avg_score || 0;

    return res.status(200).json({
      totalAssignments,
      attemptedAssignments: attempted,
      averageScore,
    });
  } catch (error) {
    console.error("getDashboardStats error:", error);
    return res.status(500).json({
      message: "Failed to fetch dashboard stats",
      error: error.message,
    });
  }
};

module.exports = { getDashboardStats };