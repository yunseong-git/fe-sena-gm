'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useUser } from '@/context/UserContext'; // 1. UserContext (가정)
import { apiClient } from '@/lib/ApiClient';
import Modal from '@/components/common/modal';

export default function MyPage() {
  const { user, setUser, isLoading } = useUser(); // Context에서 유저 정보와 갱신 함수를 가져옴
  const router = useRouter();

  // 모달 상태 관리 ('create', 'join', null)
  const [modalContent, setModalContent] = useState<null | 'create' | 'join'>(null);

  // 폼 상태 관리
  const [guildName, setGuildName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    // 1. 로딩이 끝났는지 확인
    if (!isLoading) {
      // 2. 로딩이 끝났는데 유저 정보가 없으면 (로그인 안 됨)
      if (!user) {
        // 3. 이 때 페이지를 이동시킵니다.
        router.push('/login');
      }
    }
    // isLoading, user, router가 변경될 때마다 이 로직을 재실행합니다.
  }, [isLoading, user, router]);


  // 1-1. 길드 창설 API (백엔드가 newPayload 반환 가정)
  const handleCreateGuild = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    try {
      const newPayload = await apiClient('/guild/public/create', {
        method: 'POST',
        body: JSON.stringify({ name: guildName }),
      });
      setUser(newPayload); // ❗ 전역 상태 갱신
      setModalContent(null); // 모달 닫기
      router.push('/guild'); // 길드 라운지로 이동
    } catch (error: any) {
      setMessage(`길드 생성 실패: ${error.message}`);
    }
  };

  // 1-2. 길드 가입 API (백엔드가 newPayload 반환 가정)
  const handleJoinGuild = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    try {
      const newPayload = await apiClient('/guild/public/join', {
        method: 'POST',
        body: JSON.stringify({ code: joinCode }),
      });
      setUser(newPayload); // ❗ 전역 상태 갱신
      setModalContent(null); // 모달 닫기
      router.push('/guild'); // 길드 라운지로 이동
    } catch (error: any) {
      setMessage(`길드 가입 실패: ${error.message}`);
    }
  };


  if (isLoading) return <div>로딩 중...</div>;
  if (!user) {
    router.push('/login'); // 비로그인 시 튕겨내기
    return null;
  }

  // --- 렌더링 ---
  return (
    <div className="mypage-container">
      {/* 0. 최상단 중앙 헤더 */}
      <header className="main-header">
        <h1>
          <span>S</span>ena <span>G</span>uild<span>M</span>anager
        </h1>
      </header>

      <main className="main-content">
        {/* 1. 환영 메시지 */}
        <div className="welcome-message">
          환영합니다 {user.nickname}#{user.tag} 님
        </div>

        {/* 2. <state별> 분기 처리 */}
        <div className="guild-actions">
          {user.guildId ? (
            // 2-2. 길드 ID가 있을 때
            <Link href="/guild" className="btn btn-primary">
              길드 라운지
            </Link>
          ) : (
            // 2-1. 길드 ID가 없을 때
            <>
              <button
                className="btn btn-secondary"
                onClick={() => setModalContent('create')}>
                길드 창설
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => setModalContent('join')}>
                길드 가입
              </button>
            </>
          )}
        </div>
      </main>

      {/* 3. 최하단 공통 버튼 */}
      <footer className="main-footer">
        <Link href="/power" className="btn btn-default">
          내 전투력
        </Link>
      </footer>

      {/* --- 모달 --- */}
      {modalContent && (
        <Modal onClose={() => setModalContent(null)}>
          {/* 모달 컨텐츠 분기 */}

          {modalContent === 'create' && (
            <form onSubmit={handleCreateGuild}>
              <h2>길드 창설</h2>
              <input
                type="text"
                value={guildName}
                onChange={(e) => setGuildName(e.target.value)}
                placeholder="길드 이름을 입력하세요"
                required
              />
              <button type="submit" className="btn btn-primary">창설하기</button>
            </form>
          )}

          {modalContent === 'join' && (
            <form onSubmit={handleJoinGuild}>
              <h2>길드 가입</h2>
              <input
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                placeholder="초대 코드를 입력하세요"
                required
              />
              <button type="submit" className="btn btn-primary">가입하기</button>
            </form>
          )}

          {message && <p className="error-message">{message}</p>}
        </Modal>
      )}
    </div>
  );
}