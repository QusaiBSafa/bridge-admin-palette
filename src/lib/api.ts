const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Auth token management
export const getAuthToken = (): string | null => {
  return localStorage.getItem("auth_token");
};

export const setAuthToken = (token: string): void => {
  localStorage.setItem("auth_token", token);
};

export const removeAuthToken = (): void => {
  localStorage.removeItem("auth_token");
};

// Global logout handler
let globalLogoutHandler: (() => void) | null = null;
export const setGlobalLogoutHandler = (handler: () => void) => {
  globalLogoutHandler = handler;
};

const handleLogout = () => {
  removeAuthToken();
  if (globalLogoutHandler) {
    globalLogoutHandler();
  } else {
    // Fallback if no handler is set
    window.location.href = "/";
  }
};

// Generic API client
class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = getAuthToken();
    
    const config: RequestInit = {
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    };

    const response = await fetch(`${this.baseURL}${endpoint}`, config);

    if (!response.ok) {
      // Handle 401 Unauthorized - logout user
      if (response.status === 401) {
        handleLogout();
        throw new Error("Session expired. Please login again.");
      }

      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
    }

    return response.json();
  }

  async get<T>(endpoint: string, options?: { params?: Record<string, any> }): Promise<T> {
    let url = endpoint;
    if (options?.params) {
      const queryString = new URLSearchParams(
        Object.fromEntries(
          Object.entries(options.params).filter(([_, value]) => value !== undefined && value !== null)
        )
      ).toString();
      if (queryString) {
        url = `${endpoint}${endpoint.includes('?') ? '&' : '?'}${queryString}`;
      }
    }
    return this.request<T>(url, { method: "GET" });
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: "POST",
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: "PUT",
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: "DELETE" });
  }

  async upload<T>(endpoint: string, formData: FormData): Promise<T> {
    const token = getAuthToken();
    
    const config: RequestInit = {
      method: "POST",
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: formData,
    };

    const response = await fetch(`${this.baseURL}${endpoint}`, config);

    if (!response.ok) {
      if (response.status === 401) {
        handleLogout();
        throw new Error("Session expired. Please login again.");
      }

      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
    }

    return response.json();
  }
}

export const apiClient = new ApiClient(API_BASE_URL);

// Types
export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  mobileNumber?: string;
  country?: string;
  role: "Owner" | "Admin" | "Publisher" | "Moderator" | "Analyst" | "User";
  active: boolean;
  status?: "Active" | "Pending" | "Inactive" | "Terminated" | "Suspended" | "Deleted";
  emailVerified: boolean;
  kycVerified: boolean;
  referralCode?: string;
  referredBy?: number;
  referrer?: {
    id: number;
    firstName: string;
    lastName: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface News {
  id: number;
  title: string;
  content: string;
  status: "draft" | "published" | "archived";
  publishedAt?: string;
  createdBy: number;
  createdAt: string;
  updatedAt: string;
}

export interface Post {
  id: number;
  title: string;
  content: string;
  coverImages?: string[];
  status: "draft" | "published" | "archived";
  publishedAt?: string;
  createdBy: number;
  createdAt: string;
  updatedAt: string;
}

export interface Session {
  id: number;
  userId: number;
  user?: {
    firstName: string;
    lastName: string;
    email: string;
  };
  deviceType?: string;
  ipAddress?: string;
  userAgent?: string;
  location?: string;
  expiresAt?: string;
  createdAt: string;
  updatedAt: string;
  status?: "active" | "expired" | "revoked";
}

export interface Setting {
  id: number;
  key: string;
  value: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Event {
  id: number;
  title: string;
  content: string;
  summary?: string;
  category: 'Workshop' | 'Conference' | 'Webinar' | 'Training' | 'Meetup' | 'Seminar' | 'Other';
  tags: string[];
  eventDate: string;
  meetingLink?: string;
  coverImages?: string[];
  status: "draft" | "published" | "archived";
  registeredCount?: number;
  publishedAt?: string;
  createdBy?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface EventRegistration {
  id: number;
  eventId: number;
  userId: number;
  user?: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    mobileNumber?: string;
  };
  registrationDate: string;
  status?: string;
  event?: Event;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    refreshToken: string;
    expiresIn: number;
    user: User;
  };
}

// API Services
export const authApi = {
  login: (credentials: LoginRequest): Promise<LoginResponse> =>
    apiClient.post("/admin/login", credentials),
};

export const profileApi = {
  getProfile: (): Promise<{
    success: boolean;
    message: string;
    data: {
      user: User;
    };
  }> =>
    apiClient.get("/users/profile"),
};

export const usersApi = {
  getAll: (params?: { page?: number; limit?: number; search?: string; role?: string }): Promise<{
    data: {
      items: User[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
      };
    };
  }> =>
    apiClient.get(`/admin/users${params ? `?${new URLSearchParams(params as any).toString()}` : ""}`),
  
  getById: (id: number): Promise<{
    success: boolean;
    message: string;
    data: {
      user: User;
    };
  }> =>
    apiClient.get(`/admin/users/${id}`),
  
  create: (userData: Partial<User>): Promise<User> =>
    apiClient.post("/admin/users", userData),
  
  update: (id: number, userData: Partial<User>): Promise<User> =>
    apiClient.put(`/admin/users/${id}`, userData),
  
  delete: (id: number): Promise<void> =>
    apiClient.delete(`/admin/users/${id}`),
  
  toggleStatus: (id: number): Promise<User> =>
    apiClient.post(`/admin/users/${id}/toggle-status`),
};

export const newsApi = {
  getAll: (params?: { page?: number; limit?: number; search?: string; status?: string }): Promise<{
    data: {
      items: News[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
      };
    };
  }> =>
    apiClient.get(`/admin/news${params ? `?${new URLSearchParams(params as any).toString()}` : ""}`),
  
  getById: (id: number): Promise<News> =>
    apiClient.get(`/admin/news/${id}`),
  
  create: (newsData: Partial<News>): Promise<News> =>
    apiClient.post("/admin/news", newsData),
  
  update: (id: number, newsData: Partial<News>): Promise<News> =>
    apiClient.put(`/admin/news/${id}`, newsData),
  
  delete: (id: number): Promise<void> =>
    apiClient.delete(`/admin/news/${id}`),
  
  publish: (id: number): Promise<News> =>
    apiClient.post(`/admin/news/${id}/publish`),
  
  unpublish: (id: number): Promise<News> =>
    apiClient.post(`/admin/news/${id}/unpublish`),
};

export const postsApi = {
  getAll: (params?: { page?: number; limit?: number; search?: string; status?: string }): Promise<{
    data: {
      items: Post[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
      };
    };
  }> =>
    apiClient.get(`/admin/posts${params ? `?${new URLSearchParams(params as any).toString()}` : ""}`),
  
  getById: (id: number): Promise<Post> =>
    apiClient.get(`/admin/posts/${id}`),
  
  create: (postData: Partial<Post>): Promise<Post> =>
    apiClient.post("/admin/posts", postData),
  
  update: (id: number, postData: Partial<Post>): Promise<Post> =>
    apiClient.put(`/admin/posts/${id}`, postData),
  
  delete: (id: number): Promise<void> =>
    apiClient.delete(`/admin/posts/${id}`),
  
  publish: (id: number): Promise<Post> =>
    apiClient.post(`/admin/posts/${id}/publish`),
  
  unpublish: (id: number): Promise<Post> =>
    apiClient.post(`/admin/posts/${id}/unpublish`),
};

export const sessionsApi = {
  getAll: (params?: { page?: number; limit?: number; search?: string; status?: string }): Promise<{
    data: {
      items: Session[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
      };
    };
  }> => {
    const queryParams = new URLSearchParams();
    if (params?.search) queryParams.append('search', params.search);
    if (params?.status) queryParams.append('status', params.status);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    
    const queryString = queryParams.toString();
    return apiClient.get(`/admin/sessions${queryString ? `?${queryString}` : ''}`);
  },
  
  getAllByUser: (userId: number): Promise<{
    data: {
      items: Session[];
      pagination?: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
      };
    };
  }> =>
    apiClient.get(`/admin/users/${userId}/sessions`),
  
  getCount: (): Promise<{ data: { count: number; } }> =>
    apiClient.get('/admin/sessions/count'),
  
  revoke: (sessionId: number): Promise<void> =>
    apiClient.delete(`/admin/sessions/${sessionId}`),
};

export const settingsApi = {
  getAll: (): Promise<{
    data: {
      items: Setting[];
      pagination?: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
      };
    };
  }> =>
    apiClient.get("/admin/settings"),
  
  getByKey: (key: string): Promise<Setting> =>
    apiClient.get(`/admin/settings/${key}`),
  
  create: (settingData: Partial<Setting>): Promise<Setting> =>
    apiClient.post("/admin/settings", settingData),
  
  update: (key: string, settingData: Partial<Setting>): Promise<Setting> =>
    apiClient.put(`/admin/settings/${key}`, settingData),
  
  delete: (key: string): Promise<void> =>
    apiClient.delete(`/admin/settings/${key}`),
};

// Referrals API Types
export interface ReferralStats {
  referrerCount: number;
  totalReferralsCount: number;
}

export interface ReferralUser {
  userID: number;
  name: string;
  referralsCount: number;
}

export interface ReferredUser {
  userID: number;
  name: string;
  dateCreated: string;
  status: 'active' | 'inactive';
}

export interface PaginatedReferralUsers {
  items: ReferralUser[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface PaginatedReferredUsers {
  items: ReferredUser[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const dashboardApi = {
  getStats: (params?: { startDate?: string; endDate?: string }): Promise<{ 
    data: { 
      totalUsers: number; 
      totalPublishedNews: number; 
      totalPublishedPosts: number; 
      totalSessions: number; 
      dateRange: { startDate?: string; endDate?: string; }; 
    }; 
  }> => {
    const queryString = params ? `?${new URLSearchParams(params as any).toString()}` : "";
    return apiClient.get(`/admin/dashboard/stats${queryString}`);
  },
};

export const referralsApi = {
  getStats: (): Promise<{ data: ReferralStats }> =>
    apiClient.get('/admin/referrals/stats'),
  
  getUsers: (params?: { search?: string; page?: number; limit?: number }): Promise<{ data: PaginatedReferralUsers }> =>
    apiClient.get('/admin/referrals/users', { params }),
  
  getReferredUsers: (userIdOrCode: string | number, params?: { page?: number; limit?: number }): Promise<{ data: PaginatedReferredUsers }> =>
    apiClient.get(`/admin/referrals/users/${userIdOrCode}`, { params }),
};

// File Management Types
export interface UploadedFile {
  filePath: string;
  fileUrl: string;
  originalName: string;
  size: number;
  mimetype: string;
}

export interface FileUploadResponse {
  success: boolean;
  message: string;
  data: UploadedFile;
}

export interface FileDeleteResponse {
  success: boolean;
  message: string;
}

export const filesApi = {
  upload: (file: File, folder?: string): Promise<FileUploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    if (folder) {
      formData.append('folder', folder);
    }
    return apiClient.upload('/admin/files/upload', formData);
  },

  uploadMultiple: (files: File[], folder?: string): Promise<{
    success: boolean;
    message: string;
    data: UploadedFile[];
  }> => {
    const formData = new FormData();
    files.forEach(file => {
      formData.append('files', file);
    });
    if (folder) {
      formData.append('folder', folder);
    }
    return apiClient.upload('/admin/files/upload-multiple', formData);
  },

  delete: (filePath: string): Promise<FileDeleteResponse> =>
    apiClient.delete(`/admin/files/delete/${encodeURIComponent(filePath)}`),

  getUrl: (filePath: string): Promise<{
    success: boolean;
    message: string;
    data: {
      filePath: string;
      fileUrl: string;
    };
  }> =>
    apiClient.get(`/admin/files/url/${encodeURIComponent(filePath)}`),
};

export const eventsApi = {
  // Admin endpoints
  getAll: (params?: { page?: number; limit?: number; search?: string; status?: string; category?: string; createdBy?: number }): Promise<{
    data: {
      items: Event[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
      };
    };
  }> =>
    apiClient.get("/admin/events", { params }),
  
  getById: (id: number): Promise<{ data: { event: Event } }> =>
    apiClient.get(`/admin/events/${id}`),
  
  create: (eventData: Omit<Event, 'id' | 'createdAt' | 'updatedAt' | 'createdBy' | 'publishedAt'>): Promise<{ data: { event: Event } }> =>
    apiClient.post("/admin/events", eventData),
  
  update: (id: number, eventData: Partial<Omit<Event, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>>): Promise<{ data: { event: Event } }> =>
    apiClient.put(`/admin/events/${id}`, eventData),
  
  delete: (id: number): Promise<{ data: { message: string } }> =>
    apiClient.delete(`/admin/events/${id}`),
  
  publish: (id: number): Promise<{ data: { event: Event } }> =>
    apiClient.put(`/admin/events/${id}/publish`, {}),
  
  unpublish: (id: number): Promise<{ data: { event: Event } }> =>
    apiClient.put(`/admin/events/${id}/unpublish`, {}),

  getRegistrations: (id: number, params?: { page?: number; limit?: number }): Promise<{
    data: {
      registrations: EventRegistration[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
      };
    };
  }> =>
    apiClient.get(`/admin/events/${id}/registrations`, { params }),

  registerUser: (eventId: number, userId: number): Promise<{ data: { registration: EventRegistration } }> =>
    apiClient.post(`/admin/events/${eventId}/register`, { userId }),

  unregisterUser: (eventId: number, userId: number): Promise<void> =>
    apiClient.delete(`/admin/events/${eventId}/unregister`),

  // Public endpoints
  getPublicEvents: (params?: { page?: number; limit?: number; status?: string; category?: string; search?: string }): Promise<{
    data: {
      items: Event[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
      };
    };
  }> =>
    apiClient.get("/events", { params }),

  getUpcomingEvents: (limit?: number): Promise<{ data: { events: Event[] } }> =>
    apiClient.get("/events/upcoming", { params: { limit } }),

  getEventById: (id: number): Promise<{ data: { event: Event } }> =>
    apiClient.get(`/events/${id}`),

  registerForEvent: (eventId: number): Promise<{ data: { registration: EventRegistration } }> =>
    apiClient.post(`/events/${eventId}/register`),

  unregisterFromEvent: (eventId: number): Promise<void> =>
    apiClient.delete(`/events/${eventId}/unregister`),

  getRegistrationStatus: (eventId: number): Promise<{ data: { isRegistered: boolean } }> =>
    apiClient.get(`/events/${eventId}/registration-status`),

  getMyRegistrations: (): Promise<{ data: { registrations: EventRegistration[] } }> =>
    apiClient.get("/events/my-registrations"),
};