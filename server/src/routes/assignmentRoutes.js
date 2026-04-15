const express = require("express");
const router = express.Router();

const {
  createAssignment,
  getAssignments,
  getAssignmentById,
  updateAssignment,
  deleteAssignment,
  submitAssignment,
} = require("../controllers/assignmentController");

const requireAuth = require("../middleware/authMiddleware");
const requireAdmin = require("../middleware/requireAdmin");

router.get("/", requireAuth, getAssignments);
router.get("/:id", requireAuth, getAssignmentById);
router.post("/", requireAuth,  createAssignment);
router.put("/:id", requireAuth, requireAdmin, updateAssignment);
router.delete("/:id", requireAuth, requireAdmin, deleteAssignment);
router.post("/:id/submit", requireAuth, submitAssignment);

module.exports = router;