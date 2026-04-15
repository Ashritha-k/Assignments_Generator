import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/api";
import { ArrowLeft, CheckCircle, Clock, AlertCircle } from "lucide-react";

function TestPage() {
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
    setAnswers({ ...answers, [questionId]: option });
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length !== (assignment?.questions?.length || 0)) {
      alert("Please answer all questions");
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post(`/assignments/${id}/submit`, { answers });
      setResult(res.data);
    } catch (error) {
      console.error("Submit failed:", error);
      alert("Failed to submit test");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50">
        <div className="text-xl">Loading test...</div>
      </div>
    );
  }

  if (!assignment) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Assignment not available</h2>
        <p className="text-gray-500 mb-4">Backend route or data is not ready yet.</p>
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

        {!result ? (
          <>
            <div className="bg-white rounded-3xl shadow-xl p-8 mb-8">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">{assignment.title}</h1>
                  <div className="flex items-center space-x-4 text-sm text-gray-500 mt-2">
                    <span className="flex items-center space-x-1">
                      <div className="w-3 h-3 bg-indigo-500 rounded-full" />
                      <span>{assignment.language.toUpperCase()}</span>
                    </span>
                    <span>Level {assignment.difficulty}</span>
                    <span>{assignment.questions.length} questions</span>
                  </div>
                </div>
                <div className="text-2xl font-bold text-indigo-600">
                  {Object.keys(answers).length}/{assignment.questions.length}
                </div>
              </div>

              <div className="space-y-6">
                {assignment.questions.map((question, index) => (
                  <div key={question.id} className="border border-gray-200 rounded-2xl p-8 hover:shadow-md transition-all">
                    <h3 className="text-xl font-semibold text-gray-900 mb-6">
                      Q{index + 1}. {question.question_text}
                    </h3>
                    <div className="space-y-3">
                      {["A", "B", "C", "D"].map((option) => {
                        const optionKey = `option_${option.toLowerCase()}`;
                        return (
                          <label key={option} className="flex items-center p-4 border-2 border-gray-100 rounded-xl hover:border-indigo-200 cursor-pointer transition-all hover:bg-indigo-50">
                            <input
                              type="radio"
                              name={`question-${question.id}`}
                              value={option}
                              checked={answers[question.id] === option}
                              onChange={() => handleOptionChange(question.id, option)}
                              className="w-5 h-5 text-indigo-600 focus:ring-indigo-500 mr-4"
                            />
                            <span className="font-medium text-gray-900">{option}. {question[optionKey]}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={handleSubmit}
                disabled={submitting || Object.keys(answers).length !== assignment.questions.length}
                className="w-full mt-12 bg-gradient-to-r from-emerald-500 to-green-600 text-white py-6 px-8 rounded-2xl font-bold text-xl shadow-2xl hover:shadow-3xl hover:from-emerald-600 hover:to-green-700 transform hover:-translate-y-1 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? "Submitting..." : "Submit Test"}
              </button>
            </div>
          </>
        ) : (
          <div className="bg-white rounded-3xl shadow-2xl p-12 text-center max-w-2xl mx-auto">
            <CheckCircle className="w-32 h-32 text-emerald-500 mx-auto mb-8" />
            <h2 className="text-5xl font-bold bg-gradient-to-r from-emerald-500 to-green-600 bg-clip-text text-transparent mb-6">
              {result.score}%
            </h2>
            <div className="bg-gradient-to-r from-emerald-50 to-green-50 p-8 rounded-2xl mb-8">
              <p className="text-2xl font-bold text-gray-900">
                {result.correctAnswers} / {result.totalQuestions} correct
              </p>
            </div>
            <button
              onClick={() => navigate("/dashboard")}
              className="bg-indigo-600 text-white px-12 py-4 rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-xl hover:shadow-2xl transform hover:-translate-y-1"
            >
              Back to Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default TestPage;