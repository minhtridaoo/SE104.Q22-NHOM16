const BASE_URL = import.meta.env.VITE_API_BASE_URL || `http://localhost:5000/api`;

export async function apiFetch<T = any>(endpoint: string, options?: RequestInit): Promise<T> {
    // Lấy token từ localStorage (nếu đã đăng nhập)
    const stored = localStorage.getItem('agency_management_user');
    const token = stored ? JSON.parse(stored).token : null;

    let response: Response;

    try {
        response = await fetch(`${BASE_URL}${endpoint}`, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...(token && { 'Authorization': `Bearer ${token}` }),
                ...options?.headers,
            },
        });
    } catch (networkError) {
        // Lỗi mạng: Backend chưa chạy hoặc không kết nối được
        throw new Error(
            '🔌 Không thể kết nối đến Server!\n' +
            'Hãy kiểm tra:\n' +
            '• Backend đã chạy chưa? (npm start tại thư mục backend)\n' +
            '• URL API có đúng không? (' + BASE_URL + ')'
        );
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        // Nếu token hết hạn (401), tự logout
        if (response.status === 401 && endpoint !== '/auth/dangnhap') {
            localStorage.removeItem('agency_management_user');
            window.location.href = '/login';
            throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
        }
        throw new Error(data.error || data.message || `Lỗi API: ${response.status}`);
    }

    return data;
}
