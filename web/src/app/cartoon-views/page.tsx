import { Suspense } from "react";
import AppHeader from "@/components/AppHeader";
import CartoonViewsClient from "@/components/md2cartoon/CartoonViewsClient";

// 게시된 md 카툰 목록·보기·수정(로그인은 proxy 가 확인한다)
export default function CartoonViewsPage() {
  return (
    <>
      <AppHeader subtitle="MD 카툰 · 목록" />
      <Suspense fallback={null}>
        <CartoonViewsClient />
      </Suspense>
    </>
  );
}
