// app/register/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiClient } from '@/lib/ApiClient';

export default function RegisterPage() {
  const [testId, setTestId] = useState('');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');

    try {
      // 백엔드의 CreateUserDto에 맞춰 전송
      await apiClient('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ testId, nickname, password }),
      });

      setMessage('회원가입 성공! 2초 후 로그인 페이지로 이동합니다.');
      setTimeout(() => {
        router.push('/login');
      }, 2000);

    } catch (error: any) {
      setMessage(`회원가입 실패: ${error.message}`);
    }
  };

  return (
    <div>
      <h1>회원가입</h1>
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
          <label>닉네임: </label>
          <input
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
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
        <button type="submit">가입하기</button>
      </form>
      {message && <p>{message}</p>}
      <p>
        이미 계정이 있나요? <Link href="/login">로그인</Link>
      </p>
    </div>
  );
}