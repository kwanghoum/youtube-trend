# YouTube Trend Radar

개인용 YouTube 트렌드 리서치 SPA입니다. Vite, React, TypeScript, Recharts로 구현되어 GitHub Pages에 정적 배포할 수 있습니다.

## 실행

```bash
npm install
npm run dev
```

## 테스트/빌드

```bash
npm test
npm run build
```

## GitHub Pages 배포

`package.json`의 `homepage`에서 `USERNAME`과 repository 이름을 실제 값으로 바꾼 뒤 실행합니다.

```bash
npm run deploy
```

## API Key 보안

이 앱은 순수 프론트엔드 앱이라 YouTube API Key가 브라우저에 저장되고 요청에도 노출됩니다. Google Cloud Console에서 HTTP referrer 제한과 quota 제한을 반드시 설정하세요.
