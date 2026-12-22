import { Suspense } from "react";
import AppHeader from "@/components/AppHeader";
import CartoonClient from "@/components/cartoon/CartoonClient";

// 게시된 개념 웹툰·MD 카툰 통합 목록·보기·수정(로그인은 proxy 가 확인한다)
export default function CartoonPage() {
  return (
    <>
      <AppHeader subtitle="카툰 · 게시물" />
      <Suspense fallback={null}>
        <CartoonClient />
      </Suspense>
    </>
  );
}
