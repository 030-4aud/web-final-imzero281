# 옷씨
<!-- TODO README: 맨 위 제목(사이트 이름), 아래 목록과 표를 내 사이트에 맞게 채우기 -->
- 한 줄 소개 : 현재 기온과 강수확률을 보여 주고, 내 체질(추위·더위)과 일교차를 반영해 입을 옷을 추천하는 페이지를 친구들에게
- 만든 사람 : 이찬미(imzero281)
- 사이트 주소 : https://imzero281.github.io/web-final/
- 저장소 주소 : https://github.com/imzero281/web-final
- Velog 글 : https://velog.io/@imzero281/...
- 키 관리 : 키는 keys.js에 적어 저장소에 함께 올립니다(공개). 브라우저가 부르는 키는 어떻게 해도 배포 사이트에서 보이므로 무료 교육용 키만 씁니다.

## 페이지
| 페이지 | 파일 | 보여 주는 것 |
|---|---|---|
| 보드 | index.html, board.js, board.css | TMDB 상영 중 영화 20편(포스터, 평점), 검색, 정렬, 찜 |
| 박스오피스 | boxoffice.html, boxoffice.js, boxoffice.css | 어제 박스오피스 순위 10위와 포스터|
| 상세 | detail.html, detail.js, detail.css | 영화 한 편의 개봉일, 평점, 장르, 상영시간, 줄거리 |
| 플러스원 | pages/imzero281/ | 서울의 오늘 기온과 일교차, 옷차림 추천 |

## 사용 API
| API | 제공기관 | 대표 요청 주소(키 자리는 KEY) | 키 이름 | 쓰는 페이지 |
|---|---|---|---|---|
| TMDB | TMDB(The Movie Database) | https://api.themoviedb.org/3/movie/now_playing?api_key=KEY&language=ko-KR&region=KR | TMDB_KEY | 보드, 상세, 박스오피스(포스터) |
| KOBIS | 영화진흥위원회 | https://www.kobis.or.kr/kobisopenapi/webservice/rest/boxoffice/searchDailyBoxOfficeList.json?key=KEY&targetDt=YYYYMMDD | KOBIS_KEY | 박스오피스 |
| (플러스원 API) | 공공데이터포털 | https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0/getVilageFcst?serviceKey=KEY&base_date=YYYYMMDD&base_time=HHMM&nx=60&ny=127&numOfRows=1000&dataType=JSON | DATA_GO_KR_KEY | 플러스원 |

## 기능 확인표
| 기능 | 상태(완성, 일부, 없음) | 시연 방법 |
|---|---|---|
| 1 TMDB 실시간 목록 | 완성 | 상영 중 영화 20편이 포스터, 평점과 함께 나옴 |
| 2 요청을 바꾸는 검색 | 완성 | 검색창에 제목 입력 후 Enter -> 해당 영화 출력. 없는 제목은 "조건에 맞는 영화가 없습니다" 출력 |
| 3 정렬 2가지 | 완성 | 정렬 상자에서 평점순, 최신 개봉순, 제목 가나다순 선택하면 순서가 바뀜 |
| 4 상세 두 번째 호출(목록에 없던 정보 2개) | 완성 | 보드에서 카드 클릭하면 상세 페이지에 개봉일, 평점, 장르, 상영시간, 줄거리 출력 |
| 5 찜과 찜 모두 지우기 | 완성 | ♥ 클릭하면 색이 바뀌고 찜 개수가 올라가고, 새로고침해도 유지됨. "찜 모두 지우기" 누르면 0편으로 바뀜|
| 6 KOBIS 박스오피스 + TMDB 영화 포스터 매칭 | 완성 |  메뉴 박스오피스 누르면 어제 10편의 순위와 관객 수, 포스터(못 찾은 영화는 제목 첫 글자 대체 표시) 출력|
| 플러스원 페이지(키가 필요한 API) | | |
| 도전 과제(했다면 이름) | 없음 | |

## 주고받은 페이지
보낸 PR(아웃바운드: 내 플러스원을 받아 간 사람)

| 받아 간 사람 아이디 | PR 링크 |
|---|---|
| | |

받은 PR(인바운드: 내 사이트 메뉴에 단 동료 페이지)

| 보낸 사람 아이디 | 페이지 이름 | PR 링크 |
|---|---|---|
| | | |

## 첫 사용자 의견과 고친 것
- 받은 의견 3줄 :
- 고친 것 1개 :

## 생성형 AI 사용 내역 (없으면 "없음")
- 날짜, 질문 요지, 답변 요약, 채택 여부, 관련 파일 : 12/30, 스타터 파일을 복사해 넣었는데 커밋이 안되는 문제에 대해 질문, 채택, web-final-starter