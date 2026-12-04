/* 페이지: 플러스원(pages/imzero281/index.html)   만든 사람: 이찬미(imzero281)
   맡은 기능: 플러스원 페이지(쓰는 API: API 이름, 키 이름)
   수업 밖 문법: 없음(있으면 그 줄 위에 // 출처: 주석)
   생성형 AI 사용 기록: 없음 / 있으면 내 사이트 README.md의 생성형 AI 사용 내역에 */

// getRegion : 지역 코드 ⇒ 지역 이름과 기상청 격자 좌표(nx, ny) 객체
function getRegion(code) {
  if (code === "incheon") return { name: "인천", nx: "55", ny: "124" };
  if (code === "daejeon") return { name: "대전", nx: "67", ny: "100" };
  if (code === "daegu") return { name: "대구", nx: "89", ny: "90" };
  if (code === "busan") return { name: "부산", nx: "98", ny: "76" };
  if (code === "gwangju") return { name: "광주", nx: "58", ny: "74" };
  if (code === "ulsan") return { name: "울산", nx: "102", ny: "84" };
  if (code === "jeju") return { name: "제주", nx: "52", ny: "38" };
  return { name: "서울", nx: "60", ny: "127" };
}

// dateText : 날짜 ⇒ "YYYYMMDD" 글자(기상청 base_date 모양)
function dateText(d) {
  const month = ("0" + (d.getMonth() + 1)).slice(-2);   // 출처: MDN Date.getMonth
  const day = ("0" + d.getDate()).slice(-2);
  return "" + d.getFullYear() + month + day;
}

// recommendOutfit : 기온(도) ⇒ 옷차림 글자
function recommendOutfit(temp) {
  if (temp >= 28) return "민소매 + 반바지";
  if (temp >= 23) return "반팔 + 얇은 바지";
  if (temp >= 17) return "얇은 가디건 + 긴바지";
  if (temp >= 12) return "맨투맨 + 얇은 외투";
  if (temp >= 5) return "코트 + 니트";
  return "패딩 + 목도리";
}

// app.js : 키가 필요한 API를 불러와 결과 칸에 넣기(4단계). 주석을 따라 여러분이 채웁니다
async function loadPlusOne() {
  const result = document.getElementById("result");
  const key = getKey("DATA_GO_KR_KEY");   // 내 폴더 keys.js의 키(내 API의 키 이름으로 바꿈. 대문자와 밑줄, _KEY로 끝냄)
  if (key === "") {
    setState(result, "error", "이 폴더의 keys.js에 DATA_GO_KR_KEY가 없습니다");
    return;
  }
  setState(result, "loading", "불러오는 중입니다.");
  try {
    // 1. 주소 조립: 선택한 지역의 좌표를 넣음(새벽 6시 전에는 어제 23시 예보)
    const region = getRegion(document.getElementById("region").value);
    const now = new Date();   // 출처: MDN Date
    let baseDate = dateText(now);
    let baseTime = "0500";
    if (now.getHours() < 6) {
      baseDate = yesterday();
      baseTime = "2300";
    }
    const url = "https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0/getVilageFcst?serviceKey=" + key +
      "&base_date=" + baseDate + "&base_time=" + baseTime +
      "&nx=" + region.nx + "&ny=" + region.ny + "&numOfRows=1000&dataType=JSON";

    // 2. 불러오기
    const data = await fetchJSON(url);

    // 3. 응답 경로: data.response.body.items.item
    if (data.response.header.resultCode !== "00") {
      setState(result, "error", "기상청 응답 오류(" + data.response.header.resultMsg + ")");
      return;
    }
    const items = data.response.body.items.item;

    // 4. 화면에 넣기: 현재 기온, 오늘 최저/최고(TMP), 강수확률(POP)의 최대
    const today = dateText(now);
    let hour = String(now.getHours());   // "9"처럼 글자로 바꿈
    if (hour.length === 1) {
      hour = "0" + hour;
    }
    const nowTime = hour + "00";   // 예: 9시 ⇒ "0900"(기상청 fcstTime 모양)
    let nowTemp = "정보 없음";
    let min = 100;
    let max = -100;
    let rain = 0;
    for (const it of items) {
      if (it.fcstDate === today) {
        const value = Number(it.fcstValue);
        if (it.category === "TMP") {
          if (it.fcstTime === nowTime) {
            nowTemp = value;
          }
          if (value < min) {
            min = value;
          }
          if (value > max) {
            max = value;
          }
        }
        if (it.category === "POP" && value > rain) {
          rain = value;
        }
      }
    }
    if (max === -100) {
      setState(result, "empty", "오늘 예보를 찾지 못했습니다.");
      return;
    }
    setState(result, "done", "");
    result.innerHTML = `
      <div class="weather-card">
        <p class="weather-region">${escapeHTML(region.name)} 현재</p>
        <p class="weather-now">${nowTemp}°C</p>
        <p>최저 ${min}° / 최고 ${max}°</p>
        <p>비 올 확률 ${rain}%</p>
      </div>`;
       } catch (err) {
    setState(result, "error", "불러오지 못했습니다(" + err.message + ")");
  }
}

loadPlusOne();
document.getElementById("region").addEventListener("change", loadPlusOne);