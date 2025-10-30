// app/login/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiClient } from '@/lib/ApiClient'; // apiClient 경로 확인

export default function LoginPage() {
  const [testId, setTestId] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');

    try {
      // 백엔드의 LoginDto에 맞춰 전송
      await apiClient('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ testId, password }),
      });

      // 백엔드가 httpOnly 쿠키를 설정해 줌
      setMessage('로그인 성공! 내 정보 페이지로 이동합니다.');
      router.push('/mypage'); // 요청한 '내 정보' 페이지로 이동

    } catch (error: any) {
      setMessage(`로그인 실패: ${error.message}`);
    }
  };

  return (
    <div>
      <h1>로그인</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label>아이디 (testId): </label>
          <input
            type="text"
            value={testId}
            onChange={(e) => setTestId(e.target.value)}
            required
          />
        </div>
        <div>
          <label>비밀번호: </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <button type="submit">로그인</button>
      </form>
      {message && <p>{message}</p>}
      <p>
        계정이 없나요? <Link href="/register">회원가입</Link>
      </p>
    </div>
  );
}