const express = require("express");
const app = express();

app.use(express.json());

// =====================
// 메모리 DB
// =====================
const users = {};

// =====================
// 유틸
// =====================

// 24시간 체크
function canAttend(lastAttendance) {
  if (!lastAttendance) return true;
  return Date.now() - lastAttendance >= 24 * 60 * 60 * 1000;
}

// 출석 보상 (5만 ~ 15만)
function getRandomReward() {
  return Math.floor(Math.random() * (150000 - 50000 + 1)) + 50000;
}

// =====================
// 카카오 스킬
// =====================
app.post("/skill", (req, res) => {
  const userId = req.body.userRequest.user.id;
  const msg = req.body.userRequest.utterance.trim();

  // 유저 초기화
  if (!users[userId]) {
    users[userId] = {
      nickname: null,       // 닉네임 (나중에)
      money: 100000,        // 기본 자산
      lastAttendance: null  // 마지막 출석 시간
    };
  }

  const user = users[userId];
  let text = "";

  // =====================
  // 출석체크
  // =====================
  if (msg === "출석체크") {
    if (!canAttend(user.lastAttendance)) {
      text = "오늘은 이미 출석체크를 완료했습니다!";
    } else {
      const reward = getRandomReward();
      user.money += reward;
      user.lastAttendance = Date.now();

      text =
`일일 보상이 지급되었습니다!
보상: ${reward.toLocaleString()}원`;
    }

  // =====================
  // 프로필
  // =====================
  } else if (msg === "프로필") {
    const nickname =
      user.nickname ?? `유저#${userId.slice(-4)}`;

    const sorted = Object.entries(users)
      .sort((a, b) => b[1].money - a[1].money);

    const rank =
      sorted.findIndex(([id]) => id === userId) + 1;

    text =
`닉네임: ${nickname}
자산: ${user.money.toLocaleString()}원
랭킹: ${rank}등`;

  // =====================
  // 랭킹 (자산 기준 TOP 5)
  // =====================
  } else if (msg === "랭킹") {
    const sorted = Object.entries(users)
      .sort((a, b) => b[1].money - a[1].money)
      .slice(0, 5);

    if (sorted.length === 0) {
      text = "랭킹 데이터가 없습니다.";
    } else {
      text = sorted.map(([id, u], idx) => {
        const name =
          u.nickname ?? `유저#${id.slice(-4)}`;
        return `${idx + 1}위: ${name} / 자산: ${u.money.toLocaleString()}원`;
      }).join("\n");
    }

  // =====================
  // 기본 안내
  // =====================
  } else {
    text =
`사용 가능한 명령어
- 출석체크
- 프로필
- 랭킹`;
  }

  res.json({
    version: "2.0",
    template: {
      outputs: [
        { simpleText: { text } }
      ]
    }
  });
});

// =====================
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`서버 실행 중 (${PORT})`);
});

  


