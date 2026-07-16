/**
 * API 服务层 - 与后端 FastAPI 通信
 */
import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 180000, // 3 分钟超时（生图需要时间）
});

// 请求拦截器：自动附加 JWT 令牌
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 响应拦截器：401 时清除令牌并跳转登录页
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      !error.config.url?.includes('/auth/')
    ) {
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ============ 分类相关 ============

export interface Subcategory {
  id: string;
  name: string;
  prompt_prefix: string;
  supports_image?: boolean;
}

export interface Category {
  name: string;
  description: string;
  subcategories: Subcategory[];
}

export interface CategoriesResponse {
  success: boolean;
  categories: Record<string, Category>;
}

export async function fetchCategories(): Promise<CategoriesResponse> {
  const { data } = await api.get('/categories');
  return data;
}

// ============ 图片生成 ============

export interface GenerationResult {
  success: boolean;
  image_base64?: string;
  filename?: string;
  prompt?: string;
  size?: string;
  error?: string;
}

export async function generateImage(params: {
  prompt: string;
  categoryId: string;
  subcategoryId: string;
  size?: string;
  outputFormat?: string;
  referenceImage?: File | null;
}): Promise<GenerationResult> {
  const formData = new FormData();
  formData.append('prompt', params.prompt);
  formData.append('category_id', params.categoryId);
  formData.append('subcategory_id', params.subcategoryId);
  formData.append('size', params.size || '2K');
  formData.append('output_format', params.outputFormat || 'png');

  if (params.referenceImage) {
    formData.append('reference_image', params.referenceImage);
  }

  const { data } = await api.post('/generate', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

// ============ 图片下载 ============

function getToken(): string | null {
  return localStorage.getItem('auth_token');
}

export function getImageUrl(filename: string): string {
  const token = getToken();
  const sep = token ? `?token=${encodeURIComponent(token)}` : '';
  return `/api/images/${filename}${sep}`;
}

export function getDownloadUrl(filename: string): string {
  const token = getToken();
  const sep = token ? `?token=${encodeURIComponent(token)}` : '';
  return `/api/download/${filename}${sep}`;
}

// ============ 生成历史 ============

export interface HistoryItem {
  filename: string;
  size: number;
  created_at: number;
  url: string;
  prompt: string;
  user_prompt: string;
}

export interface HistoryResponse {
  success: boolean;
  images: HistoryItem[];
  total: number;
  has_more: boolean;
}

export async function fetchHistory(
  offset: number = 0,
  limit: number = 12,
): Promise<HistoryResponse> {
  const { data } = await api.get('/history', { params: { offset, limit } });
  return data;
}

export async function deleteImage(filename: string): Promise<void> {
  await api.delete(`/images/${filename}`);
}
