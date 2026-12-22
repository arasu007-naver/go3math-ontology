// 개념 검색 결과에 붙일 단원 이름 필드. 값이 없으면 필드를 생략한다.
export function unitNameField(unitName: string | null | undefined): { unitName?: string } {
  return unitName ? { unitName } : {};
}
