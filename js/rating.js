// ============================================================
// rating.js — Star rating calculation
// ============================================================

const MIN_STARS = 1.0;
const MAX_STARS = 5.0;
const BAD_STAR_DAYS_LIMIT = 3;
let badStarDays = 0;

function recalcRating() {
  const { orders, cleanliness, speed } = STATE.starFactors;
  const tierBonus = STATE.shopTier * 0.3;
  let raw = (orders * 1.2 + cleanliness * 0.9 + speed * 0.9) / 3 + tierBonus;
  STATE.stars = Math.max(MIN_STARS, Math.min(MAX_STARS, raw));
}

function checkRatingGameOver() {
  if (STATE.stars < 2.0) {
    badStarDays++;
    if (badStarDays >= BAD_STAR_DAYS_LIMIT) {
      triggerGameOver(`Your shop fell below 2 stars for ${BAD_STAR_DAYS_LIMIT} days!`);
    }
  } else {
    badStarDays = 0;
  }
}

// Check star milestones for rewards
const milestoneGiven = new Set();
function checkMilestones() {
  const milestones = [
    { stars: 2, reward: 50,  msg: '🎉 2★ Milestone! +50¢' },
    { stars: 3, reward: 100, msg: '🎉 3★ Milestone! +100¢' },
    { stars: 4, reward: 200, msg: '🎉 4★ Milestone! +200¢' },
    { stars: 5, reward: 500, msg: '🎉 5★ LEGENDARY! +500¢' },
  ];
  for (const m of milestones) {
    const key = `star${m.stars}`;
    if (STATE.stars >= m.stars && !milestoneGiven.has(key)) {
      milestoneGiven.add(key);
      addCoins(m.reward);
      openModal('⭐ MILESTONE!', `<div style="text-align:center;font-size:18px;">${m.msg}</div>`, [
        { label: 'Awesome!', action: closeModal }
      ]);
    }
  }
}
