import api from "./axios";

function getData(request) {
    return request.then(function(response) {
        return response.data.data;
    });
}

// Read
export const getExams = () => getData(api.get("/exam"));

export const getSubjects = (examId) =>
  getData(api.get(`/exam/${examId}/subject`));

export const getChapters = (subjectId) =>
  getData(api.get(`/subject/${subjectId}/chapters`));

export const getChapter = (chapterId) =>
  getData(api.get(`/chapter/${chapterId}`));

export const getResources = (chapterId) =>
  getData(api.get(`/chapters/${chapterId}/resources`));

// Exams
export const createExam = (examData) =>
  api.post("/exams", examData);

export const updateExam = (examId, examData) =>
  api.put(`/exams/${examId}`, examData);

export const deleteExam = (examId) =>
  api.delete(`/exams/${examId}`);

// Subjects
export const createSubject = (subjectData) =>
  api.post("/subjects", subjectData);

export const updateSubject = (subjectId, subjectData) =>
  api.put(`/subjects/${subjectId}`, subjectData);

export const deleteSubject = (subjectId) =>
  api.delete(`/subjects/${subjectId}`);

// Chapters
export const createChapter = (chapterData) =>
  api.post("/chapters", chapterData);

export const updateChapter = (chapterId, chapterData) =>
  api.put(`/chapters/${chapterId}`, chapterData);

export const deleteChapter = (chapterId) =>
  api.delete(`/chapters/${chapterId}`);

// Resources
export const createResource = (chapterId, resourceData) =>
  api.post(`/chapters/${chapterId}/resources`, resourceData);

export const updateResource = (resourceId, resourceData) =>
  api.put(`/resources/${resourceId}`, resourceData);

export const deleteResource = (resourceId) =>
  api.delete(`/resources/${resourceId}`);