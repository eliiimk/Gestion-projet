const API_BASE_URL = "http://localhost:8000";

export class ApiError extends Error {
    status: number;
    details: string;

    constructor(status: number, message: string, details: string) {
        super(message);
        this.status = status;
        this.details = details;
        this.name = "ApiError";
    }
}

const getHeaders = (authRequired = true) => {
    const headers: Record<string, string> = {
        "Content-Type": "application/json",
    };
    
    if (authRequired) {
        const token = localStorage.getItem("token");
        if (token) {
            headers["Authorization"] = `Bearer ${token}`;
        }
    }
    
    return headers;
};

const handleResponse = async (response: Response) => {
    if (response.status === 204) {
        return null;
    }
    
    let data;
    try {
        data = await response.json();
    } catch (e) {
        data = null;
    }
    
    if (!response.ok) {
        const errorMessage = data?.detail || "Une erreur est survenue sur le serveur.";
        throw new ApiError(response.status, errorMessage, JSON.stringify(data));
    }
    
    return data;
};

export const apiClient = {
    auth: {
        async login(email: string, password: string): Promise<{ access_token: string; token_type: string }> {
            const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
                method: "POST",
                headers: getHeaders(false),
                body: JSON.stringify({ email, password }),
            });
            const data = await handleResponse(response);
            if (data?.access_token) {
                localStorage.setItem("token", data.access_token);
            }
            return data;
        },

        async register(email: string, password: string, name: string): Promise<any> {
            const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
                method: "POST",
                headers: getHeaders(false),
                body: JSON.stringify({ email, password, name }),
            });
            return handleResponse(response);
        },

        async me(): Promise<{ id: number; email: string; name: string }> {
            const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
                method: "GET",
                headers: getHeaders(true),
            });
            return handleResponse(response);
        },

        logout() {
            localStorage.removeItem("token");
        },

        isAuthenticated(): boolean {
            return !!localStorage.getItem("token");
        }
    },

    projects: {
        async list(): Promise<any[]> {
            const response = await fetch(`${API_BASE_URL}/api/projects`, {
                method: "GET",
                headers: getHeaders(true),
            });
            return handleResponse(response);
        },

        async get(projectId: number): Promise<any> {
            const response = await fetch(`${API_BASE_URL}/api/projects/${projectId}`, {
                method: "GET",
                headers: getHeaders(true),
            });
            return handleResponse(response);
        },

        async create(title: string, description: string): Promise<any> {
            const response = await fetch(`${API_BASE_URL}/api/projects`, {
                method: "POST",
                headers: getHeaders(true),
                body: JSON.stringify({ title, description }),
            });
            return handleResponse(response);
        },

        async update(projectId: number, title: string, description: string): Promise<any> {
            const response = await fetch(`${API_BASE_URL}/api/projects/${projectId}`, {
                method: "PUT",
                headers: getHeaders(true),
                body: JSON.stringify({ title, description }),
            });
            return handleResponse(response);
        },

        async delete(projectId: number): Promise<void> {
            const response = await fetch(`${API_BASE_URL}/api/projects/${projectId}`, {
                method: "DELETE",
                headers: getHeaders(true),
            });
            await handleResponse(response);
        },

        async addParticipant(projectId: number, email: string): Promise<any> {
            const response = await fetch(`${API_BASE_URL}/api/projects/${projectId}/participants`, {
                method: "POST",
                headers: getHeaders(true),
                body: JSON.stringify({ email }),
            });
            return handleResponse(response);
        },

        async getParticipants(projectId: number): Promise<any[]> {
            const response = await fetch(`${API_BASE_URL}/api/projects/${projectId}/participants`, {
                method: "GET",
                headers: getHeaders(true),
            });
            return handleResponse(response);
        }
    },

    tasks: {
        async list(projectId: number, status?: string): Promise<any[]> {
            let url = `${API_BASE_URL}/api/projects/${projectId}/tasks`;
            if (status) {
                url += `?status=${status}`;
            }
            const response = await fetch(url, {
                method: "GET",
                headers: getHeaders(true),
            });
            return handleResponse(response);
        },

        async create(projectId: number, title: string, description: string, status = "todo"): Promise<any> {
            const response = await fetch(`${API_BASE_URL}/api/projects/${projectId}/tasks`, {
                method: "POST",
                headers: getHeaders(true),
                body: JSON.stringify({ title, description, status }),
            });
            return handleResponse(response);
        },

        async update(taskId: number, data: { title?: string; description?: string; status?: string; assigned_user_id?: number | null }): Promise<any> {
            const response = await fetch(`${API_BASE_URL}/api/tasks/${taskId}`, {
                method: "PUT",
                headers: getHeaders(true),
                body: JSON.stringify(data),
            });
            return handleResponse(response);
        },

        async delete(taskId: number): Promise<void> {
            const response = await fetch(`${API_BASE_URL}/api/tasks/${taskId}`, {
                method: "DELETE",
                headers: getHeaders(true),
            });
            await handleResponse(response);
        }
    }
};
