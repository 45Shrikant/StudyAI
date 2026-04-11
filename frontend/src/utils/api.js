const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Auth
export const loginUser = (userId, password, role) =>
  fetch(`${API_BASE_URL}/login/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: userId, password, role }),
  });

export const signupUser = (userId, userName, lastName, email, password, role) =>
  fetch(`${API_BASE_URL}/signup/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: userId, user_name: userName, last_name: lastName, email, password, role }),
  });

// Classes
export const createClass = (className, facultyId) =>
  fetch(`${API_BASE_URL}/class/create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ class_name: className, faculty_id: facultyId }),
  });

export const joinClass = (classCode, userId) =>
  fetch(`${API_BASE_URL}/class/join`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ class_code: classCode, user_id: userId }),
  });

export const getFacultyClasses = (facultyId) =>
  fetch(`${API_BASE_URL}/class/faculty-classes?faculty_id=${facultyId}`);

export const getStudentClasses = (userId) =>
  fetch(`${API_BASE_URL}/class/student-classes?user_id=${userId}`);

// Announcements
export const createAnnouncement = (classId, message) =>
  fetch(`${API_BASE_URL}/announcements/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ class_id: classId, message })
  });

export const getAnnouncements = (classId) =>
  fetch(`${API_BASE_URL}/announcements/${classId}`);

// Files
export const uploadFile = (file, className, facultyId, classId) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('class_name', className);
  formData.append('faculty_id', facultyId);
  formData.append('class_id', classId);
  return fetch(`${API_BASE_URL}/files/upload-file`, { method: 'POST', body: formData });
};

// AI Chat
export const sendChatMessage = (userId, query, classIds, classNames) =>
  fetch(`${API_BASE_URL}/ai/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: userId, query, class_ids: classIds, class_names: classNames }),
  });

// Saved Queries
export const saveQuery = (userId, question, response, classNames) =>
  fetch(`${API_BASE_URL}/saved-queries/save`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: userId, question, response, class_names: classNames }),
  });

export const getSavedQueries = (userId) =>
  fetch(`${API_BASE_URL}/saved-queries/get-queries?user_id=${userId}`);

export const deleteQuery = (queryId, userId) =>
  fetch(`${API_BASE_URL}/saved-queries/delete/${queryId}?user_id=${userId}`, { method: 'DELETE' });

// Quiz
export const generateQuiz = (classId, fileNames, difficulty, numQuestions) =>
  fetch(`${API_BASE_URL}/quiz/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ class_id: classId, file_names: fileNames, difficulty, num_questions: numQuestions }),
  });

export const saveQuizResult = (userId, className, fileName, difficulty, timeLimit, numQuestions, score) =>
  fetch(`${API_BASE_URL}/quiz/save_result`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      user_id: userId, class_name: className, file_name: fileName,
      difficulty, time_limit: timeLimit, num_questions: numQuestions, score
    }),
  });

export const getQuizHistory = (userId) =>
  fetch(`${API_BASE_URL}/quiz/history/${userId}`);

export const sendInvite = (emails, classId) =>
  fetch(`${API_BASE_URL}/class/invite`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ emails, class_id: classId }),
  });

export const getAllStudents = () =>
  fetch(`${API_BASE_URL}/class/all-students`);

export const joinByToken = (token, userId) =>
  fetch(`${API_BASE_URL}/class/join-by-token/${token}?user_id=${userId}`);

export const getClassMembers = (classId) =>
  fetch(`${API_BASE_URL}/class/${classId}/members`);

// Forum / Class Discussion Board
export const publishForumPost = (classId, userId, question, answer) =>
  fetch(`${API_BASE_URL}/forum/publish`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ class_id: classId, user_id: userId, question, answer }),
  });

export const getForumPosts = (classId) =>
  fetch(`${API_BASE_URL}/forum/${classId}`);

export const deleteForumPost = (postId, userId) =>
  fetch(`${API_BASE_URL}/forum/${postId}?user_id=${userId}`, { method: 'DELETE' });

