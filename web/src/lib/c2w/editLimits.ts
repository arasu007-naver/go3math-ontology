// 뷰어 편집 상한(서버·브라우저 공용, 의존성 없음).
// maxJsonChars: 편집기 JSON(캔버스·덧그림 객체) 상한. maxRequestChars: 요청 본문 상한(앱 proxy 가 10MB 넘는 본문을 잘라 읽는다)
export const EDIT_LIMITS = { minHeight: 200, maxHeight: 2000, maxBytes: 5 * 1024 * 1024, maxJsonChars: 2_000_000, maxRequestChars: 9_500_000 } as const;
