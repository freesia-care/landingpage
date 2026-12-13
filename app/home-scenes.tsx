'use client';

import Image from 'next/image';
import { useState } from 'react';
import { Icon } from './brand';

const scenes = [
  {
    image: '/walk.webp', alt: '햇살이 비치는 숲길을 팔짱 끼고 걷는 모녀의 AI 연출 이미지',
    title: ['나의 하루가', '나답게 이어지도록'],
    copy: '충북 음성에 새롭게 문을 여는 프리미엄 요양원, 프리지아',
  },
  {
    image: '/freesia-lounge-ai-v1.png', alt: '정원을 바라보는 라운지의 가상 이미지',
    title: ['혼자만의 여유도', '함께하는 기쁨도'],
    copy: '조용히 쉬고 싶은 오후와 가족이 찾아오는 주말을 함께 생각합니다.',
  },
  {
    image: '/bloom.webp', alt: '햇빛을 머금은 노란 프리지아의 AI 연출 이미지',
    title: ['작은 취향까지', '기억하는 돌봄'],
    copy: '좋아하는 꽃 한 송이처럼, 마음이 가는 것부터 여쭙겠습니다.',
  },
];

export default function HomeScenes() {
  const [index, setIndex] = useState(0);
  const scene = scenes[index];
  function move(step: number) {
    setIndex(current => (current + step + scenes.length) % scenes.length);
  }
  return <section className="scenes" aria-label="프리지아 요양원" aria-roledescription="슬라이드 쇼">
    {scenes.map(({image, alt}, i) => <Image key={image} src={image} alt={alt}
      className="scene-image" aria-hidden={i !== index} fill sizes="100vw" preload={i === 0}/>)}
    <div className="scene-copy" aria-live="polite" aria-atomic="true">
      <div key={index}>
        <h1>{scene.title[0]}<br/>{scene.title[1]}</h1>
        <p>{scene.copy}</p>
        {index === 1 && <small>AI로 표현한 공간 예시입니다. 실제 시설 사진은 촬영 후 공개합니다.</small>}
      </div>
    </div>
    <div className="scene-bar">
      <a href="#story"><span><Icon name="arrow"/></span>프리지아 소개</a>
      <div className="scene-controls">
        <span className="counter">0{index + 1}<i><b style={{width: ((index+1)/scenes.length)*100+'%'}}/></i>0{scenes.length}</span>
        <button type="button" aria-label="이전 장면" onClick={() => move(-1)}><Icon name="arrow"/></button>
        <button type="button" aria-label="다음 장면" onClick={() => move(1)}><Icon name="arrow"/></button>
      </div>
    </div>
  </section>;
}
