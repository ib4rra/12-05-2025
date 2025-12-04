// INTEGRATION GUIDE: How to Use Quiz Components in Student Views

import QuizAttempt from './activities/Quiz/QuizAttempt';
import QuizResults from './activities/Quiz/QuizResults';

/**
 * EXAMPLE 1: Display Quiz in Student Activity View
 * 
 * When a student clicks on a quiz activity from their classwork,
 * use this component to display the quiz.
 */

function StudentActivityView({ activity }) {
  const [quizStatus, setQuizStatus] = useState(null);
  const [hasAttempted, setHasAttempted] = useState(false);

  // If activity is a quiz
  if (activity.type === 'quiz' && activity.quiz_id) {
    // If student has already attempted, show results
    if (hasAttempted) {
      return (
        <QuizResults
          quizId={activity.quiz_id}
          activityId={activity.activity_id}
          isInstructor={false}
        />
      );
    }

    // Otherwise, show quiz to take
    return (
      <QuizAttempt
        quizId={activity.quiz_id}
        activityId={activity.activity_id}
        onSubmit={(results) => {
          setQuizStatus(results);
          setHasAttempted(true);
        }}
      />
    );
  }
}

/**
 * EXAMPLE 2: Quiz Selection in Activity Builder
 * (Already integrated in ActivityBuilder.jsx)
 */

// In ActivityBuilder.jsx, when instructor selects "Quiz":
// 1. A section appears with "+ Create New Quiz" button
// 2. Clicking opens QuizBuilder in a modal
// 3. On successful creation, linkedQuizId is set
// 4. Quiz ID is attached to activity when creating activity

/**
 * EXAMPLE 3: Quiz Results Page in Student Dashboard
 * 
 * Show student their quiz attempts and scores
 */

function StudentQuizzesPage() {
  const [quizzes, setQuizzes] = useState([]);
  const [selectedQuizId, setSelectedQuizId] = useState(null);

  useEffect(() => {
    // Fetch list of quizzes assigned to student
    axios
      .get('http://localhost:3000/api/quiz/student/my-quizzes', {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setQuizzes(res.data.quizzes))
      .catch((err) => console.error(err));
  }, []);

  if (selectedQuizId) {
    return (
      <div>
        <button onClick={() => setSelectedQuizId(null)}>← Back to Quizzes</button>
        <QuizResults quizId={selectedQuizId} isInstructor={false} />
      </div>
    );
  }

  return (
    <div className="quizzes-list">
      <h2>My Quizzes</h2>
      {quizzes.map((quiz) => (
        <div key={quiz.quiz_id} className="quiz-card">
          <h3>{quiz.title}</h3>
          <p>{quiz.description}</p>
          {quiz.best_score !== null ? (
            <div>
              <p>Best Score: {quiz.best_percentage}%</p>
              <p>Attempts: {quiz.attempt_count}</p>
              <button onClick={() => setSelectedQuizId(quiz.quiz_id)}>
                View Details
              </button>
            </div>
          ) : (
            <button onClick={() => setSelectedQuizId(quiz.quiz_id)}>
              Start Quiz
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

/**
 * EXAMPLE 4: Instructor Quiz Results Page
 * (Already integrated in SubClass component)
 */

function InstructorQuizResults({ quizId, activityId }) {
  return (
    <QuizResults
      quizId={quizId}
      activityId={activityId}
      isInstructor={true}
    />
  );
}

/**
 * BACKEND INTEGRATION CHECKLIST:
 * 
 * ✓ 1. Database tables created (lms_system.sql)
 * ✓ 2. Quiz controller implemented (quiz.controller.js)
 * ✓ 3. Quiz routes created (quiz.routes.js)
 * ✓ 4. Routes enabled in main router (routes/index.js)
 * ✓ 5. Frontend components created
 * ✓ 6. ActivityBuilder updated with quiz support
 * 
 * FRONTEND INTEGRATION CHECKLIST:
 * 
 * ✓ 1. QuizBuilder component created
 * ✓ 2. QuizAttempt component created
 * ✓ 3. QuizResults component created
 * ✓ 4. ActivityBuilder integrated with QuizBuilder
 * 
 * TODO (if not already done):
 * 
 * [ ] Update student activity view to show quiz
 * [ ] Add quiz to student classwork display
 * [ ] Add quiz to instructor grade book view
 * [ ] Create quiz analytics dashboard (optional)
 */

/**
 * API FLOW FOR COMPLETE QUIZ WORKFLOW:
 * 
 * INSTRUCTOR CREATES QUIZ:
 * 1. POST /api/quiz (create quiz) → quiz_id
 * 2. POST /api/quiz/{quiz_id}/questions (add question) → question_id
 * 3. POST /api/quiz/questions/{question_id}/choices (add choices)
 * 4. POST /api/quiz/questions/{question_id}/answer (set correct answer for short answer)
 * 5. PUT /api/quiz/{quiz_id}/publish (publish quiz)
 * 6. POST /api/activity (create activity with quiz_id linked)
 * 
 * STUDENT TAKES QUIZ:
 * 1. GET /api/quiz/{quiz_id} (load quiz details)
 * 2. POST /api/quiz/attempts/start (create attempt record)
 * 3. POST /api/quiz/attempts/submit (submit answers with attempt_id)
 * 4. System calculates score automatically
 * 5. INSERT into student_scores (update best score)
 * 
 * STUDENT VIEWS RESULTS:
 * 1. GET /api/quiz/{quiz_id}/score (get best score)
 * 2. GET /api/quiz/attempts/{attempt_id}/details (get detailed attempt)
 * 
 * INSTRUCTOR VIEWS RESULTS:
 * 1. GET /api/quiz/{quiz_id}/attempts (get all student attempts)
 * 2. GET /api/quiz/attempts/{attempt_id}/details (view specific student attempt)
 */

export default StudentActivityView;
