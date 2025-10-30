'use client';

import React, { createContext, useContext, useState, useEffect, SetStateAction } from 'react';
import { apiClient } from '@/lib/ApiClient'; // 1. apiClient 임포트

// 2. 백엔드의 UserPayload (jwt.strategy.ts)와 일치하는 타입 정의
interface User {
  id: string;
  nickname: string; // me/page.tsx에서 사용
  tag: string;      // me/page.tsx에서 사용
  userRole: string;
  guildId: string | null;
  guildRole: string | null;
}

// 3. Context가 제공할 값들의 타입 정의
interface UserContextType {
  user: User | null;
  setUser: React.Dispatch<SetStateAction<User | null>>; // 수동 갱신을 위해 setUser 노출
  isLoading: boolean;
}

// 4. Context 생성 (기본값은 undefined)
const UserContext = createContext<UserContextType | undefined>(undefined);

// 5. 앱 전체를 감싸줄 Provider 컴포넌트
export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true); // 앱 첫 로드 시 로딩 상태

  useEffect(() => {
    // 6. 앱이 처음 마운트될 때 1회 실행
    const fetchUser = async () => {
      try {
        const userData = await apiClient('/auth/me');
        setUser(userData);
      } catch (error) {
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, []); // 빈 배열: 컴포넌트 마운트 시 1회만 실행

  // 10. 하위 컴포넌트에 user, setUser, isLoading 상태를 제공
  const value = {
    user,
    setUser,
    isLoading,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

// 11. 다른 컴포넌트에서 Context를 쉽게 사용하기 위한 커스텀 Hook
export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    // 12. Provider로 감싸지 않았을 때 에러 발생
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};