import api from '../config/axios.config';

export async function LOG_IN({
  mobile,
  password,
}: {
  mobile: string;
  password: string;
}) {
  try {
    const response = await api.post('/enginnerdetails/login', {
      emailOrPhone: mobile,
      password,
    });
    return { success: true, data: response.data };
  } catch (error: any) {
    console.log(error);
    const message = error.response?.data?.message || "An unexpected error occurred";
    return { success: false, data: null, message };
  }
}

export async function LOG_IN_WITH_OTP({
  mobile,
  otp,
}: {
  mobile: string;
  otp: string;
}) {
  try {
    const { data } = await api.post('/enginnerdetails/login-with-otp', {
      emailOrPhone: mobile,
      otp,
    });
    console.log(data);
    return { success: true, data };
  } catch (error: any) {
    console.log(error);
    const message = error.response?.data?.message || "An unexpected error occurred";
    return { success: false, data: null, message };
  }
}

export async function GET_CURRENT_USER(id: string) {
  try {
    const { data } = await api.get(`/enginnerdetails/get/${id}`);
    if (!data) {
      return { success: false, data: null };
    }
    return { success: true, data: data };
  } catch (error) {
    console.log(error);
    return { success: false, data: null };
  }
}

export async function UPDATE_ENGINEER(id: string, token: string) {
  try {
    const response = await api.put(`/enginnerdetails/update/${id}`, {
      apptoken: token,
    });
    return { success: true, data: response.data };
  } catch (error) {
    console.log(error);
    return { success: false, data: null };
  }
}

export async function GET_NOTIFICATIONS({
  id,
  page = 1,
  limit = 20,
}: {
  id: string;
  page?: number;
  limit?: number;
}) {
  try {
    const { data } = await api.get(
      `/notifications/?userId=${id}&page=${page}&limit=${limit}`,
    );
    return {
      success: true,
      data: data.notifications,
      totalPages: data.totalPages,
    };
  } catch (error) {
    console.log(error);
    return { success: false, data: [] };
  }
}
