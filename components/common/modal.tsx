// components/common/Modal.tsx
'use client';

import React from 'react';

// Modal 컴포넌트는 '보여줄 내용(children)'과 '닫기 함수(onClose)'만 받습니다.
export default function Modal({ children, onClose }: { children: React.ReactNode; onClose: () => void; }) {
  return (
    // 1. 모달 배경 (어둡게)
    <div className="modal-backdrop" onClick={onClose}>

      {/* 2. 모달 컨텐츠 (하얀 박스) */}
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()} // 이벤트 전파 중단
      >
        {/* 3. 닫기 버튼 */}
        <button className="modal-close" onClick={onClose}>X</button>

        {/* 4. 실제 내용 (자식 컴포넌트) */}
        {children}
      </div>
    </div>
  );
}