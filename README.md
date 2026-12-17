# 끌림픽 (KKEULLIM PICK)

일상에서 바로 쓰는 무료 웹 도구 · 절세 계산기 · 일자리·지원금 정보 허브.
정적 HTML/CSS/JS 사이트로, 빌드 도구 없이 GitHub Pages에서 그대로 서빙됩니다.

## 구성

```
index.html                     홈
tools/                         웹 도구 허브
  image-converter/             이미지 포맷 변환 (PNG·JPG·WebP)
  image-compressor/            이미지 용량 줄이기·리사이저
  qr-generator/                QR 코드 생성
  text-counter/                글자수 세기
money/                         절세·금융 허브
  year-end-tax/                2026 연말정산·고향사랑기부제 절세 계산기
  salary/                      월급 실수령액·프리랜서 3.3%
jobs/                          일자리·지원금 허브
  national-employment-support/ 국민취업지원제도·구직촉진수당
  naeil-baeum-card/            국민내일배움카드
  senior-public-jobs/          중장년·시니어·주부 공공일자리
about/ privacy/ terms/ contact/  필수 페이지
assets/css/style.css           디자인 시스템 (라이트 테마, Pretendard)
assets/js/                     도구·계산기 스크립트
ads.txt robots.txt sitemap.xml  애드센스·검색 기술 파일
```

## 원칙

- 모든 도구는 브라우저 안에서만 동작합니다. 파일과 입력값은 서버로 전송되지 않습니다.
- 내부 링크는 상대경로라 서브패스(`/kkeullimpick/`)와 루트 도메인(`kkeullimpick.com`) 양쪽에서 동작합니다.
- 계산 결과는 참고용 추정치이며, 실제 금액은 공식 신고·정산으로 확정됩니다.

## 문의

audwls4h@gmail.com
