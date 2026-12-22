// 뷰어 편집 상한(서버·브라우저 공용, 의존성 없음).
// maxJsonChars: 편집기 JSON(캔버스·덧그림 객체) 상한. maxRequestChars: 요청 본문 상한(앱 proxy 가 10MB 넘는 본문을 잘라 읽는다)
export const EDIT_LIMITS = { maxBytes: 5 * 1024 * 1024, maxJsonChars: 2_000_000, maxRequestChars: 9_500_000 } as const;

// 웹툰 패널의 가로÷세로 비율: 인스타그램 게시물 허용 범위(4:5~1.91:1)
export const PANEL_RATIO = { min: 4 / 5, max: 1.91 } as const;
export const panelHeightRange = (width: number) => ({ min: Math.ceil(width / PANEL_RATIO.max), max: Math.floor(width / PANEL_RATIO.min) });
export function panelHeightError(width: number, height: number): string | null {
  const { min, max } = panelHeightRange(width);
  return height < min || height > max ? `패널 높이 ${height}px 이 인스타그램 허용 범위 ${min}~${max}px(비율 4:5~1.91:1) 밖입니다.` : null;
}
