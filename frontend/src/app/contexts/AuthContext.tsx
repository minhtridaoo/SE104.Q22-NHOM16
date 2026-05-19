import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { apiFetch } from '../../../utils/api';
import type { User, LoginResponse } from '../../../types';

interface AuthContextType {
  user: User | null;
  login: (tenDangNhap: string, matKhau: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check local storage for existing session
    const storedUser = localStorage.getItem('agency_management_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem('agency_management_user');
      }
    }
    setLoading(false);
  }, []);

  const login = async (tenDangNhap: string, matKhau: string) => {
    // Gọi API đăng nhập thật từ Backend
    const res = await apiFetch<LoginResponse>('/auth/dangnhap', {
      method: 'POST',
      body: JSON.stringify({ tenDangNhap, matKhau })
    });

    const newUser: User = {
      id: res.thongTinUser.id,
      username: res.thongTinUser.ten,
      role: res.thongTinUser.quyen as 'ADMIN' | 'USER',
      token: res.token
    };
    
    setUser(newUser);
    localStorage.setItem('agency_management_user', JSON.stringify(newUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('agency_management_user');
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50">Đang tải...</div>;
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
