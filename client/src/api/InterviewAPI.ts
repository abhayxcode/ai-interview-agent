import api from "./configs/axiosConfigs";

const InterviewAPI = {
  getReviewById: async (interviewId: string) => {
    const response = await api.request({
      url: `/interview-review/${interviewId}`,
      method: "GET",
      withCredentials: true,
    });
    return { data: response.data.data, status: response.status };
  },
  getReviewsByUserId: async (userId: string) => {
    const response = await api.request({
      url: `/user-interview-reviews/${userId}`,
      method: "GET",
      withCredentials: true,
    });
    return { data: response.data.data, status: response.status };
  },
  addFeedback: async (rating: number, feedback: string) => {
    const response = await api.request({
      url: `/feedback`,
      method: "POST",
      withCredentials: true,
      data: {
        rating,
        feedback,
      },
    });
    return response;
  },
};

export default InterviewAPI;
