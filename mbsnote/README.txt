MB's Note 웹사이트 — 사용 방법
================================

[폴더 구성]
index.html        홈 (첫 화면, 오늘의 샘플, 소개, 응원)
note.html         오늘의 노트 (날짜별 표현 목록 + 지난 노트)
assets/style.css  디자인
assets/app.js     구글 시트를 읽어오는 코드 (시트 주소는 여기 맨 위에 있음)


[1] 사이트 올리기 (Netlify, 무료)
1. https://app.netlify.com/drop 에 접속해 가입/로그인
2. 이 mbsnote 폴더를 통째로 화면에 끌어다 놓기
3. 잠시 후 https://무작위이름.netlify.app 주소가 생김
4. Site configuration > Change site name 에서 mbsnote 처럼 이름 변경
   → https://mbsnote.netlify.app
* 파일을 고친 뒤에는 Deploys 탭에서 폴더를 다시 끌어다 놓으면 업데이트됩니다.


[2] 매일 노트 올리기
구글 시트 notes 탭에 한 줄씩 추가하면 끝. (사이트 반영까지 최대 5분 정도)

열 이름(1행)은 아래와 같아야 합니다:
date | no | expression | meaning | easy | sentence | highlight | type | source | tag | publish | memo

- date      2026-11-27 형식
- no        그날 안에서의 순서 (1, 2, 3…)
- highlight sentence 안에서 빨간색으로 강조할 부분 (문장에 글자 그대로 있어야 함)
- type      기사 / 예문
- publish   N 이면 사이트에 안 보임
- memo      사이트에 안 나감 (단, 게시된 시트는 누구나 볼 수 있으니 비밀 내용은 적지 마세요)

가장 최근 날짜가 '오늘의 노트'가 되고, 이전 날짜는 '지난 노트'에 자동으로 쌓입니다.


[3] 시트가 안 불러와질 때
- 시트 > 파일 > 공유 > 웹에 게시 에서 'notes' 시트, '쉼표로 구분된 값(.csv)' 로 게시했는지 확인
- notes 가 첫 번째 탭이 아니면, 게시 화면에 나온 csv 주소를 복사해
  assets/app.js 맨 위 SHEET_CSV_URL 에 붙여넣기


