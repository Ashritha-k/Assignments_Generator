import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/api";
import { ArrowLeft, CheckCircle } from "lucide-react";

function TakeAssignmentPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [assignment, setAssignment] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchAssignment();
  }, [id]);

  const fetchAssignment = async () => {
    try {
      const res = await api.get(`/assignments/${id}`);
      setAssignment(res.data);
    } catch (error) {
      console.error("Failed to fetch assignment:", error);
      setAssignment(null);
    } finally {
      setLoading(false);
    }
  };

  const handleOptionChange = (questionId, option) => {
    setAnswers((prev) => ({
      ...prev,
      [String(questionId)]: option,
    }));
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length !== (assignment?.questions?.length || 0)) {
      alert("Please answer all questions");
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.post(`/assignments/${id}/submit`, { answers });
      setResult(res.data);
    } catch (error) {
      console.error("Submit failed:", error);
      alert("Failed to submit assignment");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50">
        <div className="text-xl font-semibold">Loading assignment...</div>
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Assignment not available
          </h2>
          <p className="text-gray-500 mb-4">
            Could not load this assignment.
          </p>
          <button
            onClick={() => navigate("/dashboard")}
            className="bg-indigo-600 text-white px-6 py-3 rounded-xl"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (result) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-8">
        <div className="max-w-2xl mx-auto bg-white rounded-3xl shadow-2xl p-12 text-center">
          <CheckCircle className="w-28 h-28 text-emerald-500 mx-auto mb-8" />
          <h2 className="text-5xl font-bold text-emerald-600 mb-6">
            {result.score}%
          </h2>
          <div className="bg-emerald-50 p-8 rounded-2xl mb-8">
            <p className="text-2xl font-bold text-gray-900">
              {result.correctAnswers} / {result.totalQuestions} correct
            </p>
          </div>
          <button
            onClick={() => navigate("/dashboard")}
            className="bg-indigo-600 text-white px-12 py-4 rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-all"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-8">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate("/dashboard")}
          className="flex items-center space-x-2 mb-8 text-slate-600 hover:text-slate-900 font-medium"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Dashboard</span>
        </button>

        <div className="bg-white rounded-3xl shadow-xl p-8 mb-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {assignment.title}
              </h1>
              <div className="flex items-center space-x-4 text-sm text-gray-500 mt-2">
                <span>{assignment.language?.toUpperCase()}</span>
                <span>Level {assignment.difficulty}</span>
                <span>{assignment.questions?.length || 0} questions</span>
              </div>
            </div>

            <div className="text-2xl font-bold text-indigo-600">
              {Object.keys(answers).length}/{assignment.questions?.length || 0}
            </div>
          </div>

          <div className="space-y-6">
            {assignment.questions?.map((question, index) => (
              <div
                key={question.id}
                className="border border-gray-200 rounded-2xl p-8 hover:shadow-md transition-all"
              >
                <h3 className="text-xl font-semibold text-gray-900 mb-6">
                  Q{index + 1}. {question.question_text}
                </h3>

                <div className="space-y-3">
                  {["A", "B", "C", "D"].map((optionKey) => {
                    const optionValue =
                      question[`option_${optionKey.toLowerCase()}`];

                    return (
                      <label
                        key={optionKey}
                        className="flex items-center p-4 border-2 border-gray-100 rounded-xl hover:border-indigo-200 cursor-pointer transition-all hover:bg-indigo-50"
                      >
                        <input
                          type="radio"
                          name={`question-${question.id}`}
                          value={optionKey}
                          checked={answers[String(question.id)] === optionKey}
                          onChange={() =>
                            handleOptionChange(question.id, optionKey)
                          }
                          className="w-5 h-5 text-indigo-600 focus:ring-indigo-500 mr-4"
                        />
                        <span className="font-medium text-gray-900">
                          {optionKey}. {optionValue}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={handleSubmit}
            disabled={
              submitting ||
              Object.keys(answers).length !== (assignment.questions?.length || 0)
            }
            className="w-full mt-12 bg-indigo-600 text-white py-5 px-8 rounded-2xl font-bold text-xl hover:bg-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? "Submitting..." : "Submit Test"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default TakeAssignmentPage;