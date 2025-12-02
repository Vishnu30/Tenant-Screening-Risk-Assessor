let policyMode = "balanced";

function setPolicyMode(event) {
  const mode = event.currentTarget.getAttribute("data-mode");
  policyMode = mode;

  document
    .querySelectorAll(".policy-pill")
    .forEach((btn) => btn.classList.remove("active"));
  event.currentTarget.classList.add("active");
}

function applyPersona(key) {
  const personas = {
    starter: {
      income: 55000,
      rent: 24000,
      employment: 5,
      late: 1,
      sr: 3,
      stay: 8,
    },
    stable: {
      income: 95000,
      rent: 28000,
      employment: 9,
      late: 0,
      sr: 1,
      stay: 36,
    },
    family: {
      income: 80000,
      rent: 26000,
      employment: 7,
      late: 1,
      sr: 5,
      stay: 20,
    },
    nomad: {
      income: 120000,
      rent: 45000,
      employment: 8,
      late: 0,
      sr: 2,
      stay: 5,
    },
    stressed: {
      income: 45000,
      rent: 22000,
      employment: 4,
      late: 3,
      sr: 7,
      stay: 6,
    },
  };

  const p = personas[key];
  if (!p) return;

  document.getElementById("income").value = p.income;
  document.getElementById("rent").value = p.rent;
  document.getElementById("employment").value = p.employment;
  document.getElementById("late").value = p.late;
  document.getElementById("sr").value = p.sr;
  document.getElementById("stay").value = p.stay;

  assess();
}

function clamp(num, min, max) {
  return Math.max(min, Math.min(max, num));
}

function assess() {
  const income = Number(document.getElementById("income").value || 0);
  const rent = Number(document.getElementById("rent").value || 0);
  const employment = Number(document.getElementById("employment").value || 0);
  const late = Number(document.getElementById("late").value || 0);
  const sr = Number(document.getElementById("sr").value || 0);
  const stay = Number(document.getElementById("stay").value || 0);

  if (!income || !rent) {
    alert("Please provide at least income and rent.");
    return;
  }

  const factors = [];
  let riskScore = 0;
  let turnoverScore = 0;

  const ratio = rent / income;
  if (ratio > 0.45) {
    riskScore += 38;
    factors.push("Very high rent-to-income ratio (>" + (0.45 * 100).toFixed(0) + "%)");
  } else if (ratio > 0.35) {
    riskScore += 24;
    factors.push("Elevated rent-to-income ratio (>" + (0.35 * 100).toFixed(0) + "%)");
  } else {
    factors.push("Healthy rent-to-income ratio");
  }

  if (employment <= 3) {
    riskScore += 22;
    turnoverScore += 18;
    factors.push("Low employment stability (<=3/10)");
  } else if (employment <= 6) {
    riskScore += 12;
    turnoverScore += 8;
    factors.push("Moderate employment stability");
  } else {
    factors.push("Strong employment stability");
  }

  if (late >= 3) {
    riskScore += 28;
    factors.push("Multiple late payments in last 12 months (>=3)");
  } else if (late === 1 || late === 2) {
    riskScore += 14;
    factors.push("Some late payments in last 12 months");
  } else {
    factors.push("Clean on-time payment history");
  }

  if (sr >= 6) {
    riskScore += 12;
    turnoverScore += 10;
    factors.push("High volume of service requests (maintenance-heavy)");
  } else if (sr >= 3) {
    turnoverScore += 6;
    factors.push("Moderate service request volume");
  }

  if (stay < 8) {
    turnoverScore += 22;
    factors.push("Short stay duration (<8 months) – higher churn risk");
  } else if (stay < 18) {
    turnoverScore += 10;
    factors.push("Medium stay duration – some churn risk");
  } else {
    factors.push("Longer stay duration – higher likelihood of renewal");
  }

  // Adjust by screening policy mode
  let policyNote;
  if (policyMode === "conservative") {
    riskScore *= 1.15;
    turnoverScore *= 1.1;
    policyNote =
      "Conservative mode: system treats borderline profiles as higher risk to protect portfolio quality.";
  } else if (policyMode === "aggressive") {
    riskScore *= 0.85;
    turnoverScore *= 0.9;
    policyNote =
      "Aggressive mode: system is more tolerant on risk in favour of occupancy and growth.";
  } else {
    policyNote =
      "Balanced mode: trade-off between risk protection and occupancy.";
  }

  riskScore = clamp(riskScore, 0, 100);
  turnoverScore = clamp(turnoverScore, 0, 100);

  let riskLevel = "low";
  if (riskScore > 65) riskLevel = "high";
  else if (riskScore > 35) riskLevel = "medium";

  let turnLevel = "low";
  if (turnoverScore > 65) turnLevel = "high";
  else if (turnoverScore > 35) turnLevel = "medium";

  let recommendation;
  if (riskLevel === "low" && turnLevel === "low") {
    recommendation =
      "Accept with standard deposit and consider renewal incentives in 12–18 months.";
  } else if (riskLevel === "medium" && turnLevel !== "high") {
    recommendation =
      "Accept with slightly higher deposit and closer payment monitoring.";
  } else if (riskLevel === "high") {
    recommendation =
      "Requires manual review and potentially stricter screening or guarantor.";
  } else {
    recommendation =
      "Borderline profile – combine with qualitative checks (references, employer verification).";
  }

  const results = document.getElementById("results");
  results.innerHTML = "";

  const riskCard = document.createElement("div");
  riskCard.className = "metric-card";
  riskCard.innerHTML = `
    <div class="metric-label">Tenant risk</div>
    <div class="metric-value">${riskScore.toFixed(0)} / 100</div>
    <span class="metric-badge ${riskLevel}">${riskLevel.toUpperCase()} RISK</span>
    <div class="bar-wrapper">
      <div class="bar-fill" style="width:${riskScore}%;"></div>
    </div>
  `;

  const turnCard = document.createElement("div");
  turnCard.className = "metric-card";
  turnCard.innerHTML = `
    <div class="metric-label">Turnover probability</div>
    <div class="metric-value">${turnoverScore.toFixed(0)} / 100</div>
    <span class="metric-badge ${turnLevel}">${turnLevel.toUpperCase()} CHURN</span>
    <div class="bar-wrapper">
      <div class="bar-fill" style="width:${turnoverScore}%;"></div>
    </div>
  `;

  const explanation = document.createElement("div");
  explanation.className = "explanation-block";
  explanation.innerHTML = `
    <div><strong>Why this decision?</strong></div>
    <ul>${factors.map((f) => "<li>" + f + "</li>").join("")}</ul>
    <p class="recommendation"><strong>Suggested policy action:</strong> ${recommendation}</p>
    <p class="policy-note">${policyNote}</p>
  `;

  results.appendChild(riskCard);
  results.appendChild(turnCard);
  results.appendChild(explanation);
}