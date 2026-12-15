import { Nanum_Pen_Script } from "next/font/google";

// 노트 패널 손글씨(나눔손글씨 펜, OFL). next/font 가 빌드 때 받아 우리 서버에서 낸다(브라우저가 구글에 묻지 않음).
// 한글 글리프가 많아 미리 읽지 않는다(preload: false).
export const handwriting = Nanum_Pen_Script({ weight: "400", subsets: ["latin"], preload: false, display: "swap", variable: "--font-handwriting" });
