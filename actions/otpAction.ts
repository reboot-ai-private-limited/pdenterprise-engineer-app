import api from '../config/axios.config';

export async function CALL_LOGIN_OTP({ mobile }: { mobile: string }) {
  try {
    const { data, status, statusText } = await api.post('/otp/send', {
      phone: mobile,
      type: 'login',
    });

    if (status === 201) {
      return { success: true, data };
    }
    return { success: false, data: statusText };
  } catch (error: any) {
    console.log(error);
    return { success: false, data: null };
  }
}

export async function RESEND_LOGIN_OTP({ mobile }: { mobile: string }) {
  try {
    const { data, status, statusText } = await api.post('/otp/resend', {
      phone: mobile,
      type: 'login',
    });

    if (status === 200) {
      return { success: true, data };
    }
    return { success: false, data: statusText };
  } catch (error: any) {
    console.log(error);
    return { success: false, data: null };
  }
}
