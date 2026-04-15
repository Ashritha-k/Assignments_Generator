import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api/api";

const topicOptions = [
  "javascript",
  "html",
  "css",
  "c",
  "c++",
  "java",
  "java 8",
  "advanced java",
  "python",
  "sql",
  "spring boot",
  "hibernate",
  "react",
  "typescript",
  "node.js",
];

function CreateAssignmentPage() {
  const navigate = useNavigate();

  const [selectedTopics, setSelectedTopics] = useState([]);
  const [difficulty, setDifficulty] = useState(1);
  const [questionCount, setQuestionCount] = useState(10);
  const [loading, setLoading] = useState(false);

  const handleTopicChange = (topic) => {
    if (selectedTopics.includes(topic)) {
      setSelectedTopics(selectedTopics.filter((item) => item !== topic));
    } else {
      setSelectedTopics([...selectedTopics, topic]);
    }
  };

  const handleCreate = async () => {
    if (selectedTopics.length === 0) {
      toast.error("Please select at least one topic");
      return;
    }

    try {
      setLoading(true);

      const primaryLanguage = selectedTopics[0];

      const res = await api.post("/assignments", {
        language: primaryLanguage,
        languages: selectedTopics,
        difficulty,
        questionCount,
      });

      toast.success(`Assignment created: ${res.data.assignment.title}`);
      navigate("/dashboard");
    } catch (error) {
      console.error("Create assignment error:", error.response?.data || error.message);
      toast.error(error.response?.data?.message || "Failed to create assignment");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 min-h-screen bg-slate-100">
      <h1 className="text-2xl font-bold mb-6">Create Assignment</h1>

      <div className="bg-white p-6 rounded-xl shadow-md max-w-3xl">
        <label className="block mb-3 font-semibold">Select Topics</label>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
          {topicOptions.map((topic) => (
            <label
              key={topic}
              className="flex items-center gap-2 border rounded-lg p-3 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedTopics.includes(topic)}
                onChange={() => handleTopicChange(topic)}
              />
              <span className="capitalize">{topic}</span>
            </label>
          ))}
        </div>

        <label className="block mb-2 font-semibold">Difficulty (1-5)</label>
        <select
          className="w-full p-3 border rounded-lg mb-4"
          value={difficulty}
          onChange={(e) => setDifficulty(Number(e.target.value))}
        >
          {[1, 2, 3, 4, 5].map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <label className="block mb-2 font-semibold">Number of Questions</label>
        <select
          className="w-full p-3 border rounded-lg mb-6"
          value={questionCount}
          onChange={(e) => setQuestionCount(Number(e.target.value))}
        >
          <option value={5}>5</option>
          <option value={10}>10</option>
        </select>

        <button
          onClick={handleCreate}
          disabled={loading}
          className="bg-indigo-600 text-white px-5 py-3 rounded-lg disabled:opacity-50"
        >
          {loading ? "Creating..." : "Create Assignment"}
        </button>
      </div>
    </div>
  );
}

export default CreateAssignmentPage;