import api from '../config/axios.config';

export async function GET_CALL_FILTERS() {
  try {
    const { data } = await api.get('/calldetails/filters');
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
        startCallDate,
        endCallDate,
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
