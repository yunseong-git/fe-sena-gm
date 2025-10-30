// app/guild/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/ApiClient'; // apiClient 경로 확인
import Link from 'next/link';

// 백엔드 스키마를 기반으로 한 간단한 타입
interface Guild {
  _id: string;
  name: string;
  master: string;
  // ...
}

export default function GuildPage() {
  const [guild, setGuild] = useState<Guild | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [showForms, setShowForms] = useState(false); // 길드 없을 때 폼 표시
  const router = useRouter();

  // 폼 입력용 state
  const [guildName, setGuildName] = useState(''); // 길드 생성용
  const [joinCode, setJoinCode] = useState(''); // 길드 가입용

  // 1. 내 길드 정보 가져오기 (GET /guild)
  const fetchMyGuild = async () => {
    setLoading(true);
    setMessage('');
    setShowForms(false);
    try {
      const data = await apiClient('/guild');
      setGuild(data);
    } catch (error: any) {
      if (error.status === 401) {
        // 401: 인증 실패 (로그인 안 됨)
        setMessage('로그인이 필요합니다. 로그인 페이지로 이동합니다.');
        router.push('/login');
      } else if (error.status === 403 || error.status === 404) {
        // 403: GuildGuard 실패 (길드 없음)
        setMessage('가입한 길드가 없습니다. 길드를 생성하거나 가입하세요.');
        setShowForms(true);
      } else {
        // 기타 에러
        setMessage(`길드 정보 로딩 실패: ${error.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  // 페이지 로드 시 내 길드 정보 조회
  useEffect(() => {
    fetchMyGuild();
  }, [router]);

  // 2. 길드 생성 (POST /guild/public/create)
  const handleCreateGuild = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    try {
      await apiClient('/guild/public/create', {
        method: 'POST',
        body: JSON.stringify({ name: guildName }),
      });
      setMessage('길드 생성 성공!');
      await fetchMyGuild(); // 길드 정보 새로고침
      setGuildName('');
    } catch (error: any) {
      setMessage(`길드 생성 에러: ${error.message}`);
    }
  };

  // 3. 길드 가입 (POST /guild/public/join)
  const handleJoinGuild = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    try {
      await apiClient('/guild/public/join', {
        method: 'POST',
        body: JSON.stringify({ code: joinCode }),
      });
      setMessage('길드 가입 성공!');
      await fetchMyGuild(); // 길드 정보 새로고침
      setJoinCode('');
    } catch (error: any) {
      setMessage(`길드 가입 에러: ${error.message}`);
    }
  };

  if (loading) {
    return <div>길드 정보 로딩 중...</div>;
  }

  return (
    <div>
      <Link href="/me">
        <button>내 정보로 돌아가기</button>
      </Link>
      <h1>길드 페이지</h1>
      {message && <p>{message}</p>}

      <hr />

      {guild && (
        // 길드가 있는 경우
        <div>
          <h2>내 길드: {guild.name}</h2>
          <p>길드 마스터 ID: {guild.master}</p>
          {/* 여기에 길드 멤버 조회 등 추가 기능 구현 */}
        </div>
      )}

      {showForms && (
        // 길드가 없는 경우 (GuildGuard에 의해 403 반환 시)
        <div>
          <form onSubmit={handleCreateGuild}>
            <h3>길드 생성하기</h3>
            <input
              type="text"
              placeholder="길드 이름"
              value={guildName}
              onChange={(e) => setGuildName(e.target.value)}
            />
            <button type="submit">생성</button>
          </form>

          <hr />

          <form onSubmit={handleJoinGuild}>
            <h3>길드 가입하기</h3>
            <input
              type="text"
              placeholder="초대 코드"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value)}
            />
            <button type="submit">가입</button>
          </form>
        </div>
      )}
    </div>
  );
}