import { api } from './core/api';

export const uploadApi = {
  uploadImage: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.postFile<{ url: string }>('/upload/image', formData);
    return response;
  },
};
