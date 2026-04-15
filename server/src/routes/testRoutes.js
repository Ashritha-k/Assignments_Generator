const express = require("express");
const router = express.Router();

const { getAssignmentById, submitTest } = require("../controllers/testController");
const requireAuth = require("../middleware/authMiddleware");

router.get("/:id", requireAuth, getAssignmentById);
router.post("/:id/submit", requireAuth, submitTest);

module.exports = router;