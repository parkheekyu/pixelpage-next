import type { Metadata } from "next";
import DbClient from "./DbClient";

/** 현재 창업·가맹 모집 업종 특화 판으로 노출한다. 공통 판으로 되돌리려면 variant 를 빼고 문구를 "DB 마케팅"으로 바꾼다. */
export const metadata: Metadata = {
  title: "창업 DB 마케팅 전문팀, 픽셀페이지",
  description: "창업 문의가 끊이지 않는 브랜드엔 공통점이 있습니다. 창업·가맹 모집 업종에 특화된 DB 마케팅 전문팀.",
  robots: { index: false, follow: false, nocache: true },
  alternates: { canonical: null },
  openGraph: { title: "창업 DB 마케팅 전문팀, 픽셀페이지", description: "창업 문의가 끊이지 않는 브랜드엔 공통점이 있습니다. 창업 DB 마케팅을 제대로 한다는 것.", url: "https://pixelpage.co.kr/db", siteName: "픽셀페이지", locale: "ko_KR", type: "website" },
};

export default function Page() {
  return <DbClient variant="startup" />;
}
