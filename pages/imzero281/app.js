/* 페이지: 플러스원(pages/imzero281/index.html)   만든 사람: 이찬미(imzero281)
   맡은 기능: 플러스원 페이지(쓰는 API: API 이름, 키 이름)
   수업 밖 문법: 없음(있으면 그 줄 위에 // 출처: 주석)
   생성형 AI 사용 기록: 없음 / 있으면 내 사이트 README.md의 생성형 AI 사용 내역에 */

// getRegion : 지역 코드 ⇒ 지역 이름과 기상청 격자 좌표(nx, ny) 객체
function getRegion(code) {
  if (code === "gyeonggi") return { name: "경기(수원)", nx: "60", ny: "121" };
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
  if (temp >= 33) return "민소매 + 반바지 (양산·선크림 필수)";
  if (temp >= 28) return "반팔 + 반바지 + 샌들";
  if (temp >= 25) return "반팔 + 얇은 면바지";
  if (temp >= 23) return "얇은 셔츠 + 면바지";
  if (temp >= 20) return "얇은 가디건 + 긴바지";
  if (temp >= 17) return "맨투맨 + 청바지";
  if (temp >= 12) return "자켓 + 니트 + 긴바지";
  if (temp >= 9) return "트렌치코트 + 니트";
  if (temp >= 5) return "두꺼운 코트 + 히트텍";
  if (temp >= 0) return "패딩 + 목도리 + 장갑";
  return "롱패딩 + 목도리 + 장갑 + 핫팩";
}

// getOffset : 체질 코드 ⇒ 옷차림 계산에 더할 기온 보정값(도)
function getOffset(type) {
  if (type === "cold") return -3; // 추위를 많이 타면 더 춥게 느낀다고 보고 -3도
  if (type === "hot") return 3; // 더위를 많이 타면 더 덥게 느낀다고 보고 +3도
  return 0;
}

// outfitAt : 기온(숫자 또는 "정보 없음"), 보정값 ⇒ 옷차림 글자
function outfitAt(temp, offset) {
  if (temp === "정보 없음") return "정보 없음";
  return recommendOutfit(temp + offset);
}

// feelsLike : 기온(도), 풍속(m/s) ⇒ 체감온도(도, 반올림). 바람이 센 추운 날 식(겨울 체감온도)
function feelsLike(temp, wind) {
  const v = wind * 3.6;   // m/s를 km/h로 바꿈
  if (temp > 10 || v < 4.8) return temp;   // 10도보다 덥거나 바람이 약하면 식을 쓰지 않음
  const vp = Math.pow(v, 0.16);   // 출처: MDN Math.pow, 기상청 체감온도 식
  const result = 13.12 + 0.6215 * temp - 11.37 * vp + 0.3965 * vp * temp;
  return Math.round(result);   // 출처: MDN Math.round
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
    let morningTemp = "정보 없음";
    let noonTemp = "정보 없음";
    let eveningTemp = "정보 없음";
    let min = 100;
    let max = -100;
    let rain = 0;
    let nowWind = 0;   // 지금 시각의 풍속(m/s)
    let nowPty = 0; // 강수 형태 (PTY 값 0 = 없음, 1 = 비 2 = 비/눈, 3 = 눈, 4 = 소나기)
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
          if (it.fcstTime === "0600") {
            morningTemp = value;
          }
          if (it.fcstTime === "1500") {
            noonTemp = value;
          }
          if (it.fcstTime === "2000") {
            eveningTemp = value;
          }
        }
        if (it.category === "POP" && value > rain) {
          rain = value;
        }
        if (it.category === "PTY" && it.fcstTime === nowTime) {
          nowPty = value;
        }
        if (it.category === "WSD" && it.fcstTime === nowTime) {
          nowWind = value;
        }
      }
    }
    if (max === -100) {
      setState(result, "empty", "오늘 예보를 찾지 못했습니다.");
      return;
    }
    // 체질에 따른 기온 보정값
    const type = document.querySelector('input[name="body"]:checked').value;
    const offset = getOffset(type);
    let feel = nowTemp;
    if (nowTemp !== "정보 없음") {
      feel = feelsLike(nowTemp, nowWind);
    }
    // 일교차 경고(최고 − 최저가 10도 이상이면)
    const range = max - min;
    let rangeNotice = "";
    if (range >= 10) {
      rangeNotice = '<p class="notice">일교차 ' + range + '도! 입고 벗기 쉬운 겉옷을 챙기세요</p>';
    }
    // 우산 안내(강수확률 60% 이상이면)
    let umbrella = "❌ 우산 필요 없어요";
      if (rain >= 60 || nowPty > 0) {
        umbrella = "☔ 우산을 챙기세요";
      }
      // 지금 강수 안내
      let nowRain = "";
      if (nowPty === 1 || nowPty === 4) {
        nowRain = "<p>🌧️ 지금 비가 와요</p>";
      } else if (nowPty === 2) {
        nowRain = "<p>🌨️ 지금 비/눈이 와요</p>";
      } else if (nowPty === 3) {
        nowRain = "<p>❄️ 지금 눈이 와요</p>";
      }
      setState(result, "done", "");
      result.innerHTML = `
      <div class="weather-grid">
        <div class="weather-card">
          <p class="weather-region">${escapeHTML(region.name)} 현재</p>
          <p class="weather-now">${nowTemp}°C</p>
          <p>🌡️ 최저 ${min}° / 최고 ${max}°</p>
          <p>✨ 체감 ${feel}°C</p>
          <p>🌧️ 비 올 확률 ${rain}%</p>
          ${nowRain}
        </div>
        <div class="weather-card">
          <h3 class="weather-title">오늘의 옷차림 추천</h3>
          <p>🌅 아침 ${morningTemp}° → ${escapeHTML(outfitAt(morningTemp, offset))}</p>
          <p>☀️ 낮 ${noonTemp}° → ${escapeHTML(outfitAt(noonTemp, offset))}</p>
          <p>🌙 저녁 ${eveningTemp}° → ${escapeHTML(outfitAt(eveningTemp, offset))}</p>
          <p>${umbrella}</p>
          ${rangeNotice}
        </div>
      </div>`;
    } catch (err) {
      setState(result, "error", "불러오지 못했습니다(" + err.message + ")");
    }
  }

loadPlusOne();
  document.getElementById("region").addEventListener("change", loadPlusOne);
  document.getElementById("bodyType").addEventListener("change", loadPlusOne);

// 다크모드
document.getElementById("darkBtn").addEventListener("click", function () {
  document.body.classList.toggle("dark");
});