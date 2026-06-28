(() => {
  "use strict";

  const MIN_TOTAL_MUSICIANS = 1;
  const MAX_TOTAL_MUSICIANS = 100;
  const MAX_LEAD_MUSICIANS = 15;
  const AD_ERROR_MULTIPLIER = 1.5;
  const MONTHLY_OVERHEAD = 900;
  const TARGET_K = 1.15;
  const SVG_NS = "http://www.w3.org/2000/svg";

  const COLORS = {
    ink: "#172033",
    muted: "#778195",
    grid: "#e8ebf0",
    blue: "#2f67b3",
    blueLight: "#dce9fa",
    green: "#38845c",
    greenLight: "#d8eee2",
    orange: "#cf6d3e",
    orangeLight: "#f5ddcf",
    purple: "#8254a6",
    purpleLight: "#eadff2",
    red: "#b44b52",
    redLight: "#f3d9dc",
    gold: "#d3a038",
    grey: "#59657a",
    greyLight: "#dde2e9",
    white: "#ffffff",
  };

  const DEFAULT_CONDUCTORS = Object.freeze({
    principalConductorCount: 0,
    principalConductorFee: 750,
    assistantConductorCount: 0,
    assistantConductorFee: 300,
    choralConductorCount: 0,
    choralConductorFee: 300,
  });

  const PRESETS = {
    pessimistic: {
      ...DEFAULT_CONDUCTORS,
      capacity: 100,
      rent: 35,
      totalMusicians: 15,
      leadMusicians: 5,
      leadFee: 500,
      ensembleFee: 300,
      ticketPrice: 25,
      occupancy: 50,
      events: 1,
    },
    base: {
      ...DEFAULT_CONDUCTORS,
      capacity: 400,
      rent: 20,
      totalMusicians: 15,
      leadMusicians: 4,
      leadFee: 400,
      ensembleFee: 225,
      ticketPrice: 40,
      occupancy: 60,
      events: 3,
    },
    realistic: {
      ...DEFAULT_CONDUCTORS,
      capacity: 800,
      rent: 10,
      totalMusicians: 15,
      leadMusicians: 4,
      leadFee: 400,
      ensembleFee: 200,
      ticketPrice: 45,
      occupancy: 70,
      events: 4,
    },
    optimistic: {
      ...DEFAULT_CONDUCTORS,
      capacity: 1200,
      rent: 5,
      totalMusicians: 15,
      leadMusicians: 4,
      leadFee: 400,
      ensembleFee: 175,
      ticketPrice: 50,
      occupancy: 75,
      events: 6,
    },
    max: {
      ...DEFAULT_CONDUCTORS,
      capacity: 2000,
      rent: 2,
      totalMusicians: 15,
      leadMusicians: 3,
      leadFee: 300,
      ensembleFee: 125,
      ticketPrice: 55,
      occupancy: 75,
      events: 8,
    },
  };

  const SCENARIOS = [
    ["Пессимистичный", "pessimistic"],
    ["Базовый", "base"],
    ["Реалистичный", "realistic"],
    ["Оптимистичный", "optimistic"],
    ["Макс. эффективный", "max"],
  ];

  const MARKET_CITIES = [
    {
      key: "barcelona",
      label: "Barcelona",
      visitors: 15.6,
      residents: 1.73,
      nights: 20.05,
      internationalShare: 0.862,
      liveRevenue: 139,
    },
    {
      key: "madrid",
      label: "Madrid",
      visitors: 11.211373,
      residents: 3.460491,
      nights: 23.297638,
      internationalShare: 0.56,
      liveRevenue: 185,
    },
  ];

  const CITY_SCORE_ROWS = [
    { label: "Tourist flow", barcelona: 10, madrid: 7 },
    { label: "International share", barcelona: 10, madrid: 7 },
    { label: "Length of stay", barcelona: 9, madrid: 5 },
    { label: "Local scale", barcelona: 5, madrid: 10 },
    { label: "Monetized live market", barcelona: 7, madrid: 10 },
    { label: "MICE / corporate", barcelona: 7, madrid: 10 },
    { label: "Tourist B2B fit", barcelona: 10, madrid: 8 },
    { label: "Year-round resilience", barcelona: 6, madrid: 9 },
  ];

  const GENRE_REACH = [
    { label: "Классика", barcelona: 275, madrid: 475 },
    { label: "Неоклассика", barcelona: 330, madrid: 540 },
    { label: "Электронная", barcelona: 390, madrid: 660 },
    { label: "Джаз", barcelona: 185, madrid: 330 },
    { label: "Рок", barcelona: 415, madrid: 800 },
    { label: "Инди", barcelona: 285, madrid: 540 },
    { label: "Испанская", barcelona: 535, madrid: 875 },
    { label: "Live instruments + DJ", barcelona: 430, madrid: 690 },
    { label: "Tourist cross-genre", barcelona: 575, madrid: 510 },
  ];

  const BCN_SEASONALITY = [
    ["Янв", 1249599],
    ["Фев", 1423755],
    ["Мар", 1684475],
    ["Апр", 1747846],
    ["Май", 1897913],
    ["Июн", 1814381],
    ["Июл", 1954062],
    ["Авг", 2013430],
    ["Сен", 1697335],
    ["Окт", 1775024],
    ["Ноя", 1466113],
    ["Дек", 1330864],
  ];

  const SEGMENT_GENRE_AFFINITY = {
    columns: [
      "Классика",
      "Неоклассика",
      "Electronic",
      "Джаз",
      "Рок",
      "Инди",
      "Spanish",
      "Live + DJ",
      "Cross",
    ],
    rows: [
      { label: "Cultural tourists", values: [5, 4, 2, 4, 2, 2, 5, 3, 5] },
      { label: "EU city-break couples", values: [3, 5, 3, 3, 2, 3, 4, 4, 5] },
      { label: "US / UK long-haul", values: [4, 4, 2, 4, 3, 2, 5, 3, 5] },
      { label: "Expats / nomads", values: [2, 4, 5, 4, 4, 5, 3, 5, 3] },
      { label: "Nightlife audience", values: [1, 2, 5, 2, 3, 4, 2, 5, 3] },
      { label: "MICE / luxury", values: [5, 4, 3, 5, 2, 2, 5, 4, 5] },
    ],
  };

  const ELECTRONIC_PILOTS = {
    barcelona: {
      label: "Barcelona",
      capacity: 120,
      shows: 16,
      price: 31.5,
      occupancy: 0.4,
      showCost: 1650,
      launchCost: 8000,
      channels: [
        { share: 0.5, fee: 0.07, cac: 6 },
        { share: 0.25, fee: 0.15, cac: 0 },
        { share: 0.25, fee: 0.27, cac: 0 },
      ],
    },
    madrid: {
      label: "Madrid",
      capacity: 120,
      shows: 16,
      price: 32,
      occupancy: 0.35,
      showCost: 1700,
      launchCost: 8000,
      channels: [
        { share: 0.6, fee: 0.07, cac: 7 },
        { share: 0.25, fee: 0.15, cac: 0 },
        { share: 0.15, fee: 0.27, cac: 0 },
      ],
    },
  };

  const controls = {
    capacity: document.querySelector("#capacity"),
    rent: document.querySelector("#rent"),
    ticketPrice: document.querySelector("#ticketPrice"),
    occupancy: document.querySelector("#occupancy"),
    events: document.querySelector("#events"),
    totalMusicians: document.querySelector("#totalMusicians"),
    leadMusicians: document.querySelector("#leadMusicians"),
    leadFee: document.querySelector("#leadFee"),
    ensembleFee: document.querySelector("#ensembleFee"),
    principalConductorCount: document.querySelector("#principalConductorCount"),
    principalConductorFee: document.querySelector("#principalConductorFee"),
    assistantConductorCount: document.querySelector("#assistantConductorCount"),
    assistantConductorFee: document.querySelector("#assistantConductorFee"),
    choralConductorCount: document.querySelector("#choralConductorCount"),
    choralConductorFee: document.querySelector("#choralConductorFee"),
    musicianMode: document.querySelector("#musicianMode"),
    tourShare: document.querySelector("#tourShare"),
    tourCommission: document.querySelector("#tourCommission"),
    agentShare: document.querySelector("#agentShare"),
    agentCommission: document.querySelector("#agentCommission"),
    catering: document.querySelector("#catering"),
    taxMode: document.querySelector("#taxMode"),
    adBudget: document.querySelector("#adBudget"),
    adErrorFactor: document.querySelector("#adErrorFactor"),
  };

  const outputs = {
    capacity: document.querySelector("#capacityOutput"),
    rent: document.querySelector("#rentOutput"),
    ticketPrice: document.querySelector("#ticketPriceOutput"),
    occupancy: document.querySelector("#occupancyOutput"),
    events: document.querySelector("#eventsOutput"),
    totalMusicians: document.querySelector("#totalMusiciansOutput"),
    leadMusicians: document.querySelector("#leadMusiciansOutput"),
    leadFee: document.querySelector("#leadFeeOutput"),
    ensembleFee: document.querySelector("#ensembleFeeOutput"),
    principalConductorCount: document.querySelector("#principalConductorCountOutput"),
    principalConductorFee: document.querySelector("#principalConductorFeeOutput"),
    assistantConductorCount: document.querySelector("#assistantConductorCountOutput"),
    assistantConductorFee: document.querySelector("#assistantConductorFeeOutput"),
    choralConductorCount: document.querySelector("#choralConductorCountOutput"),
    choralConductorFee: document.querySelector("#choralConductorFeeOutput"),
    tourShare: document.querySelector("#tourShareOutput"),
    tourCommission: document.querySelector("#tourCommissionOutput"),
    agentShare: document.querySelector("#agentShareOutput"),
    agentCommission: document.querySelector("#agentCommissionOutput"),
    catering: document.querySelector("#cateringOutput"),
    adBudget: document.querySelector("#adBudgetOutput"),
  };

  let adMode = "recommended";
  let renderQueued = false;
  let lastResult = null;
  let lastState = null;
  let toastTimer = 0;
  let marketPilotCity = "barcelona";

  const euro0 = new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  });
  const euro2 = new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const number0 = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 });
  const number1 = new Intl.NumberFormat("ru-RU", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const number2 = new Intl.NumberFormat("ru-RU", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  function formatEuro(value, digits = 0) {
    const formatter = digits === 2 ? euro2 : euro0;
    return formatter.format(Number.isFinite(value) ? value : 0).replace(/\u00a0/g, " ");
  }

  function formatCompactEuro(value) {
    if (!Number.isFinite(value)) return "—";
    const abs = Math.abs(value);
    if (abs >= 1_000_000) return `${number1.format(value / 1_000_000)} млн €`;
    if (abs >= 100_000) return `${number0.format(value / 1_000)} тыс. €`;
    return formatEuro(value);
  }

  function formatNumber(value) {
    return number0.format(Number.isFinite(value) ? value : 0).replace(/\u00a0/g, " ");
  }

  function formatPercent(value, digits = 0) {
    return `${digits === 1 ? number1.format(value * 100) : number0.format(value * 100)}%`;
  }

  function countedWord(value, forms) {
    const number = Math.abs(Math.trunc(value));
    const mod100 = number % 100;
    const mod10 = number % 10;
    if (mod100 >= 11 && mod100 <= 14) return forms[2];
    if (mod10 === 1) return forms[0];
    if (mod10 >= 2 && mod10 <= 4) return forms[1];
    return forms[2];
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function mixHex(start, end, ratio) {
    const safeRatio = Math.max(0, Math.min(1, ratio));
    const channels = [1, 3, 5].map((index) => {
      const from = Number.parseInt(start.slice(index, index + 2), 16);
      const to = Number.parseInt(end.slice(index, index + 2), 16);
      return Math.round(from + (to - from) * safeRatio)
        .toString(16)
        .padStart(2, "0");
    });
    return `#${channels.join("")}`;
  }

  function channelTicketNet(price, fee, cac = 0) {
    return price / 1.1 - fee * price - cac;
  }

  function calculateElectronicPilot(config, price = config.price, occupancy = config.occupancy) {
    const weightedNetTicket = config.channels.reduce(
      (sum, channel) =>
        sum + channel.share * channelTicketNet(price, channel.fee, channel.cac),
      0,
    );
    const tickets = config.capacity * config.shows * occupancy;
    const ticketNetRevenue = tickets * weightedNetTicket;
    const operatingCost = config.showCost * config.shows;
    const profit = ticketNetRevenue - operatingCost - config.launchCost;
    const operatingBreakEven = config.showCost / (config.capacity * weightedNetTicket);
    const cashBreakEven =
      (config.showCost + config.launchCost / config.shows) /
      (config.capacity * weightedNetTicket);
    return {
      weightedNetTicket,
      tickets,
      ticketNetRevenue,
      operatingCost,
      profit,
      operatingBreakEven,
      cashBreakEven,
    };
  }

  function formatSignedThousands(value) {
    const sign = value > 0 ? "+" : value < 0 ? "−" : "";
    return `${sign}${number1.format(Math.abs(value) / 1000)}k`;
  }

  function roundTickets(capacity, occupancy) {
    return Math.floor(capacity * occupancy + 0.5);
  }

  function recommendedAdPerSeat(occupancy) {
    if (occupancy <= 0.5) return 0.75;
    if (occupancy <= 0.6) return 0.75 + ((occupancy - 0.5) / 0.1) * 1.25;
    return 2 + Math.min((occupancy - 0.6) / 0.15, 1) * 1.5;
  }

  function recommendedMarketing(state) {
    return Math.max(150, state.capacity * recommendedAdPerSeat(state.occupancy));
  }

  function marketingResponse(adBudget, capacity) {
    if (capacity <= 0) return 0;
    return 0.45 + 0.3 * (1 - Math.exp(-adBudget / (2.5 * capacity)));
  }

  function optimalAdBudget(state) {
    const netTicket = state.ticketPrice / 1.1;
    const weightedPartnerRate =
      state.tourShare * state.tourCommission +
      state.agentShare * state.agentCommission;
    const contribution =
      netTicket * (1 - 0.085 - 0.03 - 0.02 - weightedPartnerRate) -
      state.catering;
    const marketingMultiplier = state.adErrorFactor ? AD_ERROR_MULTIPLIER : 1;
    if (contribution <= marketingMultiplier / 0.12) return 150;
    return Math.max(
      150,
      2.5 * state.capacity * Math.log((0.12 * contribution) / marketingMultiplier),
    );
  }

  function corporateTaxMonthly(monthlyPbt, mode) {
    const annualBase = Math.max(0, monthlyPbt * 12);
    let annualTax = 0;
    if (mode === "newco_15") {
      annualTax = annualBase * 0.15;
    } else if (mode === "general_25") {
      annualTax = annualBase * 0.25;
    } else {
      annualTax =
        Math.min(annualBase, 50_000) * 0.19 +
        Math.max(annualBase - 50_000, 0) * 0.21;
    }
    return annualTax / 12;
  }

  function calculate(state, partnerOverride = null) {
    const soldTickets = roundTickets(state.capacity, state.occupancy);
    const grossBoxOffice = soldTickets * state.ticketPrice;
    const ticketRevenueNet = grossBoxOffice / 1.1;
    const outputVat = grossBoxOffice - ticketRevenueNet;
    const baseMarketing =
      state.customMarketing == null ? recommendedMarketing(state) : state.customMarketing;
    const marketingMultiplier = state.adErrorFactor ? AD_ERROR_MULTIPLIER : 1;
    const marketing = baseMarketing * marketingMultiplier;

    const ensembleMusicians = state.totalMusicians - state.leadMusicians;
    const leadMusicianFees = state.leadMusicians * state.leadFee;
    const ensembleMusicianFees = ensembleMusicians * state.ensembleFee;
    const musicianFees = leadMusicianFees + ensembleMusicianFees;
    const principalConductorFees =
      state.principalConductorCount * state.principalConductorFee;
    const assistantConductorFees =
      state.assistantConductorCount * state.assistantConductorFee;
    const choralConductorFees = state.choralConductorCount * state.choralConductorFee;
    const conductorFees =
      principalConductorFees + assistantConductorFees + choralConductorFees;
    const artisticFees = musicianFees + conductorFees;
    const employerSocial = state.musicianMode === "payroll" ? artisticFees * 0.3335 : 0;

    let tourism = ticketRevenueNet * state.tourShare * state.tourCommission;
    let agents = ticketRevenueNet * state.agentShare * state.agentCommission;
    let catering = soldTickets * state.catering;

    if (partnerOverride != null) {
      const basePartner = tourism + agents + catering;
      if (basePartner > 0) {
        const ratio = partnerOverride / basePartner;
        tourism *= ratio;
        agents *= ratio;
        catering *= ratio;
      } else {
        tourism = partnerOverride * 0.5;
        agents = partnerOverride * 0.2;
        catering = partnerOverride * 0.3;
      }
    }

    const expenses = {
      venue: state.capacity * state.rent,
      musicians: artisticFees,
      employerSocial,
      production:
        350 + 1.5 * state.capacity + 50 * Math.max(state.totalMusicians - 5, 0),
      marketing,
      sgae: ticketRevenueNet * 0.085,
      ticketing: ticketRevenueNet * 0.03,
      refundReserve: ticketRevenueNet * 0.02,
      tourism,
      agents,
      catering,
      overhead: MONTHLY_OVERHEAD / state.events,
    };

    const opex = Object.values(expenses).reduce((sum, value) => sum + value, 0);
    const pbt = ticketRevenueNet - opex;
    const incomeTaxMonth = corporateTaxMonthly(pbt * state.events, state.taxMode);
    const incomeTax = incomeTaxMonth / state.events;
    const npat = pbt - incomeTax;
    const allInCost = opex + incomeTax;
    const coefficient = allInCost > 0 ? ticketRevenueNet / allInCost : Number.NaN;
    const fund = Math.max(0, npat - (TARGET_K - 1) * allInCost);

    const inputVat =
      expenses.venue * 0.21 +
      expenses.musicians * (state.musicianMode === "invoice" ? 0.1 : 0) +
      expenses.production * 0.21 +
      expenses.marketing * 0.21 +
      expenses.sgae * 0.21 +
      expenses.ticketing * 0.21 +
      expenses.tourism * 0.21 +
      expenses.agents * 0.21 +
      expenses.catering * 0.1 +
      expenses.overhead * 0.21;

    return {
      ...state,
      soldTickets,
      grossBoxOffice,
      ticketRevenueNet,
      revenueNet: ticketRevenueNet,
      outputVat,
      inputVat,
      vatBalance: outputVat - inputVat,
      expenses,
      opex,
      pbt,
      incomeTax,
      npat,
      allInCost,
      coefficient,
      fund,
      monthlyRevenue: ticketRevenueNet * state.events,
      monthlyOpex: opex * state.events,
      monthlyNpat: npat * state.events,
      monthlyFund: fund * state.events,
      baseMarketing,
      marketingMultiplier,
      leadMusicianFees,
      ensembleMusicianFees,
      principalConductorFees,
      assistantConductorFees,
      choralConductorFees,
      conductorFees,
      artisticFees,
      employerSocial,
      ensembleMusicians,
      musicianFees,
      actualPartnerWallet: tourism + agents + catering,
      optimalMarketing: optimalAdBudget(state),
      irpfWithheld: state.musicianMode === "invoice" ? artisticFees * 0.15 : 0,
    };
  }

  function safePartnerWallet(state, target = TARGET_K) {
    const stripped = {
      ...state,
      tourShare: 0,
      agentShare: 0,
      catering: 0,
    };
    const core = calculate(stripped);
    if (core.coefficient < target) return 0;

    let low = 0;
    let high = Math.max(core.npat, 0);
    for (let i = 0; i < 60; i += 1) {
      const mid = (low + high) / 2;
      const outcome = calculate(stripped, mid);
      if (outcome.coefficient >= target) low = mid;
      else high = mid;
    }
    return low;
  }

  function breakEvenOccupancy(state, target) {
    let low = 0.05;
    let high = 1;
    if (calculate({ ...state, occupancy: high }).coefficient < target) return null;
    for (let i = 0; i < 52; i += 1) {
      const mid = (low + high) / 2;
      if (calculate({ ...state, occupancy: mid }).coefficient >= target) high = mid;
      else low = mid;
    }
    return high;
  }

  function classifyK(k) {
    if (k >= TARGET_K) return "safe";
    if (k >= 1) return "borderline";
    return "risk";
  }

  function getState() {
    const totalMusicians = Number(controls.totalMusicians.value);
    const maxLeadMusicians = Math.min(MAX_LEAD_MUSICIANS, totalMusicians);
    controls.leadMusicians.max = String(maxLeadMusicians);
    if (Number(controls.leadMusicians.value) > maxLeadMusicians) {
      controls.leadMusicians.value = String(maxLeadMusicians);
    }
    const leadRangeMax = controls.leadMusicians
      .closest(".range-control")
      ?.querySelector(".range-limits span:last-child");
    if (leadRangeMax) leadRangeMax.textContent = String(maxLeadMusicians);

    const base = {
      capacity: Number(controls.capacity.value),
      rent: Number(controls.rent.value),
      ticketPrice: Number(controls.ticketPrice.value),
      occupancy: Number(controls.occupancy.value) / 100,
      events: Number(controls.events.value),
      totalMusicians,
      leadMusicians: Number(controls.leadMusicians.value),
      leadFee: Number(controls.leadFee.value),
      ensembleFee: Number(controls.ensembleFee.value),
      principalConductorCount: Number(controls.principalConductorCount.value),
      principalConductorFee: Number(controls.principalConductorFee.value),
      assistantConductorCount: Number(controls.assistantConductorCount.value),
      assistantConductorFee: Number(controls.assistantConductorFee.value),
      choralConductorCount: Number(controls.choralConductorCount.value),
      choralConductorFee: Number(controls.choralConductorFee.value),
      musicianMode: controls.musicianMode.value,
      tourShare: Number(controls.tourShare.value) / 100,
      tourCommission: Number(controls.tourCommission.value) / 100,
      agentShare: Number(controls.agentShare.value) / 100,
      agentCommission: Number(controls.agentCommission.value) / 100,
      catering: Number(controls.catering.value),
      taxMode: controls.taxMode.value,
      adErrorFactor: controls.adErrorFactor.checked,
      customMarketing: null,
    };

    const recommended = recommendedMarketing(base);
    if (adMode === "recommended") {
      controls.adBudget.value = String(Math.round(recommended / 50) * 50);
      base.customMarketing = null;
    } else {
      base.customMarketing = Number(controls.adBudget.value);
    }
    return base;
  }

  function updateControlOutputs(state, result) {
    outputs.capacity.value = `${formatNumber(state.capacity)} мест`;
    outputs.rent.value = formatEuro(state.rent);
    outputs.ticketPrice.value = formatEuro(state.ticketPrice);
    outputs.occupancy.value = formatPercent(state.occupancy);
    outputs.events.value = formatNumber(state.events);
    outputs.totalMusicians.value = formatNumber(state.totalMusicians);
    outputs.leadMusicians.value = formatNumber(state.leadMusicians);
    outputs.leadFee.value = formatEuro(state.leadFee);
    outputs.ensembleFee.value = formatEuro(state.ensembleFee);
    outputs.principalConductorCount.value = formatNumber(state.principalConductorCount);
    outputs.principalConductorFee.value = formatEuro(state.principalConductorFee);
    outputs.assistantConductorCount.value = formatNumber(state.assistantConductorCount);
    outputs.assistantConductorFee.value = formatEuro(state.assistantConductorFee);
    outputs.choralConductorCount.value = formatNumber(state.choralConductorCount);
    outputs.choralConductorFee.value = formatEuro(state.choralConductorFee);
    outputs.tourShare.value = formatPercent(state.tourShare);
    outputs.tourCommission.value = formatPercent(state.tourCommission);
    outputs.agentShare.value = formatPercent(state.agentShare);
    outputs.agentCommission.value = formatPercent(state.agentCommission);
    outputs.catering.value = formatEuro(state.catering, 2);
    outputs.adBudget.value = state.adErrorFactor
      ? `${formatEuro(result.expenses.marketing)} (1,5×)`
      : formatEuro(result.baseMarketing);
    document.querySelector("#teamLegend").textContent =
      `Музыканты — ${formatNumber(state.totalMusicians)} ${countedWord(state.totalMusicians, ["человек", "человека", "человек"])}`;

    Object.values(controls).forEach((control) => {
      if (control.type !== "range") return;
      const min = Number(control.min);
      const max = Number(control.max);
      const value = Number(control.value);
      const progress = ((value - min) / (max - min)) * 100;
      control.style.setProperty("--range-progress", `${Math.max(0, Math.min(100, progress))}%`);
    });
  }

  function stateWithSliderValue(state, controlId, rawValue) {
    const value = Number(rawValue);
    const candidate = { ...state };
    const assignments = {
      capacity: () => {
        candidate.capacity = value;
      },
      rent: () => {
        candidate.rent = value;
      },
      ticketPrice: () => {
        candidate.ticketPrice = value;
      },
      occupancy: () => {
        candidate.occupancy = value / 100;
      },
      events: () => {
        candidate.events = value;
      },
      totalMusicians: () => {
        candidate.totalMusicians = value;
        candidate.leadMusicians = Math.min(candidate.leadMusicians, MAX_LEAD_MUSICIANS, value);
      },
      leadMusicians: () => {
        candidate.leadMusicians = Math.min(value, candidate.totalMusicians);
      },
      leadFee: () => {
        candidate.leadFee = value;
      },
      ensembleFee: () => {
        candidate.ensembleFee = value;
      },
      principalConductorCount: () => {
        candidate.principalConductorCount = value;
      },
      principalConductorFee: () => {
        candidate.principalConductorFee = value;
      },
      assistantConductorCount: () => {
        candidate.assistantConductorCount = value;
      },
      assistantConductorFee: () => {
        candidate.assistantConductorFee = value;
      },
      choralConductorCount: () => {
        candidate.choralConductorCount = value;
      },
      choralConductorFee: () => {
        candidate.choralConductorFee = value;
      },
      tourShare: () => {
        candidate.tourShare = value / 100;
      },
      tourCommission: () => {
        candidate.tourCommission = value / 100;
      },
      agentShare: () => {
        candidate.agentShare = value / 100;
      },
      agentCommission: () => {
        candidate.agentCommission = value / 100;
      },
      catering: () => {
        candidate.catering = value;
      },
      adBudget: () => {
        candidate.customMarketing = value;
      },
    };
    assignments[controlId]?.();
    return candidate;
  }

  function formatSliderValue(controlId, value) {
    if (
      [
        "rent",
        "ticketPrice",
        "leadFee",
        "ensembleFee",
        "principalConductorFee",
        "assistantConductorFee",
        "choralConductorFee",
        "adBudget",
      ].includes(controlId)
    ) {
      return formatEuro(value);
    }
    if (controlId === "catering") return formatEuro(value, 2);
    if (
      ["occupancy", "tourShare", "tourCommission", "agentShare", "agentCommission"].includes(
        controlId,
      )
    ) {
      return `${number0.format(value)}%`;
    }
    if (controlId === "capacity") return `${formatNumber(value)} мест`;
    if (controlId === "events") return `${formatNumber(value)} event`;
    return formatNumber(value);
  }

  function contiguousRanges(samples, targetClass) {
    const ranges = [];
    let start = null;
    let end = null;
    samples.forEach((sample) => {
      if (sample.className === targetClass) {
        if (start == null) start = sample.value;
        end = sample.value;
      } else if (start != null) {
        ranges.push([start, end]);
        start = null;
        end = null;
      }
    });
    if (start != null) ranges.push([start, end]);
    return ranges;
  }

  function formatRanges(controlId, ranges) {
    const rendered = ranges.slice(0, 3).map(([start, end]) => {
      if (Math.abs(start - end) < 1e-9) return formatSliderValue(controlId, start);
      return `${formatSliderValue(controlId, start)}–${formatSliderValue(controlId, end)}`;
    });
    if (ranges.length > 3) rendered.push("…");
    return rendered.join("; ");
  }

  function updateSliderViability(state) {
    const colorMap = {
      risk: "#d99096",
      borderline: "#e4c268",
      safe: "#72ad89",
    };

    Object.entries(controls).forEach(([controlId, input]) => {
      if (input.type !== "range") return;
      const min = Number(input.min);
      const max = Number(input.max);
      const step = Number(input.step) || 1;
      const samples = [];
      const count = Math.max(1, Math.round((max - min) / step));

      for (let index = 0; index <= count; index += 1) {
        const value = index === count ? max : min + index * step;
        const outcome = calculate(stateWithSliderValue(state, controlId, value));
        const className =
          outcome.coefficient >= TARGET_K
            ? "safe"
            : outcome.coefficient >= 1
              ? "borderline"
              : "risk";
        samples.push({ value, className });
      }

      const stops = [];
      let runStart = 0;
      let runClass = samples[0].className;
      for (let index = 1; index <= samples.length; index += 1) {
        const nextClass = samples[index]?.className;
        if (index === samples.length || nextClass !== runClass) {
          const startPercent = (runStart / samples.length) * 100;
          const endPercent = (index / samples.length) * 100;
          stops.push(
            `${colorMap[runClass]} ${startPercent.toFixed(3)}%`,
            `${colorMap[runClass]} ${endPercent.toFixed(3)}%`,
          );
          runStart = index;
          runClass = nextClass;
        }
      }
      input.style.setProperty(
        "--viability-gradient",
        `linear-gradient(90deg, ${stops.join(", ")})`,
      );
      const currentValue = Number(input.value);
      const currentSample = samples.reduce((closest, sample) =>
        Math.abs(sample.value - currentValue) < Math.abs(closest.value - currentValue)
          ? sample
          : closest,
      );
      input.style.setProperty("--thumb-color", colorMap[currentSample.className]);
      input.dataset.kState = currentSample.className;

      const safeRanges = contiguousRanges(samples, "safe");
      const borderlineRanges = contiguousRanges(samples, "borderline");
      let note = input.closest(".range-control")?.querySelector(".viability-note");
      if (!note) {
        note = document.createElement("span");
        note.className = "viability-note";
        input.closest(".range-control")?.append(note);
      }
      note.classList.remove("is-safe", "is-borderline", "is-risk");

      if (safeRanges.length > 0) {
        note.classList.add("is-safe");
        note.textContent = `Позитивно: ${formatRanges(controlId, safeRanges)}`;
      } else if (borderlineRanges.length > 0) {
        note.classList.add("is-borderline");
        note.textContent = `K 1,00–1,15: ${formatRanges(controlId, borderlineRanges)}; зеленой зоны нет`;
      } else {
        note.classList.add("is-risk");
        note.textContent = "Позитивных значений нет при текущих остальных параметрах";
      }
      input.title = note.textContent;
    });
  }

  function setValueTone(element, value, borderlineAt = 0) {
    element.classList.remove("value-positive", "value-negative", "value-borderline");
    if (value > borderlineAt) element.classList.add("value-positive");
    else if (value < borderlineAt) element.classList.add("value-negative");
    else element.classList.add("value-borderline");
  }

  function updateSummary(state, result) {
    document.querySelector("#kpiRevenue").textContent = formatEuro(result.revenueNet);
    document.querySelector("#kpiGross").textContent =
      `${formatEuro(result.grossBoxOffice)} gross box office`;
    document.querySelector("#kpiTickets").textContent = formatNumber(result.soldTickets);
    document.querySelector("#kpiSeatUtilization").textContent =
      `${formatNumber(result.soldTickets)} из ${formatNumber(state.capacity)} мест`;

    const npatElement = document.querySelector("#kpiNpat");
    npatElement.textContent = formatEuro(result.npat);
    setValueTone(npatElement, result.npat);

    const monthlyNpat = document.querySelector("#kpiMonthlyNpat");
    monthlyNpat.textContent = `${formatEuro(result.monthlyNpat)} в месяц`;
    setValueTone(monthlyNpat, result.monthlyNpat);

    const coefficientElement = document.querySelector("#kpiCoefficient");
    coefficientElement.textContent = `${number2.format(result.coefficient)}×`;
    setValueTone(coefficientElement, result.coefficient, 1);

    const fundElement = document.querySelector("#kpiFund");
    fundElement.textContent = formatEuro(result.monthlyFund);
    setValueTone(fundElement, result.monthlyFund);

    const be = breakEvenOccupancy(state, 1);
    const beTarget = breakEvenOccupancy(state, TARGET_K);
    document.querySelector("#kpiBreakEven").textContent =
      be == null ? ">99%" : formatPercent(be, 1);
    document.querySelector("#kpiBreakEvenMeta").textContent =
      beTarget == null
        ? "target K = 1,15 недостижим"
        : `target K = 1,15 при ${formatPercent(beTarget, 1)}`;

    const health = classifyK(result.coefficient);
    const badge = document.querySelector("#healthBadge");
    badge.classList.remove("is-safe", "is-risk");
    const healthLabels = {
      safe: "Устойчивая конфигурация",
      borderline: "Пограничная конфигурация",
      risk: "Нерентабельная конфигурация",
    };
    if (health === "safe") badge.classList.add("is-safe");
    if (health === "risk") badge.classList.add("is-risk");
    document.querySelector("#healthLabel").textContent = healthLabels[health];

    const banner = document.querySelector("#insightBanner");
    banner.classList.remove("is-safe", "is-risk");
    if (health === "safe") banner.classList.add("is-safe");
    if (health === "risk") banner.classList.add("is-risk");

    let message = "";
    if (health === "safe") {
      message =
        `Конфигурация покрывает все расходы и налоги: K = ${number2.format(result.coefficient)}×. ` +
        `После сохранения целевой маржи фонд получает ${formatEuro(result.monthlyFund)} в месяц.`;
    } else if (health === "borderline") {
      const gap = Math.max(0, TARGET_K * result.allInCost - result.revenueNet);
      message =
        `Проект прибыльный, но не достигает целевого K = 1,15. ` +
        `Для целевой устойчивости требуется еще ${formatEuro(gap)} net revenue на event или эквивалентное снижение затрат.`;
    } else {
      const gap = Math.max(0, result.allInCost - result.revenueNet);
      message =
        `Выручка не покрывает all-in cost: дефицит ${formatEuro(gap)} на event. ` +
        `Не запускать без presale, более дешевой аренды или подписанного B2B revenue.`;
    }
    document.querySelector("#insightText").textContent = message;
  }

  function updateMetrics(state, result) {
    document.querySelector("#metricVenue").textContent = formatEuro(result.expenses.venue);
    document.querySelector("#metricMusicians").textContent = formatEuro(
      result.artisticFees + result.employerSocial,
    );
    document.querySelector("#metricProduction").textContent = formatEuro(result.expenses.production);
    document.querySelector("#metricMarketing").textContent = formatEuro(result.expenses.marketing);

    document.querySelector("#leadSalaryValue").textContent = formatEuro(result.leadMusicianFees);
    document.querySelector("#leadSalaryMeta").textContent =
      `${state.leadMusicians} × ${formatEuro(state.leadFee)}`;
    document.querySelector("#ensembleSalaryValue").textContent = formatEuro(
      result.ensembleMusicianFees,
    );
    document.querySelector("#ensembleSalaryMeta").textContent =
      `${result.ensembleMusicians} × ${formatEuro(state.ensembleFee)}`;
    document.querySelector("#principalSalaryValue").textContent = formatEuro(
      result.principalConductorFees,
    );
    document.querySelector("#principalSalaryMeta").textContent =
      `${state.principalConductorCount} × ${formatEuro(state.principalConductorFee)}`;
    document.querySelector("#assistantSalaryValue").textContent = formatEuro(
      result.assistantConductorFees,
    );
    document.querySelector("#assistantSalaryMeta").textContent =
      `${state.assistantConductorCount} × ${formatEuro(state.assistantConductorFee)}`;
    document.querySelector("#choralSalaryValue").textContent = formatEuro(
      result.choralConductorFees,
    );
    document.querySelector("#choralSalaryMeta").textContent =
      `${state.choralConductorCount} × ${formatEuro(state.choralConductorFee)}`;
    document.querySelector("#socialSalaryValue").textContent = formatEuro(result.employerSocial);
    const conductorCount =
      state.principalConductorCount +
      state.assistantConductorCount +
      state.choralConductorCount;
    document.querySelector("#salarySubtitle").textContent =
      `${formatNumber(state.totalMusicians)} ${countedWord(state.totalMusicians, ["музыкант", "музыканта", "музыкантов"])} + ` +
      `${formatNumber(conductorCount)} ${countedWord(conductorCount, ["дирижёр", "дирижёра", "дирижёров"])}`;
    document.querySelector("#totalMusiciansValue").textContent =
      `${formatNumber(state.totalMusicians)} ${countedWord(state.totalMusicians, ["человек", "человека", "человек"])}`;
    document.querySelector("#totalConductorsValue").textContent =
      `${formatNumber(conductorCount)} ${countedWord(conductorCount, ["человек", "человека", "человек"])}`;
    document.querySelector("#monthlySalaryValue").textContent = formatEuro(
      (result.artisticFees + result.employerSocial) * state.events,
    );
    document.querySelector("#irpfWithholdingValue").textContent = formatEuro(result.irpfWithheld);

    const leadSegment = document.querySelector("#leadSalarySegment");
    const ensembleSegment = document.querySelector("#ensembleSalarySegment");
    const principalSegment = document.querySelector("#principalSalarySegment");
    const assistantSegment = document.querySelector("#assistantSalarySegment");
    const choralSegment = document.querySelector("#choralSalarySegment");
    const socialSegment = document.querySelector("#socialSalarySegment");
    leadSegment.style.flexGrow = String(Math.max(1, result.leadMusicianFees));
    leadSegment.style.flexBasis = "132px";
    ensembleSegment.style.flexGrow = String(Math.max(1, result.ensembleMusicianFees));
    ensembleSegment.style.flexBasis = "132px";
    [
      [principalSegment, result.principalConductorFees],
      [assistantSegment, result.assistantConductorFees],
      [choralSegment, result.choralConductorFees],
    ].forEach(([segment, value]) => {
      segment.style.flexGrow = String(Math.max(1, value));
      segment.style.flexBasis = "132px";
      segment.classList.toggle("is-zero", value === 0);
    });
    socialSegment.style.flexGrow = String(Math.max(1, result.employerSocial));
    socialSegment.style.flexBasis = "132px";
    socialSegment.classList.toggle("is-zero", result.employerSocial === 0);
  }

  function updateMarketing(state, result) {
    const responseOccupancy = marketingResponse(result.baseMarketing, state.capacity);
    const incrementalPaidTickets = Math.max(
      1,
      roundTickets(state.capacity, responseOccupancy) - roundTickets(state.capacity, 0.45),
    );
    document.querySelector("#decisionAdBase").textContent = formatEuro(result.baseMarketing);
    document.querySelector("#decisionAdPlan").textContent = state.adErrorFactor
      ? `${formatEuro(result.expenses.marketing)} (1,5×)`
      : formatEuro(result.expenses.marketing);
    document.querySelector("#decisionAdOptimal").textContent = formatEuro(result.optimalMarketing);
    document.querySelector("#decisionAdOccupancy").textContent = formatPercent(
      responseOccupancy,
      1,
    );
    document.querySelector("#decisionCostPerSale").textContent = formatEuro(
      result.expenses.marketing / incrementalPaidTickets,
      2,
    );
  }

  function updatePartners(state, result) {
    const safeWallet = safePartnerWallet(state);
    const usage = safeWallet > 0 ? result.actualPartnerWallet / safeWallet : Number.POSITIVE_INFINITY;

    document.querySelector("#partnerTourValue").textContent = formatEuro(result.expenses.tourism);
    document.querySelector("#partnerTourMeta").textContent =
      `${formatPercent(state.tourShare)} продаж × ${formatPercent(state.tourCommission)}`;
    document.querySelector("#partnerAgentValue").textContent = formatEuro(result.expenses.agents);
    document.querySelector("#partnerAgentMeta").textContent =
      `${formatPercent(state.agentShare)} продаж × ${formatPercent(state.agentCommission)}`;
    document.querySelector("#partnerCateringValue").textContent = formatEuro(
      result.expenses.catering,
    );
    document.querySelector("#partnerCateringMeta").textContent =
      `${formatEuro(state.catering, 2)} × ${formatNumber(result.soldTickets)} гостей`;
    document.querySelector("#partnerSafeValue").textContent = formatEuro(safeWallet);

    const gaugeValue = Number.isFinite(usage) ? Math.max(0, Math.min(1, usage)) : 1;
    const gaugePath = document.querySelector("#partnerGaugePath");
    gaugePath.style.strokeDashoffset = String(283 * (1 - gaugeValue));
    gaugePath.style.stroke =
      safeWallet === 0 || usage > 1 ? COLORS.red : usage > 0.8 ? COLORS.gold : COLORS.purple;
    document.querySelector("#partnerGaugeValue").textContent =
      safeWallet === 0 ? "N/A" : formatPercent(usage);

    const callout = document.querySelector("#partnerCallout");
    const calloutTitle = document.querySelector("#partnerCalloutTitle");
    const calloutText = document.querySelector("#partnerCalloutText");
    callout.classList.remove("callout-warning", "callout-neutral");
    if (safeWallet === 0) {
      callout.classList.add("callout-warning");
      calloutTitle.textContent = "Партнерский бюджет небезопасен";
      calloutText.textContent =
        "Core economics не достигает K = 1,15 даже без партнеров. Комиссии допустимы только из дополнительной sourced revenue.";
    } else if (usage <= 1) {
      calloutTitle.textContent = "Кошелек сохраняет целевую маржу";
      calloutText.textContent =
        `Использовано ${formatPercent(usage)} safe wallet; запас составляет ${formatEuro(Math.max(0, safeWallet - result.actualPartnerWallet))} на event.`;
    } else {
      callout.classList.add("callout-warning");
      calloutTitle.textContent = "Кошелек превышен";
      calloutText.textContent =
        `Перерасход ${formatEuro(result.actualPartnerWallet - safeWallet)} на event снижает K ниже 1,15.`;
    }
  }

  function updateTaxes(result) {
    document.querySelector("#taxOutputVat").textContent = formatEuro(result.outputVat);
    document.querySelector("#taxInputVat").textContent = formatEuro(result.inputVat);
    document.querySelector("#taxVatBalance").textContent = formatEuro(result.vatBalance);
    document.querySelector("#taxCorporate").textContent = formatEuro(result.incomeTax);
    document.querySelector("#taxIrpf").textContent = formatEuro(result.irpfWithheld);
    document.querySelector("#taxSocial").textContent = formatEuro(result.employerSocial);
    setValueTone(document.querySelector("#taxVatBalance"), -result.vatBalance);
  }

  function svgMarkup(width, height, title, description, content) {
    return `
      <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" preserveAspectRatio="xMidYMid meet">
        <title>${escapeHtml(title)}</title>
        <desc>${escapeHtml(description)}</desc>
        ${content}
      </svg>
    `;
  }

  function tickValues(min, max, count = 5) {
    const span = max - min || 1;
    const rough = span / Math.max(1, count - 1);
    const power = 10 ** Math.floor(Math.log10(Math.abs(rough)));
    const normalized = rough / power;
    let nice = 1;
    if (normalized >= 5) nice = 5;
    else if (normalized >= 2) nice = 2;
    const step = nice * power;
    const start = Math.floor(min / step) * step;
    const end = Math.ceil(max / step) * step;
    const values = [];
    for (let value = start; value <= end + step * 0.1; value += step) {
      values.push(value);
      if (values.length > 20) break;
    }
    return values;
  }

  function renderWaterfall(result) {
    const container = document.querySelector("#waterfallChart");
    const width = 760;
    const height = 360;
    const margin = { top: 24, right: 18, bottom: 72, left: 60 };
    const plotW = width - margin.left - margin.right;
    const plotH = height - margin.top - margin.bottom;
    const items = [
      { label: ["Net", "выручка"], value: result.revenueNet, total: true, color: COLORS.blue },
      { label: ["Аренда"], value: -result.expenses.venue, color: COLORS.orange },
      {
        label: ["Артисты"],
        value: -(result.expenses.musicians + result.expenses.employerSocial),
        color: COLORS.orange,
      },
      { label: ["Продакшн"], value: -result.expenses.production, color: COLORS.orange },
      { label: ["Маркетинг"], value: -result.expenses.marketing, color: COLORS.orange },
      {
        label: ["SGAE +", "комиссии"],
        value: -(
          result.expenses.sgae +
          result.expenses.ticketing +
          result.expenses.refundReserve
        ),
        color: COLORS.orange,
      },
      {
        label: ["Партнеры"],
        value: -(
          result.expenses.tourism + result.expenses.agents + result.expenses.catering
        ),
        color: COLORS.orange,
      },
      { label: ["Overhead"], value: -result.expenses.overhead, color: COLORS.orange },
      { label: ["Налог"], value: -result.incomeTax, color: COLORS.orange },
      {
        label: ["NPAT"],
        value: result.npat,
        final: true,
        color: result.npat >= 0 ? COLORS.green : COLORS.red,
      },
    ];

    let cumulative = 0;
    const bars = items.map((item, index) => {
      let start = 0;
      let end = item.value;
      if (index === 0) {
        cumulative = item.value;
      } else if (item.final) {
        start = 0;
        end = item.value;
      } else {
        start = cumulative;
        cumulative += item.value;
        end = cumulative;
      }
      return { ...item, start, end };
    });

    const extrema = bars.flatMap((bar) => [bar.start, bar.end]);
    const minY = Math.min(0, ...extrema);
    const maxY = Math.max(1, ...extrema);
    const padding = (maxY - minY) * 0.08;
    const domainMin = minY - padding;
    const domainMax = maxY + padding;
    const y = (value) =>
      margin.top + ((domainMax - value) / (domainMax - domainMin)) * plotH;
    const step = plotW / bars.length;
    const barW = Math.min(48, step * 0.62);

    let content = "";
    tickValues(domainMin, domainMax, 5).forEach((tick) => {
      if (tick < domainMin || tick > domainMax) return;
      const yy = y(tick);
      content += `<line class="${Math.abs(tick) < 0.001 ? "zero-line" : "grid-line"}" x1="${margin.left}" y1="${yy}" x2="${width - margin.right}" y2="${yy}"></line>`;
      content += `<text x="${margin.left - 8}" y="${yy + 3}" text-anchor="end">${escapeHtml(formatCompactEuro(tick))}</text>`;
    });

    bars.forEach((bar, index) => {
      const x = margin.left + index * step + (step - barW) / 2;
      const top = y(Math.max(bar.start, bar.end));
      const bottom = y(Math.min(bar.start, bar.end));
      const rectHeight = Math.max(2, bottom - top);
      const tip = `${bar.label.join(" ")}: ${formatEuro(bar.value)}`;

      if (index > 1 && !bar.final) {
        const connectorY = y(bar.start);
        const previousX = margin.left + (index - 1) * step + (step + barW) / 2;
        content += `<line x1="${previousX}" y1="${connectorY}" x2="${x}" y2="${connectorY}" stroke="${COLORS.greyLight}" stroke-width="1" stroke-dasharray="3 3"></line>`;
      }

      content += `
        <g data-tip="${escapeHtml(tip)}" tabindex="0" role="img" aria-label="${escapeHtml(tip)}">
          <rect x="${x}" y="${top}" width="${barW}" height="${rectHeight}" rx="3"
            fill="${bar.color}" fill-opacity="${bar.final || bar.total ? 0.92 : 0.78}"
            stroke="${bar.color}" stroke-width="1"></rect>
        </g>
      `;
      const labelY = bar.value >= 0 ? top - 6 : bottom + 13;
      content += `<text class="value-label" x="${x + barW / 2}" y="${labelY}" text-anchor="middle">${escapeHtml(formatCompactEuro(bar.value))}</text>`;
      bar.label.forEach((line, lineIndex) => {
        content += `<text x="${x + barW / 2}" y="${height - 38 + lineIndex * 12}" text-anchor="middle">${escapeHtml(line)}</text>`;
      });
    });

    container.innerHTML = svgMarkup(
      width,
      height,
      "Мост от выручки к чистой прибыли",
      "Waterfall показывает net revenue, последовательные расходы, налог и итоговый NPAT.",
      content,
    );
  }

  function renderExpenseChart(result) {
    const container = document.querySelector("#expenseChart");
    const width = 480;
    const height = 360;
    const margin = { top: 12, right: 58, bottom: 24, left: 118 };
    const plotW = width - margin.left - margin.right;
    const labels = {
      venue: "Аренда",
      musicians: "Артисты / дирижёры",
      employerSocial: "Employer SS",
      production: "Продакшн",
      marketing: "Маркетинг",
      sgae: "SGAE",
      ticketing: "Ticketing",
      refundReserve: "Refund reserve",
      tourism: "Туркомпании",
      agents: "Агенты",
      catering: "Кейтеринг",
      overhead: "Overhead",
    };
    const rows = Object.entries(result.expenses)
      .map(([key, value]) => ({ key, label: labels[key], value }))
      .filter((item) => item.value > 0)
      .sort((a, b) => b.value - a.value);

    const top = rows.slice(0, 8);
    const remainder = rows.slice(8).reduce((sum, item) => sum + item.value, 0);
    if (remainder > 0) top.push({ key: "other", label: "Прочее", value: remainder });

    const rowH = 31;
    const actualHeight = Math.max(height, margin.top + top.length * rowH + margin.bottom);
    const max = Math.max(...top.map((item) => item.value), 1);
    let content = "";

    top.forEach((item, index) => {
      const y = margin.top + index * rowH + 5;
      const barW = Math.max(2, (item.value / max) * plotW);
      const color = item.key === "other" ? COLORS.grey : COLORS.blue;
      const tip = `${item.label}: ${formatEuro(item.value)} (${formatPercent(item.value / result.opex, 1)})`;
      content += `<text x="${margin.left - 10}" y="${y + 14}" text-anchor="end">${escapeHtml(item.label)}</text>`;
      content += `<rect x="${margin.left}" y="${y}" width="${plotW}" height="19" rx="3" fill="${COLORS.grid}"></rect>`;
      content += `
        <g data-tip="${escapeHtml(tip)}" tabindex="0" role="img" aria-label="${escapeHtml(tip)}">
          <rect x="${margin.left}" y="${y}" width="${barW}" height="19" rx="3" fill="${color}" fill-opacity="0.86"></rect>
        </g>
      `;
      content += `<text class="value-label" x="${Math.min(width - 4, margin.left + barW + 7)}" y="${y + 14}">${escapeHtml(formatCompactEuro(item.value))}</text>`;
    });

    container.innerHTML = svgMarkup(
      width,
      actualHeight,
      "Структура операционных расходов",
      "Горизонтальные бары ранжируют категории по стоимости на одно событие.",
      content,
    );
  }

  function scenarioState(key) {
    const preset = PRESETS[key];
    return {
      ...preset,
      occupancy: preset.occupancy / 100,
      musicianMode: "invoice",
      tourShare: 0.2,
      tourCommission: 0.1,
      agentShare: 0.1,
      agentCommission: 0.05,
      catering: 1.5,
      taxMode: "micro_2026",
      adErrorFactor: false,
      customMarketing: null,
    };
  }

  function renderScenarioChart(state, result) {
    const container = document.querySelector("#scenarioChart");
    const width = 920;
    const height = 330;
    const margin = { top: 18, right: 18, bottom: 60, left: 70 };
    const plotW = width - margin.left - margin.right;
    const plotH = height - margin.top - margin.bottom;
    const rows = SCENARIOS.map(([label, key]) => ({
      label,
      key,
      result: calculate(scenarioState(key)),
    }));
    rows.push({ label: "Текущий", key: "current", result });

    const values = rows.flatMap((row) => [row.result.monthlyNpat, row.result.monthlyFund]);
    const min = Math.min(0, ...values);
    const max = Math.max(1, ...values);
    const padding = (max - min) * 0.08;
    const domainMin = min - padding;
    const domainMax = max + padding;
    const y = (value) =>
      margin.top + ((domainMax - value) / (domainMax - domainMin)) * plotH;
    const groupStep = plotW / rows.length;
    const barW = Math.min(30, groupStep * 0.28);
    let content = "";

    tickValues(domainMin, domainMax, 5).forEach((tick) => {
      if (tick < domainMin || tick > domainMax) return;
      const yy = y(tick);
      content += `<line class="${Math.abs(tick) < 0.001 ? "zero-line" : "grid-line"}" x1="${margin.left}" y1="${yy}" x2="${width - margin.right}" y2="${yy}"></line>`;
      content += `<text x="${margin.left - 9}" y="${yy + 3}" text-anchor="end">${escapeHtml(formatCompactEuro(tick))}</text>`;
    });

    rows.forEach((row, index) => {
      const center = margin.left + index * groupStep + groupStep / 2;
      const valuesForBars = [
        { value: row.result.monthlyNpat, color: COLORS.blue, label: "NPAT" },
        { value: row.result.monthlyFund, color: COLORS.purple, label: "Фонд" },
      ];
      if (row.key === "current") {
        content += `<rect x="${center - groupStep * 0.43}" y="${margin.top - 5}" width="${groupStep * 0.86}" height="${plotH + 10}" rx="6" fill="none" stroke="${COLORS.ink}" stroke-width="1.5" stroke-dasharray="4 3"></rect>`;
      }

      valuesForBars.forEach((bar, barIndex) => {
        const x = center + (barIndex === 0 ? -barW - 2 : 2);
        const yy = y(Math.max(bar.value, 0));
        const heightBar = Math.max(2, Math.abs(y(bar.value) - y(0)));
        const tip = `${row.label} — ${bar.label}: ${formatEuro(bar.value)}`;
        content += `
          <g data-tip="${escapeHtml(tip)}" tabindex="0" role="img" aria-label="${escapeHtml(tip)}">
            <rect x="${x}" y="${yy}" width="${barW}" height="${heightBar}" rx="2"
              fill="${bar.color}" fill-opacity="0.86"></rect>
          </g>
        `;
      });

      const shortLabel =
        row.key === "pessimistic"
          ? "Песс."
          : row.key === "optimistic"
            ? "Оптим."
            : row.key === "realistic"
              ? "Реал."
              : row.key === "current"
                ? "Текущий"
                : row.key === "base"
                  ? "База"
                  : "Макс.";
      content += `<text x="${center}" y="${height - 30}" text-anchor="middle">${shortLabel}</text>`;
      content += `<text class="axis-label" x="${center}" y="${height - 16}" text-anchor="middle">${number2.format(row.result.coefficient)}×</text>`;
    });

    container.innerHTML = svgMarkup(
      width,
      height,
      "Месячный результат сценариев",
      "Сгруппированные бары сравнивают NPAT и фонд пяти фиксированных сценариев с текущей конфигурацией.",
      content,
    );
  }

  function heatColor(k) {
    const stops = [
      { at: 0.6, rgb: [232, 162, 145] },
      { at: 1.0, rgb: [244, 216, 165] },
      { at: 1.15, rgb: [229, 237, 192] },
      { at: 1.85, rgb: [148, 202, 168] },
    ];
    if (k <= stops[0].at) return `rgb(${stops[0].rgb.join(",")})`;
    if (k >= stops.at(-1).at) return `rgb(${stops.at(-1).rgb.join(",")})`;
    for (let i = 0; i < stops.length - 1; i += 1) {
      const a = stops[i];
      const b = stops[i + 1];
      if (k >= a.at && k <= b.at) {
        const t = (k - a.at) / (b.at - a.at);
        const rgb = a.rgb.map((value, channel) =>
          Math.round(value + (b.rgb[channel] - value) * t),
        );
        return `rgb(${rgb.join(",")})`;
      }
    }
    return COLORS.greyLight;
  }

  function renderHeatmap(state) {
    const container = document.querySelector("#priceOccupancyHeatmap");
    const prices = [...new Set([5, 20, 35, 50, 65, 80, 100, state.ticketPrice])].sort(
      (a, b) => a - b,
    );
    const occupancies = [
      ...new Set([0.05, 0.25, 0.5, 0.7, 0.85, 1, state.occupancy]),
    ].sort((a, b) => a - b);
    container.style.gridTemplateColumns = `55px repeat(${prices.length}, minmax(43px, 1fr))`;
    let html = `<div class="heat-axis heat-corner">O \\ P</div>`;
    prices.forEach((price) => {
      html += `<div class="heat-axis">${formatEuro(price)}</div>`;
    });
    occupancies.forEach((occupancy) => {
      html += `<div class="heat-axis">${formatPercent(occupancy)}</div>`;
      prices.forEach((price) => {
        const outcome = calculate({ ...state, occupancy, ticketPrice: price });
        const current =
          Math.abs(state.occupancy - occupancy) < 0.001 &&
          Math.abs(state.ticketPrice - price) < 0.001;
        const tip =
          `${formatEuro(price)}, ${formatPercent(occupancy)}: ` +
          `K ${number2.format(outcome.coefficient)}×; NPAT ${formatEuro(outcome.npat)}`;
        html += `
          <div class="heat-cell${current ? " is-current" : ""}"
            style="background:${heatColor(outcome.coefficient)}"
            data-tip="${escapeHtml(tip)}" tabindex="0"
            role="img" aria-label="${escapeHtml(tip)}">
            ${number2.format(outcome.coefficient)}×
          </div>
        `;
      });
    });
    container.innerHTML = html;
  }

  function renderCapacityChart(state) {
    const container = document.querySelector("#capacityChart");
    const width = 920;
    const height = 330;
    const margin = { top: 18, right: 22, bottom: 52, left: 70 };
    const plotW = width - margin.left - margin.right;
    const plotH = height - margin.top - margin.bottom;
    const capacities = [30, 100, 250, 500, 750, 1000, 1250, 1500, 1750, 2000];
    const rents = [
      { value: 2, color: COLORS.blue, dash: "" },
      { value: 10, color: COLORS.purple, dash: "7 4" },
      { value: 20, color: COLORS.orange, dash: "3 3" },
      { value: 35, color: COLORS.grey, dash: "9 4 2 4" },
    ];
    const series = rents.map((rent) => ({
      ...rent,
      values: capacities.map((capacity) =>
        calculate({ ...state, capacity, rent: rent.value }).npat,
      ),
    }));
    const all = series.flatMap((item) => item.values);
    all.push(calculate(state).npat);
    const min = Math.min(0, ...all);
    const max = Math.max(1, ...all);
    const padding = (max - min) * 0.08;
    const domainMin = min - padding;
    const domainMax = max + padding;
    const x = (capacity) =>
      margin.left + ((capacity - capacities[0]) / (capacities.at(-1) - capacities[0])) * plotW;
    const y = (value) =>
      margin.top + ((domainMax - value) / (domainMax - domainMin)) * plotH;
    let content = "";

    tickValues(domainMin, domainMax, 5).forEach((tick) => {
      if (tick < domainMin || tick > domainMax) return;
      const yy = y(tick);
      content += `<line class="${Math.abs(tick) < 0.001 ? "zero-line" : "grid-line"}" x1="${margin.left}" y1="${yy}" x2="${width - margin.right}" y2="${yy}"></line>`;
      content += `<text x="${margin.left - 9}" y="${yy + 3}" text-anchor="end">${escapeHtml(formatCompactEuro(tick))}</text>`;
    });

    [30, 500, 1000, 1500, 2000].forEach((capacity) => {
      const xx = x(capacity);
      content += `<line class="grid-line" x1="${xx}" y1="${margin.top}" x2="${xx}" y2="${height - margin.bottom}"></line>`;
      content += `<text x="${xx}" y="${height - 29}" text-anchor="middle">${formatNumber(capacity)}</text>`;
    });
    content += `<text class="axis-label" x="${margin.left + plotW / 2}" y="${height - 8}" text-anchor="middle">Вместимость, мест</text>`;

    series.forEach((item) => {
      const points = capacities.map((capacity, index) => `${x(capacity)},${y(item.values[index])}`);
      content += `<polyline points="${points.join(" ")}" fill="none" stroke="${item.color}" stroke-width="2.2" stroke-dasharray="${item.dash}"></polyline>`;
      capacities.forEach((capacity, index) => {
        const tip = `${formatNumber(capacity)} мест, rent ${formatEuro(item.value)}: NPAT ${formatEuro(item.values[index])}`;
        content += `<circle data-tip="${escapeHtml(tip)}" tabindex="0" role="img" aria-label="${escapeHtml(tip)}" cx="${x(capacity)}" cy="${y(item.values[index])}" r="3.2" fill="${COLORS.white}" stroke="${item.color}" stroke-width="1.8"></circle>`;
      });
    });

    const currentX = x(state.capacity);
    const currentY = y(calculate(state).npat);
    const currentTip = `Текущий зал: ${formatNumber(state.capacity)} мест; NPAT ${formatEuro(calculate(state).npat)}`;
    content += `<circle data-tip="${escapeHtml(currentTip)}" tabindex="0" role="img" aria-label="${escapeHtml(currentTip)}" cx="${currentX}" cy="${currentY}" r="6" fill="${COLORS.ink}" stroke="${COLORS.white}" stroke-width="2.2"></circle>`;

    container.innerHTML = svgMarkup(
      width,
      height,
      "Прибыль по вместимости и аренде",
      "Четыре линии показывают NPAT на одно событие при аренде 2, 10, 20 и 35 евро за место.",
      content,
    );
  }

  function renderMarketingChart(state) {
    const container = document.querySelector("#marketingChart");
    const width = 820;
    const height = 370;
    const margin = { top: 20, right: 70, bottom: 54, left: 58 };
    const plotW = width - margin.left - margin.right;
    const plotH = height - margin.top - margin.bottom;
    const currentBudget =
      state.customMarketing == null ? recommendedMarketing(state) : state.customMarketing;
    const optimal = optimalAdBudget(state);
    const maxBudget = Math.min(12_000, Math.max(2000, currentBudget * 1.8, optimal * 1.5, state.capacity * 4));
    const budgets = Array.from({ length: 21 }, (_, index) => (maxBudget * index) / 20);
    const occupancies = budgets.map((budget) => marketingResponse(budget, state.capacity));
    const profits = budgets.map((budget, index) =>
      calculate({
        ...state,
        occupancy: occupancies[index],
        customMarketing: budget,
      }).npat,
    );
    const profitMin = Math.min(0, ...profits);
    const profitMax = Math.max(1, ...profits);
    const profitPadding = (profitMax - profitMin) * 0.08;
    const x = (value) => margin.left + (value / maxBudget) * plotW;
    const yOcc = (value) => margin.top + ((0.78 - value) / (0.78 - 0.42)) * plotH;
    const yProfit = (value) =>
      margin.top +
      ((profitMax + profitPadding - value) /
        (profitMax + profitPadding - (profitMin - profitPadding))) *
        plotH;
    let content = "";

    [0.45, 0.55, 0.65, 0.75].forEach((tick) => {
      const yy = yOcc(tick);
      content += `<line class="grid-line" x1="${margin.left}" y1="${yy}" x2="${width - margin.right}" y2="${yy}"></line>`;
      content += `<text x="${margin.left - 8}" y="${yy + 3}" text-anchor="end">${formatPercent(tick)}</text>`;
    });
    tickValues(profitMin - profitPadding, profitMax + profitPadding, 5).forEach((tick) => {
      if (tick < profitMin - profitPadding || tick > profitMax + profitPadding) return;
      const yy = yProfit(tick);
      content += `<text x="${width - margin.right + 8}" y="${yy + 3}" text-anchor="start">${escapeHtml(formatCompactEuro(tick))}</text>`;
    });
    [0, 0.25, 0.5, 0.75, 1].forEach((fraction) => {
      const budget = maxBudget * fraction;
      const xx = x(budget);
      content += `<line class="grid-line" x1="${xx}" y1="${margin.top}" x2="${xx}" y2="${height - margin.bottom}"></line>`;
      content += `<text x="${xx}" y="${height - 29}" text-anchor="middle">${escapeHtml(formatCompactEuro(budget))}</text>`;
    });
    content += `<text class="axis-label" x="${margin.left + plotW / 2}" y="${height - 8}" text-anchor="middle">Базовый paid media / event</text>`;

    const occupancyPoints = budgets.map((budget, index) => `${x(budget)},${yOcc(occupancies[index])}`);
    const profitPoints = budgets.map((budget, index) => `${x(budget)},${yProfit(profits[index])}`);
    content += `<polyline points="${occupancyPoints.join(" ")}" fill="none" stroke="${COLORS.blue}" stroke-width="2.4"></polyline>`;
    content += `<polyline points="${profitPoints.join(" ")}" fill="none" stroke="${COLORS.purple}" stroke-width="2.4" stroke-dasharray="7 4"></polyline>`;

    budgets.forEach((budget, index) => {
      const actualExpense = budget * (state.adErrorFactor ? AD_ERROR_MULTIPLIER : 1);
      const tip =
        `${formatEuro(budget)} base / ${formatEuro(actualExpense)} expense: ` +
        `paid occupancy ${formatPercent(occupancies[index], 1)}; ` +
        `NPAT ${formatEuro(profits[index])}`;
      content += `<circle data-tip="${escapeHtml(tip)}" tabindex="0" role="img" aria-label="${escapeHtml(tip)}" cx="${x(budget)}" cy="${yProfit(profits[index])}" r="3.1" fill="${COLORS.white}" stroke="${COLORS.purple}" stroke-width="1.5"></circle>`;
    });

    const currentOcc = marketingResponse(currentBudget, state.capacity);
    const currentProfit = calculate({
      ...state,
      occupancy: currentOcc,
      customMarketing: currentBudget,
    }).npat;
    const currentExpense = currentBudget * (state.adErrorFactor ? AD_ERROR_MULTIPLIER : 1);
    const currentTip =
      `Текущий бюджет ${formatEuro(currentBudget)} base / ${formatEuro(currentExpense)} expense: ` +
      `paid occupancy ${formatPercent(currentOcc, 1)}; NPAT ${formatEuro(currentProfit)}`;
    content += `<circle data-tip="${escapeHtml(currentTip)}" tabindex="0" role="img" aria-label="${escapeHtml(currentTip)}" cx="${x(Math.min(currentBudget, maxBudget))}" cy="${yProfit(currentProfit)}" r="6" fill="${COLORS.ink}" stroke="${COLORS.white}" stroke-width="2"></circle>`;

    const optimalClamped = Math.min(optimal, maxBudget);
    const optimalOcc = marketingResponse(optimalClamped, state.capacity);
    const optimalProfit = calculate({
      ...state,
      occupancy: optimalOcc,
      customMarketing: optimalClamped,
    }).npat;
    const optimalExpense = optimalClamped * (state.adErrorFactor ? AD_ERROR_MULTIPLIER : 1);
    const optimalTip =
      `Математический optimum ${formatEuro(optimal)} base / ${formatEuro(optimalExpense)} expense: ` +
      `paid occupancy ${formatPercent(optimalOcc, 1)}; NPAT ${formatEuro(optimalProfit)}`;
    content += `<circle data-tip="${escapeHtml(optimalTip)}" tabindex="0" role="img" aria-label="${escapeHtml(optimalTip)}" cx="${x(optimalClamped)}" cy="${yProfit(optimalProfit)}" r="5.5" fill="${COLORS.gold}" stroke="${COLORS.white}" stroke-width="2"></circle>`;

    container.innerHTML = svgMarkup(
      width,
      height,
      "Рекламная response curve",
      "Синяя линия показывает прогноз paid-media occupancy, фиолетовая — NPAT при соответствующей заполняемости.",
      content,
    );
  }

  function renderBreakEvenChart(state) {
    const container = document.querySelector("#breakEvenChart");
    const width = 920;
    const height = 320;
    const margin = { top: 18, right: 20, bottom: 52, left: 58 };
    const plotW = width - margin.left - margin.right;
    const plotH = height - margin.top - margin.bottom;
    const prices = [5, 20, 35, 50, 65, 80, 100];
    const breakEven = prices.map((price) =>
      breakEvenOccupancy({ ...state, ticketPrice: price }, 1),
    );
    const target = prices.map((price) =>
      breakEvenOccupancy({ ...state, ticketPrice: price }, TARGET_K),
    );
    const x = (price) =>
      margin.left + ((price - prices[0]) / (prices.at(-1) - prices[0])) * plotW;
    const y = (occupancy) => margin.top + ((1 - occupancy) / 0.95) * plotH;
    let content = "";

    [0.05, 0.25, 0.5, 0.75, 1].forEach((tick) => {
      const yy = y(tick);
      content += `<line class="grid-line" x1="${margin.left}" y1="${yy}" x2="${width - margin.right}" y2="${yy}"></line>`;
      content += `<text x="${margin.left - 8}" y="${yy + 3}" text-anchor="end">${formatPercent(tick)}</text>`;
    });
    const capY = y(1);
    content += `<line x1="${margin.left}" y1="${capY}" x2="${width - margin.right}" y2="${capY}" stroke="${COLORS.grey}" stroke-width="1.4" stroke-dasharray="6 4"></line>`;

    prices.forEach((price) => {
      const xx = x(price);
      content += `<line class="grid-line" x1="${xx}" y1="${margin.top}" x2="${xx}" y2="${height - margin.bottom}"></line>`;
      content += `<text x="${xx}" y="${height - 28}" text-anchor="middle">${formatEuro(price)}</text>`;
    });
    content += `<text class="axis-label" x="${margin.left + plotW / 2}" y="${height - 8}" text-anchor="middle">Цена билета с IVA</text>`;

    function segments(values) {
      const result = [];
      let current = [];
      values.forEach((value, index) => {
        if (value == null) {
          if (current.length > 1) result.push(current);
          current = [];
        } else {
          current.push([prices[index], value]);
        }
      });
      if (current.length > 1) result.push(current);
      return result;
    }

    [
      { values: breakEven, color: COLORS.orange, label: "Break-even" },
      { values: target, color: COLORS.green, label: "Target" },
    ].forEach((series) => {
      segments(series.values).forEach((segment) => {
        const points = segment.map(([price, value]) => `${x(price)},${y(value)}`);
        content += `<polyline points="${points.join(" ")}" fill="none" stroke="${series.color}" stroke-width="2.4"></polyline>`;
      });
      series.values.forEach((value, index) => {
        if (value == null) return;
        const tip = `${series.label}, билет ${formatEuro(prices[index])}: ${formatPercent(value, 1)}`;
        content += `<circle data-tip="${escapeHtml(tip)}" tabindex="0" role="img" aria-label="${escapeHtml(tip)}" cx="${x(prices[index])}" cy="${y(value)}" r="4" fill="${COLORS.white}" stroke="${series.color}" stroke-width="2"></circle>`;
      });
    });

    container.innerHTML = svgMarkup(
      width,
      height,
      "Пороговая заполняемость по цене билета",
      "Линии показывают необходимую заполняемость для безубыточности и целевого коэффициента 1,15.",
      content,
    );
  }

  function renderFundChart(result) {
    const container = document.querySelector("#fundChart");
    const width = 720;
    const height = 310;
    const margin = { top: 18, right: 18, bottom: 50, left: 70 };
    const plotW = width - margin.left - margin.right;
    const plotH = height - margin.top - margin.bottom;
    const months = Array.from({ length: 12 }, (_, index) => index + 1);
    const fund = months.map((month) => result.monthlyFund * month);
    const npat = months.map((month) => result.monthlyNpat * month);
    const min = Math.min(0, ...fund, ...npat);
    const max = Math.max(1, ...fund, ...npat);
    const padding = (max - min) * 0.08;
    const domainMin = min - padding;
    const domainMax = max + padding;
    const x = (month) => margin.left + ((month - 1) / 11) * plotW;
    const y = (value) =>
      margin.top + ((domainMax - value) / (domainMax - domainMin)) * plotH;
    let content = "";

    tickValues(domainMin, domainMax, 5).forEach((tick) => {
      if (tick < domainMin || tick > domainMax) return;
      const yy = y(tick);
      content += `<line class="${Math.abs(tick) < 0.001 ? "zero-line" : "grid-line"}" x1="${margin.left}" y1="${yy}" x2="${width - margin.right}" y2="${yy}"></line>`;
      content += `<text x="${margin.left - 8}" y="${yy + 3}" text-anchor="end">${escapeHtml(formatCompactEuro(tick))}</text>`;
    });
    [1, 3, 6, 9, 12].forEach((month) => {
      content += `<text x="${x(month)}" y="${height - 26}" text-anchor="middle">${month}</text>`;
    });
    content += `<text class="axis-label" x="${margin.left + plotW / 2}" y="${height - 7}" text-anchor="middle">Месяц</text>`;

    [
      { values: fund, color: COLORS.purple, label: "Фонд", dash: "" },
      { values: npat, color: COLORS.green, label: "NPAT", dash: "7 4" },
    ].forEach((series) => {
      const points = months.map((month, index) => `${x(month)},${y(series.values[index])}`);
      content += `<polyline points="${points.join(" ")}" fill="none" stroke="${series.color}" stroke-width="2.4" stroke-dasharray="${series.dash}"></polyline>`;
      months.forEach((month, index) => {
        const tip = `${series.label}, месяц ${month}: ${formatEuro(series.values[index])}`;
        content += `<circle data-tip="${escapeHtml(tip)}" tabindex="0" role="img" aria-label="${escapeHtml(tip)}" cx="${x(month)}" cy="${y(series.values[index])}" r="3.2" fill="${COLORS.white}" stroke="${series.color}" stroke-width="1.7"></circle>`;
      });
    });

    container.innerHTML = svgMarkup(
      width,
      height,
      "Накопление фонда и NPAT",
      "Линии показывают кумулятивный финансовый результат за двенадцать месяцев.",
      content,
    );
  }

  function renderTaxModeChart(state) {
    const container = document.querySelector("#taxModeChart");
    const width = 700;
    const height = 310;
    const margin = { top: 18, right: 20, bottom: 64, left: 70 };
    const plotW = width - margin.left - margin.right;
    const plotH = height - margin.top - margin.bottom;
    const rows = [
      ["Новая 15%", "newco_15"],
      ["Micro 19/21%", "micro_2026"],
      ["Общий 25%", "general_25"],
    ].map(([label, mode]) => ({
      label,
      mode,
      result: calculate({ ...state, taxMode: mode }),
    }));
    const values = rows.map((row) => row.result.npat);
    const min = Math.min(0, ...values);
    const max = Math.max(1, ...values);
    const padding = (max - min) * 0.1;
    const domainMin = min - padding;
    const domainMax = max + padding;
    const y = (value) =>
      margin.top + ((domainMax - value) / (domainMax - domainMin)) * plotH;
    const step = plotW / rows.length;
    const barW = Math.min(100, step * 0.48);
    let content = "";

    tickValues(domainMin, domainMax, 5).forEach((tick) => {
      if (tick < domainMin || tick > domainMax) return;
      const yy = y(tick);
      content += `<line class="${Math.abs(tick) < 0.001 ? "zero-line" : "grid-line"}" x1="${margin.left}" y1="${yy}" x2="${width - margin.right}" y2="${yy}"></line>`;
      content += `<text x="${margin.left - 8}" y="${yy + 3}" text-anchor="end">${escapeHtml(formatCompactEuro(tick))}</text>`;
    });

    rows.forEach((row, index) => {
      const center = margin.left + index * step + step / 2;
      const yy = y(Math.max(row.result.npat, 0));
      const barH = Math.max(2, Math.abs(y(row.result.npat) - y(0)));
      const selected = state.taxMode === row.mode;
      const color = row.result.npat >= 0 ? COLORS.blue : COLORS.red;
      const tip =
        `${row.label}: NPAT ${formatEuro(row.result.npat)}; налог ${formatEuro(row.result.incomeTax)}`;
      content += `
        <g data-tip="${escapeHtml(tip)}" tabindex="0" role="img" aria-label="${escapeHtml(tip)}">
          <rect x="${center - barW / 2}" y="${yy}" width="${barW}" height="${barH}" rx="4"
            fill="${color}" fill-opacity="${selected ? 0.9 : 0.55}"
            stroke="${selected ? COLORS.ink : color}" stroke-width="${selected ? 2 : 1}"></rect>
        </g>
      `;
      content += `<text class="value-label" x="${center}" y="${row.result.npat >= 0 ? yy - 7 : yy + barH + 14}" text-anchor="middle">${escapeHtml(formatEuro(row.result.npat))}</text>`;
      content += `<text x="${center}" y="${height - 32}" text-anchor="middle">${escapeHtml(row.label)}</text>`;
    });

    container.innerHTML = svgMarkup(
      width,
      height,
      "NPAT по налоговым режимам",
      "Три бара показывают чистую прибыль при ставке новой компании, micro-company 2026 и общем режиме.",
      content,
    );
  }

  function renderMarketCityScaleChart() {
    const container = document.querySelector("#marketCityScaleChart");
    if (!container) return;
    const width = 740;
    const height = 330;
    const margin = { top: 24, right: 20, bottom: 58, left: 56 };
    const plotW = width - margin.left - margin.right;
    const plotH = height - margin.top - margin.bottom;
    const domainMax = 16;
    const y = (value) => margin.top + (1 - value / domainMax) * plotH;
    const groupW = plotW / MARKET_CITIES.length;
    const barW = 82;
    let content = "";

    [0, 4, 8, 12, 16].forEach((tick) => {
      const yy = y(tick);
      content += `<line class="${tick === 0 ? "zero-line" : "grid-line"}" x1="${margin.left}" y1="${yy}" x2="${width - margin.right}" y2="${yy}"></line>`;
      content += `<text x="${margin.left - 9}" y="${yy + 3}" text-anchor="end">${number0.format(tick)} млн</text>`;
    });

    MARKET_CITIES.forEach((city, index) => {
      const center = margin.left + groupW * index + groupW / 2;
      [
        { label: "Посетители", value: city.visitors, color: COLORS.blue, offset: -barW - 6 },
        { label: "Жители", value: city.residents, color: COLORS.purple, offset: 6 },
      ].forEach((bar) => {
        const xx = center + bar.offset;
        const yy = y(bar.value);
        const tip = `${city.label}, ${bar.label.toLowerCase()}: ${number2.format(bar.value)} млн`;
        content += `
          <g data-tip="${escapeHtml(tip)}" tabindex="0" role="img" aria-label="${escapeHtml(tip)}">
            <rect x="${xx}" y="${yy}" width="${barW}" height="${y(0) - yy}" rx="5" fill="${bar.color}" fill-opacity="0.86"></rect>
            <text class="value-label" x="${xx + barW / 2}" y="${yy - 8}" text-anchor="middle">${number2.format(bar.value)}</text>
          </g>
        `;
      });
      content += `<text x="${center}" y="${height - 24}" text-anchor="middle">${city.label}</text>`;
    });

    container.innerHTML = svgMarkup(
      width,
      height,
      "Масштаб visitor и local спроса",
      "Сгруппированные столбцы сравнивают число посетителей и жителей Barcelona и Madrid в миллионах.",
      content,
    );
  }

  function renderMarketCityHeatmap() {
    const container = document.querySelector("#marketCityHeatmap");
    if (!container) return;
    const columns = ["Barcelona", "Madrid"];
    let html = `<div class="matrix-corner">Критерий</div>`;
    html += columns.map((column) => `<div class="matrix-column">${column}</div>`).join("");
    CITY_SCORE_ROWS.forEach((row) => {
      html += `<div class="matrix-row-label">${escapeHtml(row.label)}</div>`;
      ["barcelona", "madrid"].forEach((key) => {
        const value = row[key];
        const ratio = (value - 1) / 9;
        const color = mixHex("#edf4fc", COLORS.blue, ratio);
        const textColor = ratio > 0.62 ? COLORS.white : COLORS.ink;
        html += `<div class="matrix-cell" style="background:${color};color:${textColor}" title="${escapeHtml(`${row.label}: ${value}/10`)}"><strong>${value}</strong><span>/10</span></div>`;
      });
    });
    container.style.gridTemplateColumns = "minmax(155px, 1.5fr) repeat(2, minmax(76px, 1fr))";
    container.innerHTML = html;
  }

  function renderMarketGenreChart() {
    const container = document.querySelector("#marketGenreChart");
    if (!container) return;
    const width = 980;
    const height = 590;
    const margin = { top: 22, right: 54, bottom: 52, left: 190 };
    const plotW = width - margin.left - margin.right;
    const plotH = height - margin.top - margin.bottom;
    const domainMax = 900;
    const x = (value) => margin.left + (value / domainMax) * plotW;
    const rowH = plotH / GENRE_REACH.length;
    const barH = 13;
    let content = "";

    [0, 225, 450, 675, 900].forEach((tick) => {
      const xx = x(tick);
      content += `<line class="grid-line" x1="${xx}" y1="${margin.top}" x2="${xx}" y2="${height - margin.bottom}"></line>`;
      content += `<text x="${xx}" y="${height - 24}" text-anchor="middle">${tick}k</text>`;
    });

    GENRE_REACH.forEach((row, index) => {
      const centerY = margin.top + rowH * index + rowH / 2;
      content += `<text x="${margin.left - 12}" y="${centerY + 4}" text-anchor="end">${escapeHtml(row.label)}</text>`;
      [
        { city: "Barcelona", value: row.barcelona, color: COLORS.blue, dy: -barH - 2 },
        { city: "Madrid", value: row.madrid, color: COLORS.purple, dy: 2 },
      ].forEach((bar) => {
        const tip = `${row.label}, ${bar.city}: ${bar.value} тыс. расчетного reach`;
        content += `
          <g data-tip="${escapeHtml(tip)}" tabindex="0" role="img" aria-label="${escapeHtml(tip)}">
            <rect x="${margin.left}" y="${centerY + bar.dy}" width="${x(bar.value) - margin.left}" height="${barH}" rx="3" fill="${bar.color}" fill-opacity="0.84"></rect>
            <text class="value-label" x="${Math.min(width - margin.right + 4, x(bar.value) + 7)}" y="${centerY + bar.dy + 10}">${bar.value}k</text>
          </g>
        `;
      });
    });

    container.innerHTML = svgMarkup(
      width,
      height,
      "Расчетный годовой reach по жанрам",
      "Горизонтальные столбцы сравнивают базовый сценарий потенциального annual reach для девяти жанров в Barcelona и Madrid.",
      content,
    );
  }

  function renderMarketSeasonalityChart() {
    const container = document.querySelector("#marketSeasonalityChart");
    if (!container) return;
    const width = 740;
    const height = 330;
    const margin = { top: 22, right: 20, bottom: 52, left: 62 };
    const plotW = width - margin.left - margin.right;
    const plotH = height - margin.top - margin.bottom;
    const domainMin = 1.1;
    const domainMax = 2.1;
    const x = (index) => margin.left + (index / (BCN_SEASONALITY.length - 1)) * plotW;
    const y = (value) =>
      margin.top + ((domainMax - value / 1_000_000) / (domainMax - domainMin)) * plotH;
    let content = "";

    [1.2, 1.4, 1.6, 1.8, 2].forEach((tick) => {
      const yy = margin.top + ((domainMax - tick) / (domainMax - domainMin)) * plotH;
      content += `<line class="grid-line" x1="${margin.left}" y1="${yy}" x2="${width - margin.right}" y2="${yy}"></line>`;
      content += `<text x="${margin.left - 9}" y="${yy + 3}" text-anchor="end">${number1.format(tick)} млн</text>`;
    });
    const points = BCN_SEASONALITY.map(([, value], index) => `${x(index)},${y(value)}`);
    const area = `${margin.left},${y(1_100_000)} ${points.join(" ")} ${x(BCN_SEASONALITY.length - 1)},${y(1_100_000)}`;
    content += `<polygon points="${area}" fill="${COLORS.blueLight}" fill-opacity="0.62"></polygon>`;
    content += `<polyline points="${points.join(" ")}" fill="none" stroke="${COLORS.blue}" stroke-width="2.6"></polyline>`;
    BCN_SEASONALITY.forEach(([month, value], index) => {
      const tip = `${month} 2024: ${formatNumber(value)} hotel nights`;
      content += `<circle data-tip="${escapeHtml(tip)}" tabindex="0" role="img" aria-label="${escapeHtml(tip)}" cx="${x(index)}" cy="${y(value)}" r="4" fill="${COLORS.white}" stroke="${COLORS.blue}" stroke-width="2"></circle>`;
      content += `<text x="${x(index)}" y="${height - 26}" text-anchor="middle">${month}</text>`;
    });

    container.innerHTML = svgMarkup(
      width,
      height,
      "Сезонность гостиничных ночевок Barcelona",
      "Линия показывает число ночевок в отелях Barcelona по месяцам 2024 года.",
      content,
    );
  }

  function renderMarketChannelChart() {
    const container = document.querySelector("#marketChannelChart");
    if (!container) return;
    const retailPrice = 39;
    const channels = [
      { label: "Guides / hotels · 12%", value: channelTicketNet(retailPrice, 0.12), color: COLORS.green },
      { label: "DMC / operator · 18%", value: channelTicketNet(retailPrice, 0.18), color: COLORS.blue },
      { label: "D2C · 7% + 6 € CAC", value: channelTicketNet(retailPrice, 0.07, 6), color: COLORS.purple },
      { label: "OTA · 27%", value: channelTicketNet(retailPrice, 0.27), color: COLORS.orange },
    ];
    const width = 560;
    const height = 330;
    const margin = { top: 24, right: 42, bottom: 44, left: 185 };
    const plotW = width - margin.left - margin.right;
    const plotH = height - margin.top - margin.bottom;
    const domainMax = 36;
    const x = (value) => margin.left + (value / domainMax) * plotW;
    const rowH = plotH / channels.length;
    let content = "";

    [0, 10, 20, 30].forEach((tick) => {
      const xx = x(tick);
      content += `<line class="grid-line" x1="${xx}" y1="${margin.top}" x2="${xx}" y2="${height - margin.bottom}"></line>`;
      content += `<text x="${xx}" y="${height - 20}" text-anchor="middle">${tick} €</text>`;
    });
    channels.forEach((channel, index) => {
      const yy = margin.top + rowH * index + rowH * 0.24;
      const barH = rowH * 0.52;
      const tip = `${channel.label}: ${formatEuro(channel.value, 2)} net с билета 39 €`;
      content += `<text x="${margin.left - 10}" y="${yy + barH / 2 + 4}" text-anchor="end">${escapeHtml(channel.label)}</text>`;
      content += `
        <g data-tip="${escapeHtml(tip)}" tabindex="0" role="img" aria-label="${escapeHtml(tip)}">
          <rect x="${margin.left}" y="${yy}" width="${x(channel.value) - margin.left}" height="${barH}" rx="4" fill="${channel.color}" fill-opacity="0.84"></rect>
          <text class="value-label" x="${x(channel.value) + 7}" y="${yy + barH / 2 + 4}">${number2.format(channel.value)} €</text>
        </g>
      `;
    });

    container.innerHTML = svgMarkup(
      width,
      height,
      "Net revenue с билета по каналу",
      "Горизонтальные столбцы показывают сумму без IVA после комиссии канала и performance CAC при розничной цене 39 евро.",
      content,
    );
  }

  function renderSegmentGenreHeatmap() {
    const container = document.querySelector("#segmentGenreHeatmap");
    if (!container) return;
    let html = `<div class="matrix-corner">Сегмент</div>`;
    html += SEGMENT_GENRE_AFFINITY.columns
      .map((column) => `<div class="matrix-column">${escapeHtml(column)}</div>`)
      .join("");
    SEGMENT_GENRE_AFFINITY.rows.forEach((row) => {
      html += `<div class="matrix-row-label">${escapeHtml(row.label)}</div>`;
      row.values.forEach((value, index) => {
        const ratio = (value - 1) / 4;
        const color = mixHex("#f6f0fa", COLORS.purple, ratio);
        const textColor = ratio > 0.62 ? COLORS.white : COLORS.ink;
        const tip = `${row.label} × ${SEGMENT_GENRE_AFFINITY.columns[index]}: ${value}/5`;
        html += `<div class="matrix-cell" style="background:${color};color:${textColor}" title="${escapeHtml(tip)}"><strong>${value}</strong></div>`;
      });
    });
    container.style.gridTemplateColumns =
      `minmax(180px, 1.8fr) repeat(${SEGMENT_GENRE_AFFINITY.columns.length}, minmax(68px, 1fr))`;
    container.innerHTML = html;
  }

  function renderElectronicPilotChart() {
    const container = document.querySelector("#electronicPilotChart");
    if (!container) return;
    const width = 740;
    const height = 330;
    const margin = { top: 22, right: 22, bottom: 52, left: 64 };
    const plotW = width - margin.left - margin.right;
    const plotH = height - margin.top - margin.bottom;
    const occupancies = [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];
    const series = [
      { key: "barcelona", color: COLORS.blue },
      { key: "madrid", color: COLORS.purple },
    ].map((item) => ({
      ...item,
      label: ELECTRONIC_PILOTS[item.key].label,
      values: occupancies.map(
        (occupancy) =>
          calculateElectronicPilot(
            ELECTRONIC_PILOTS[item.key],
            ELECTRONIC_PILOTS[item.key].price,
            occupancy,
          ).profit,
      ),
    }));
    const allValues = series.flatMap((item) => item.values);
    const domainMin = Math.floor(Math.min(...allValues) / 5000) * 5000;
    const domainMax = Math.ceil(Math.max(...allValues) / 5000) * 5000;
    const x = (occupancy) =>
      margin.left + ((occupancy - occupancies[0]) / (occupancies.at(-1) - occupancies[0])) * plotW;
    const y = (value) =>
      margin.top + ((domainMax - value) / (domainMax - domainMin)) * plotH;
    let content = "";

    tickValues(domainMin, domainMax, 6).forEach((tick) => {
      if (tick < domainMin || tick > domainMax) return;
      const yy = y(tick);
      content += `<line class="${Math.abs(tick) < 1 ? "zero-line" : "grid-line"}" x1="${margin.left}" y1="${yy}" x2="${width - margin.right}" y2="${yy}"></line>`;
      content += `<text x="${margin.left - 8}" y="${yy + 3}" text-anchor="end">${formatSignedThousands(tick)}</text>`;
    });
    occupancies.forEach((occupancy) => {
      const xx = x(occupancy);
      content += `<text x="${xx}" y="${height - 26}" text-anchor="middle">${formatPercent(occupancy)}</text>`;
    });
    content += `<text class="axis-label" x="${margin.left + plotW / 2}" y="${height - 7}" text-anchor="middle">Paid occupancy</text>`;
    series.forEach((item) => {
      const points = occupancies.map(
        (occupancy, index) => `${x(occupancy)},${y(item.values[index])}`,
      );
      content += `<polyline points="${points.join(" ")}" fill="none" stroke="${item.color}" stroke-width="2.6"></polyline>`;
      occupancies.forEach((occupancy, index) => {
        const value = item.values[index];
        const tip = `${item.label}, ${formatPercent(occupancy)}: ${formatEuro(value)} pilot result`;
        content += `<circle data-tip="${escapeHtml(tip)}" tabindex="0" role="img" aria-label="${escapeHtml(tip)}" cx="${x(occupancy)}" cy="${y(value)}" r="4" fill="${COLORS.white}" stroke="${item.color}" stroke-width="2"></circle>`;
      });
    });

    container.innerHTML = svgMarkup(
      width,
      height,
      "Electronic pilot profit by occupancy",
      "Две линии показывают прибыль или убыток 8-недельного electronic-пилота в Barcelona и Madrid при разных уровнях платной заполняемости.",
      content,
    );
  }

  function renderElectronicPilotHeatmap() {
    const container = document.querySelector("#electronicPilotHeatmap");
    if (!container) return;
    const config = ELECTRONIC_PILOTS[marketPilotCity];
    const prices = [25, 29, 32, 35, 39, 45];
    const occupancies = [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];
    let html = `<div class="matrix-corner">Цена ↓ / O →</div>`;
    html += occupancies
      .map((occupancy) => `<div class="matrix-column">${formatPercent(occupancy)}</div>`)
      .join("");
    prices.forEach((price) => {
      html += `<div class="matrix-row-label">${formatEuro(price)}</div>`;
      occupancies.forEach((occupancy) => {
        const result = calculateElectronicPilot(config, price, occupancy);
        const intensity = Math.min(1, Math.abs(result.profit) / 30000);
        const color =
          result.profit >= 0
            ? mixHex("#eef8f2", COLORS.green, intensity)
            : mixHex("#fbf0f1", COLORS.red, intensity);
        const textColor = intensity > 0.67 ? COLORS.white : COLORS.ink;
        const selected =
          Math.abs(price - config.price) < 0.6 &&
          Math.abs(occupancy - config.occupancy) < 0.001;
        const tip =
          `${config.label}; ${formatEuro(price)}; ${formatPercent(occupancy)}: ` +
          `${formatEuro(result.profit)}; WNT ${formatEuro(result.weightedNetTicket, 2)}`;
        html += `<div class="matrix-cell${selected ? " is-current" : ""}" style="background:${color};color:${textColor}" title="${escapeHtml(tip)}"><strong>${formatSignedThousands(result.profit)}</strong></div>`;
      });
    });
    container.style.gridTemplateColumns =
      `minmax(96px, 1.15fr) repeat(${occupancies.length}, minmax(56px, 1fr))`;
    container.innerHTML = html;
    document.querySelector("#electronicHeatmapTitle").textContent =
      `${config.label}: цена × заполняемость`;
  }

  function renderMarketResearch() {
    renderMarketCityScaleChart();
    renderMarketCityHeatmap();
    renderMarketGenreChart();
    renderMarketSeasonalityChart();
    renderMarketChannelChart();
    renderSegmentGenreHeatmap();
    renderElectronicPilotChart();
    renderElectronicPilotHeatmap();
  }

  function renderScenarioTable() {
    const tbody = document.querySelector("#scenarioTable tbody");
    tbody.innerHTML = SCENARIOS.map(([label, key]) => {
      const state = scenarioState(key);
      const result = calculate(state);
      const status = classifyK(result.coefficient);
      const musicians =
        `${state.leadMusicians}×${formatEuro(state.leadFee)} + ` +
        `${state.totalMusicians - state.leadMusicians}×${formatEuro(state.ensembleFee)}`;
      return `
        <tr class="scenario-row-${status}">
          <td>${escapeHtml(label)}</td>
          <td>${formatNumber(state.capacity)}</td>
          <td>${formatEuro(state.rent)}</td>
          <td>${escapeHtml(musicians)}</td>
          <td>${formatEuro(state.ticketPrice)}</td>
          <td>${formatPercent(state.occupancy)}</td>
          <td>${state.events}</td>
          <td>${formatEuro(result.monthlyRevenue)}</td>
          <td>${formatEuro(result.monthlyNpat)}</td>
          <td>${formatEuro(result.monthlyFund)}</td>
          <td>${number2.format(result.coefficient)}×</td>
        </tr>
      `;
    }).join("");
  }

  function renderAll() {
    renderQueued = false;
    const state = getState();
    const result = calculate(state);
    lastState = state;
    lastResult = result;

    updateControlOutputs(state, result);
    updateSliderViability(state);
    updateSummary(state, result);
    updateMetrics(state, result);
    updateMarketing(state, result);
    updatePartners(state, result);
    updateTaxes(result);

    renderWaterfall(result);
    renderExpenseChart(result);
    renderScenarioChart(state, result);
    renderHeatmap(state);
    renderCapacityChart(state);
    renderMarketingChart(state);
    renderBreakEvenChart(state);
    renderFundChart(result);
    renderTaxModeChart(state);
    renderMarketResearch();
  }

  function scheduleRender() {
    if (renderQueued) return;
    renderQueued = true;
    window.requestAnimationFrame(renderAll);
  }

  function showToast(message) {
    const toast = document.querySelector("#toast");
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2800);
  }

  function exportCsv() {
    if (!lastResult || !lastState) return;
    const result = lastResult;
    const state = lastState;
    const rows = [
      ["Параметр", "Значение", "Единица"],
      ["Вместимость", state.capacity, "мест"],
      ["Аренда", state.rent, "€/место"],
      ["Цена билета gross", state.ticketPrice, "€"],
      ["Заполняемость", state.occupancy, "доля"],
      ["Концертов в месяц", state.events, "events"],
      ["Всего музыкантов", state.totalMusicians, "чел."],
      ["Ведущие музыканты", state.leadMusicians, "чел."],
      ["Гонорар ведущего", state.leadFee, "€/event"],
      ["Остальные музыканты", state.totalMusicians - state.leadMusicians, "чел."],
      ["Гонорар остальных", state.ensembleFee, "€/event"],
      ["Главный дирижёр", state.principalConductorCount, "чел."],
      ["Гонорар главного дирижёра", state.principalConductorFee, "€/event"],
      ["Ассистенты дирижёра", state.assistantConductorCount, "чел."],
      ["Гонорар ассистента дирижёра", state.assistantConductorFee, "€/event"],
      ["Хоровой дирижёр", state.choralConductorCount, "чел."],
      ["Гонорар хорового дирижёра", state.choralConductorFee, "€/event"],
      ["Базовый рекламный бюджет", result.baseMarketing, "€/event"],
      ["Коэффициент рекламной ошибки", result.marketingMultiplier, "x"],
      ["Фактический рекламный расход", result.expenses.marketing, "€/event"],
      ["Продано билетов", result.soldTickets, "шт."],
      ["Gross box office", result.grossBoxOffice, "€"],
      ["Net revenue / event", result.revenueNet, "€"],
      ["OPEX / event", result.opex, "€"],
      ["Corporate tax / event", result.incomeTax, "€"],
      ["NPAT / event", result.npat, "€"],
      ["Коэффициент K", result.coefficient, "x"],
      ["Фонд / event", result.fund, "€"],
      ["NPAT / месяц", result.monthlyNpat, "€"],
      ["Фонд / месяц", result.monthlyFund, "€"],
      ["Safe partner wallet", safePartnerWallet(state), "€"],
      ["--- Market research ---", "", ""],
      ["Barcelona tourists 2024", 15600000, "visitors"],
      ["Madrid visitors 2024", 11211373, "visitors"],
      ["International trips with cultural spectacles", 0.067, "share"],
      ["Madrid live ticket revenue 2024", 185000000, "€ regional"],
      ["Catalonia live ticket revenue 2024", 139000000, "€ regional"],
      [
        "Electronic pilot Barcelona result",
        calculateElectronicPilot(ELECTRONIC_PILOTS.barcelona).profit,
        "€ / 16 shows",
      ],
      [
        "Electronic pilot Madrid result",
        calculateElectronicPilot(ELECTRONIC_PILOTS.madrid).profit,
        "€ / 16 shows",
      ],
    ];
    const csv = rows
      .map((row) =>
        row
          .map((value) => `"${String(value).replaceAll('"', '""')}"`)
          .join(";"),
      )
      .join("\r\n");
    const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "madrid-concert-model-current.csv";
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    showToast("Текущая конфигурация экспортирована в CSV.");
  }

  function initTooltips() {
    const tooltip = document.createElement("div");
    tooltip.className = "chart-tooltip";
    document.body.append(tooltip);

    function show(event) {
      const target = event.target.closest("[data-tip]");
      if (!target) return;
      tooltip.textContent = target.dataset.tip;
      const rect = target.getBoundingClientRect();
      tooltip.style.left = `${Math.min(window.innerWidth - 18, Math.max(18, rect.left + rect.width / 2))}px`;
      tooltip.style.top = `${Math.max(20, rect.top)}px`;
      tooltip.classList.add("is-visible");
    }

    function hide(event) {
      const target = event.target.closest("[data-tip]");
      if (!target) return;
      tooltip.classList.remove("is-visible");
    }

    document.addEventListener("pointerover", show);
    document.addEventListener("pointerout", hide);
    document.addEventListener("focusin", show);
    document.addEventListener("focusout", hide);
  }

  function initNavigation() {
    const menuButton = document.querySelector(".mobile-menu");
    menuButton.addEventListener("click", () => {
      const open = !document.body.classList.contains("menu-open");
      document.body.classList.toggle("menu-open", open);
      menuButton.setAttribute("aria-expanded", String(open));
    });

    document.querySelectorAll(".nav-link").forEach((link) => {
      link.addEventListener("click", () => {
        document.querySelectorAll(".nav-link").forEach((item) => {
          item.classList.toggle("is-active", item === link);
        });
        document.body.classList.remove("menu-open");
        menuButton.setAttribute("aria-expanded", "false");
      });
    });

    document.addEventListener("click", (event) => {
      if (
        document.body.classList.contains("menu-open") &&
        !event.target.closest(".sidebar") &&
        !event.target.closest(".mobile-menu")
      ) {
        document.body.classList.remove("menu-open");
        menuButton.setAttribute("aria-expanded", "false");
      }
    });

    const links = [...document.querySelectorAll(".nav-link")];
    const sections = links
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        links.forEach((link) => {
          link.classList.toggle(
            "is-active",
            link.getAttribute("href") === `#${visible.target.id}`,
          );
        });
      },
      { rootMargin: "-22% 0px -65% 0px", threshold: [0.02, 0.1, 0.25] },
    );
    sections.forEach((section) => observer.observe(section));
  }

  function initControls() {
    Object.values(controls).forEach((control) => {
      const eventName = control.tagName === "SELECT" ? "change" : "input";
      control.addEventListener(eventName, scheduleRender);
    });

    document.querySelectorAll("[data-ad-mode]").forEach((button) => {
      button.addEventListener("click", () => {
        adMode = button.dataset.adMode;
        controls.adBudget.disabled = adMode === "recommended";
        document.querySelectorAll("[data-ad-mode]").forEach((item) => {
          item.classList.toggle("is-selected", item === button);
        });
        scheduleRender();
      });
    });

    const toggleButton = document.querySelector("#toggleControls");
    const panel = document.querySelector(".control-panel");
    toggleButton.addEventListener("click", () => {
      const collapsed = !panel.classList.contains("is-collapsed");
      panel.classList.toggle("is-collapsed", collapsed);
      toggleButton.setAttribute("aria-expanded", String(!collapsed));
      toggleButton.setAttribute(
        "aria-label",
        collapsed ? "Развернуть параметры" : "Свернуть параметры",
      );
      toggleButton.querySelector("span").textContent = collapsed ? "+" : "−";
    });
  }

  function initMarketControls() {
    document.querySelectorAll("[data-market-city]").forEach((button) => {
      button.addEventListener("click", () => {
        marketPilotCity = button.dataset.marketCity;
        document.querySelectorAll("[data-market-city]").forEach((item) => {
          item.classList.toggle("is-selected", item === button);
        });
        renderElectronicPilotHeatmap();
      });
    });
  }

  function validateModel() {
    const samples = Object.keys(PRESETS).map((key) => calculate(scenarioState(key)));
    samples.push(calculate(getState()));
    samples.forEach((result) => {
      const identity = result.opex + result.incomeTax + result.npat;
      if (Math.abs(result.revenueNet - identity) > 1e-6) {
        throw new Error("Model identity failed: revenue != OPEX + tax + NPAT");
      }
      if (result.fund < -1e-9) throw new Error("Model identity failed: negative fund");
      if (result.leadMusicians + result.ensembleMusicians !== result.totalMusicians) {
        throw new Error("Model identity failed: musician count");
      }
      if (
        result.totalMusicians < MIN_TOTAL_MUSICIANS ||
        result.totalMusicians > MAX_TOTAL_MUSICIANS ||
        result.leadMusicians < 1 ||
        result.leadMusicians > Math.min(MAX_LEAD_MUSICIANS, result.totalMusicians) ||
        ![0, 1].includes(result.principalConductorCount) ||
        result.assistantConductorCount < 0 ||
        result.assistantConductorCount > 2 ||
        ![0, 1].includes(result.choralConductorCount)
      ) {
        throw new Error("Model identity failed: musician limits");
      }
    });

    Object.values(ELECTRONIC_PILOTS).forEach((config) => {
      const channelShare = config.channels.reduce((sum, channel) => sum + channel.share, 0);
      if (Math.abs(channelShare - 1) > 1e-9) {
        throw new Error("Electronic pilot identity failed: channel shares");
      }
      const result = calculateElectronicPilot(config);
      const identity =
        result.ticketNetRevenue - result.operatingCost - config.launchCost;
      if (Math.abs(result.profit - identity) > 1e-6) {
        throw new Error("Electronic pilot identity failed: profit");
      }
    });
    const bcnPilot = calculateElectronicPilot(ELECTRONIC_PILOTS.barcelona);
    const madridPilot = calculateElectronicPilot(ELECTRONIC_PILOTS.madrid);
    if (Math.abs(bcnPilot.profit + 18098) > 2 || Math.abs(madridPilot.profit + 21054) > 2) {
      throw new Error("Electronic pilot benchmark drift");
    }
  }

  function init() {
    initControls();
    initMarketControls();
    initNavigation();
    initTooltips();
    renderScenarioTable();
    validateModel();
    renderAll();

    if (window.matchMedia("(max-width: 600px)").matches) {
      const panel = document.querySelector(".control-panel");
      const toggleButton = document.querySelector("#toggleControls");
      panel.classList.add("is-collapsed");
      toggleButton.setAttribute("aria-expanded", "false");
      toggleButton.setAttribute("aria-label", "Развернуть параметры");
      toggleButton.querySelector("span").textContent = "+";
    }

    document.querySelector("#exportCsv").addEventListener("click", exportCsv);
    document.querySelector("#printApp").addEventListener("click", () => window.print());
  }

  init();
})();
