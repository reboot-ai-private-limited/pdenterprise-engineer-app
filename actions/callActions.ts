import api from '../config/axios.config';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { format } from 'date-fns';

// the engineer only sees calls up to today (the phone's date), never future visits
const today = () => format(new Date(), 'yyyy-MM-dd');

// engineerId: only list the routes this engineer has calls on
export async function GET_CALL_FILTERS(engineerId?: string) {
  try {
    const { data } = await api.get('/calldetails/filters', {
      params: { engineer: engineerId },
    });
    const productNames = await api.get('/productsadd/get');

    return { success: true, data: { ...data, products: productNames.data } };
  } catch (error) {
    console.log(error);
    return { success: false, data: null };
  }
}

export async function GET_CALLS({
  page = 1,
  limit = 20,
  brand,
  jobStatus,
  warrantyTerms,
  productNames,
  serviceType,
  number,
  engineer,
  route,
  startCallDate,
  endCallDate,
}: {
  page?: number;
  limit?: number;
  brand?: string;
  jobStatus?: string;
  warrantyTerms?: string;
  productNames?: string;
  serviceType?: string;
  number?: string;
  engineer?: string;
  route?: string; // comma separated list of routes
  startCallDate?: string;
  endCallDate?: string;
}) {
  try {
    const response = await api.get('/calldetails/get?sortBy=visitdate', {
      params: {
        page,
        limit,
        brand,
        productsName: productNames,
        jobStatus,
        warrantyTerms,
        serviceType,
        number,
        engineer,
        route: route || undefined,
        startCallDate,
        endCallDate,
        visitUpTo: today(),
      },
    });
    const data = response.data;
    return { success: true, data: data };
  } catch (error) {
    console.log(error);
    return { success: false, data: null };
  }
}

export async function GET_CALLS_BY_ID(id: string) {
  try {
    const response = await api.get(`/calldetails/get/${id}`);
    const data = response.data;
    return { success: true, data: data };
  } catch (error) {
    console.log(error);
    return { success: false, data: null };
  }
}

export async function GET_CALL_ADD_FILTER() {
  try {
    const [brandRes, productRes, warrantyRes, serviceRes, jobStatusRes, dealerRes] =
      await Promise.all([
        api.get(`/brandsadd/get`),
        api.get(`/productsadd/get`),
        api.get(`/warrantytype/get`),
        api.get(`/servicetype/get`),
        api.get(`/jobstatus/get`),
        api.get(`/dealer/get-all`),
      ]);
    return {
      success: true,
      data: {
        brands: brandRes.data,
        products: productRes.data,
        warrenty: warrantyRes.data,
        service: serviceRes.data,
        status: jobStatusRes.data,
        dealers: dealerRes.data.dealers || [],
      },
    };
  } catch (error) {
    console.log(error);
    return { success: false, data: null };
  }
}

export async function UPDATE_CALL(id: string, data: any) {
  try {
    const response = await api.put(`/calldetails/update/${id}`, data);
    return { success: true, data: response.data };
  } catch (error) {
    console.log(error);
    return { success: false, data: null };
  }
}

export async function UPDATE_CALL_IMAGES(id: string, data: any) {
  try {
    const response = await api.put(`/calldetails/update/${id}`, data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return { success: true, data: response.data };
  } catch (error) {
    console.log(error);
    return { success: false, data: null };
  }
}

export async function ADD_NEW_CALL(data: any) {
  try {
    const response = await api.post(`/calldetails/create`, data);
    return { success: true, data: response.data };
  } catch (error) {
    console.log(error);
    return { success: false, data: null };
  }
}

/**
 * Download the logged-in engineer's calls for the chosen routes as an Excel file and open the share sheet.
 * The server only ever returns the calling engineer's own calls.
 */
export async function DOWNLOAD_ROUTE_CALLS(
  routes: string[],
  includeClosed = false,
): Promise<{ success: boolean; message?: string }> {
  try {
    if (!routes.length) return { success: false, message: 'Select at least one route' };
    const token = await AsyncStorage.getItem('token');
    if (!token) return { success: false, message: 'Please login again' };

    const base = (api.defaults.baseURL || '').replace(/\/$/, '');
    const url =
      `${base}/calldetails/export-mine?routes=${encodeURIComponent(routes.join(','))}&visitUpTo=${today()}` +
      (includeClosed ? '&includeClosed=true' : '');
    const fileUri = `${FileSystem.cacheDirectory}my-calls-${Date.now()}.xlsx`;

    const res = await FileSystem.downloadAsync(url, fileUri, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (res.status !== 200) {
      let message = 'Download failed';
      try {
        message = JSON.parse(await FileSystem.readAsStringAsync(res.uri)).message || message;
      } catch {}
      await FileSystem.deleteAsync(res.uri, { idempotent: true });
      return { success: false, message };
    }

    if (!(await Sharing.isAvailableAsync())) {
      return { success: true, message: `Saved to ${res.uri}` };
    }
    await Sharing.shareAsync(res.uri, {
      mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      dialogTitle: 'My calls',
      UTI: 'org.openxmlformats.spreadsheetml.sheet',
    });
    return { success: true };
  } catch (error) {
    console.log(error);
    return { success: false, message: 'Download failed' };
  }
}
