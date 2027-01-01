// 테스트용 next/navigation 스텁. globalThis.__refreshCalls 로 router.refresh 호출을 센다.
const g = globalThis as { __refreshCalls?: number };
const router = {
  refresh: () => {
    g.__refreshCalls = (g.__refreshCalls ?? 0) + 1;
  },
  push: () => {},
  replace: () => {},
};
export const useRouter = () => router;
export const usePathname = () => "/legacy2ontology";
export const useSearchParams = () => new URLSearchParams();
