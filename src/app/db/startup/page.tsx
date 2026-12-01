import type { Metadata } from "next";
import DbClient from "../DbClient";

/** 창업·가맹 모집 업종 특화 판. 공통 판(/db)과 같은 프레임에 문구만 다르다. */
export const metadata: Metadata = {
  title: "창업 DB 마케팅 전문팀, 픽셀페이지",
  description: "창업 문의가 끊이지 않는 브랜드엔 공통점이 있습니다. 창업·가맹 모집 업종에 특화된 DB 마케팅 전문팀.",
  robots: { index: false, follow: false, nocache: true },
  alternates: { canonical: null },
  openGraph: { title: "창업 DB 마케팅 전문팀, 픽셀페이지", description: "창업 문의가 끊이지 않는 브랜드엔 공통점이 있습니다. 창업 DB 마케팅을 제대로 한다는 것.", url: "https://pixelpage.co.kr/db/startup", siteName: "픽셀페이지", locale: "ko_KR", type: "website" },
};

export default function Page() {
  return <DbClient variant="startup" />;
}
