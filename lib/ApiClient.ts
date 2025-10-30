// lib/apiClient.ts

import { API_URL } from '@/lib/constants/api-url';

export const apiClient = async (
  endpoint: string,
  options: RequestInit = {}
) => {
  const url = `${API_URL}${endpoint}`;

  const defaultHeaders = {
    'Content-Type': 'application/json',
  };

  const finalOptions = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
    credentials: 'include' as RequestCredentials,
  };

  const response = await fetch(url, finalOptions);

  // 204 No Content (ex: logout)
  if (response.status === 204) {
    return null;
  }

  // 에러 처리
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const error: any = new Error(
      errorData.message || `HTTP error! status: ${response.status}`
    );
    error.status = response.status;
    throw error;
  }

  // ==================== ⬇️ 여기부터 수정 ⬇️ ====================

  // 응답 본문을 텍스트로 우선 읽어옵니다.
  const text = await response.text();

  if (text.length === 0) {
    // 200 OK 또는 201 Created 이지만 본문이 비어있는 경우
    // (ex: login, createGuild, joinGuild 등)
    return null; // 성공으로 간주하고 null 반환
  }

  try {
    // 텍스트가 비어있지 않으면 JSON 파싱 시도
    // (ex: register, getMyGuild 등)
    return JSON.parse(text);
  } catch (error) {
    // 텍스트가 있긴 한데 JSON 형식이 아닌 경우 (예: HTML 에러 페이지)
    console.error("Failed to parse JSON response:", text);
    throw new Error("서버로부터 유효하지 않은 응답을 받았습니다.");
  }
  // ==================== ⬆️ 여기까지 수정 ⬆️ ====================
};