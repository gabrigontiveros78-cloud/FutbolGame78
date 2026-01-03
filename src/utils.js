// --- utils.js ---
// Fórmulas matemáticas, generadores de calendario y lógica del negocio

// Calcular Valor de Mercado
export const calculateValue = (ovr, age) => {
  let baseValue = Math.pow(1.15, ovr - 55) * 500000;
  let ageFactor = 1.0;
  if (age < 20) ageFactor = 1.2;
  else if (age > 32) ageFactor = 0.6;
  else if (age > 29) ageFactor = 0.8;
  return Math.round((baseValue * ageFactor) / 10000) * 10000;
};

// Calcular Salario
export const calculateWage = (value) => {
  return Math.round((value * 0.006) / 100) * 100;
};

// Formatear Dinero (K, M)
export const formatMoney = (amount) => {
  if (amount >= 1000000) return `€${(amount / 1000000).toFixed(1)}M`;
  if (amount >= 1000) return `€${(amount / 1000).toFixed(0)}K`;
  return `€${amount}`;
};

// Calcular OVR a partir de estadísticas
export const calculateOvr = (stats) => {
  const avg = (stats.ritmo + stats.tiro + stats.pase + stats.regate + stats.defensa + stats.fisico) / 6;
  return Math.round(avg);
};

export const isValidYear = (year) => {
  return year >= 2025 && year <= 2099;
};

export const createSafeDate = (year, month, day) => {
  if (!isValidYear(year)) {
    return new Date(2025, month, day);
  }
  const date = new Date(year, month, day);
  if (isNaN(date.getTime())) {
    return new Date(2025, month, day);
  }
  return date;
};

export const resolveKnockoutDraw = (homeScore, awayScore, homeOvr, awayOvr) => {
  let finalHomeScore = homeScore;
  let finalAwayScore = awayScore;

  const diff = homeOvr - awayOvr;
  const extraTimeProb = 0.25 + (diff / 100);

  if (Math.random() < extraTimeProb) {
    finalHomeScore++;
  } else {
    finalAwayScore++;
  }

  if (finalHomeScore === finalAwayScore) {
    const penaltyOdds = 0.5 + (diff * 0.01);
    if (Math.random() < penaltyOdds) {
      finalHomeScore++;
    } else {
      finalAwayScore++;
    }
  }

  return { finalHomeScore, finalAwayScore };
};

// Generador de Calendario de Liga (Round Robin)
export const generateLeagueSchedule = (teams, startDateStr) => {
  const schedule = [];
  const teamNames = teams.map(t => t.name);
  const numTeams = teamNames.length;
  if (numTeams === 0) return [];
  const rounds = (numTeams - 1) * 2;
  const half = numTeams / 2;
  const teamIndexes = teamNames.map((_, i) => i);
  const teamsCopy = [...teamIndexes];
  const fixedTeam = teamsCopy.shift();
  let currentDate = new Date(startDateStr);

  for (let r = 0; r < rounds; r++) {
    const roundMatches = [];
    let t1 = fixedTeam;
    let t2 = teamsCopy[teamsCopy.length - 1];
    if (r % 2 === 0) {
      roundMatches.push({ home: teamNames[t1], away: teamNames[t2], score: null, type: 'LEAGUE' });
    } else {
      roundMatches.push({ home: teamNames[t2], away: teamNames[t1], score: null, type: 'LEAGUE' });
    }
    for (let i = 0; i < half - 1; i++) {
      let tA = teamsCopy[i];
      let tB = teamsCopy[teamsCopy.length - 2 - i];
      if (r % 2 === 0) {
        roundMatches.push({ home: teamNames[tA], away: teamNames[tB], score: null, type: 'LEAGUE' });
      } else {
        roundMatches.push({ home: teamNames[tB], away: teamNames[tA], score: null, type: 'LEAGUE' });
      }
    }
    schedule.push({
      round: r + 1,
      date: new Date(currentDate),
      matches: roundMatches
    });
    currentDate.setDate(currentDate.getDate() + 7);
    teamsCopy.unshift(teamsCopy.pop());
  }
  return schedule;
};

// Generador de Copa
export const generateCupBracket = (teams, startDateStr) => {
  const shuffled = [...teams].sort(() => 0.5 - Math.random()).slice(0, 16);
  const roundMatches = [];
  for (let i = 0; i < 8; i++) {
    roundMatches.push({ home: shuffled[i * 2].name, away: shuffled[i * 2 + 1].name, score: null, type: 'CUP', roundId: 'R16' });
  }
  return [{
    round: 'Copa 8vos',
    date: new Date(startDateStr),
    matches: roundMatches
  }];
};

// Generador de Champions (UCL)
export const generateUCLGroups = (allLeagues, startDateStr, standings = null) => {
  let participants = [];
  const alreadyAdded = new Set();

  const hasValidStandings = standings && Object.keys(standings).length > 0 &&
    Object.values(standings).some(s => s.pj > 0);

  if (hasValidStandings) {
    allLeagues.forEach(league => {
      const leagueTeams = league.teams.filter(t => standings[t.name] && standings[t.name].pj > 0);
      const sortedByPosition = leagueTeams
        .map(t => ({ ...t, standing: standings[t.name] }))
        .sort((a, b) => {
          if (b.standing.pts !== a.standing.pts) return b.standing.pts - a.standing.pts;
          const diffA = a.standing.gf - a.standing.gc;
          const diffB = b.standing.gf - b.standing.gc;
          if (diffB !== diffA) return diffB - diffA;
          return b.standing.gf - a.standing.gf;
        });

      sortedByPosition.slice(0, 4).forEach(team => {
        if (!alreadyAdded.has(team.name)) {
          participants.push(team);
          alreadyAdded.add(team.name);
        }
      });
    });
  } else {
    allLeagues.forEach(league => {
      const sortedLeague = [...league.teams].sort((a, b) => b.ovr - a.ovr);
      sortedLeague.slice(0, 4).forEach(team => {
        if (!alreadyAdded.has(team.name)) {
          participants.push(team);
          alreadyAdded.add(team.name);
        }
      });
    });
  }

  const others = [];
  allLeagues.forEach(l => l.teams.forEach(t => {
    if(!alreadyAdded.has(t.name)) others.push(t);
  }));

  const remaining = 32 - participants.length;
  if (remaining > 0) {
    others.sort((a, b) => b.ovr - a.ovr).slice(0, remaining).forEach(team => {
      if (!alreadyAdded.has(team.name)) {
        participants.push(team);
        alreadyAdded.add(team.name);
      }
    });
  }

  participants.sort((a, b) => b.ovr - a.ovr);
  
  const pot1 = participants.slice(0, 8).sort(() => 0.5 - Math.random());
  const pot2 = participants.slice(8, 16).sort(() => 0.5 - Math.random());
  const pot3 = participants.slice(16, 24).sort(() => 0.5 - Math.random());
  const pot4 = participants.slice(24, 32).sort(() => 0.5 - Math.random());

  const groupKeys = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  const groups = {};
  groupKeys.forEach((key, i) => {
    groups[key] = [pot1[i], pot2[i], pot3[i], pot4[i]];
  });

  const uclStandings = {};
  groupKeys.forEach(gName => {
    groups[gName].forEach(team => {
      uclStandings[team.name] = { pts: 0, pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, group: gName };
    });
  });
  
  const schedule = [];
  let date = new Date(startDateStr);
  for (let j = 0; j < 6; j++) {
    const matches = [];
    groupKeys.forEach(gName => {
      const g = groups[gName];
      if(j===0) { matches.push({home: g[0].name, away: g[1].name, type: 'UCL', group: gName}); matches.push({home: g[2].name, away: g[3].name, type: 'UCL', group: gName}); }
      if(j===1) { matches.push({home: g[0].name, away: g[2].name, type: 'UCL', group: gName}); matches.push({home: g[1].name, away: g[3].name, type: 'UCL', group: gName}); }
      if(j===2) { matches.push({home: g[0].name, away: g[3].name, type: 'UCL', group: gName}); matches.push({home: g[1].name, away: g[2].name, type: 'UCL', group: gName}); }
      if(j===3) { matches.push({home: g[1].name, away: g[0].name, type: 'UCL', group: gName}); matches.push({home: g[3].name, away: g[2].name, type: 'UCL', group: gName}); }
      if(j===4) { matches.push({home: g[2].name, away: g[0].name, type: 'UCL', group: gName}); matches.push({home: g[3].name, away: g[1].name, type: 'UCL', group: gName}); }
      if(j===5) { matches.push({home: g[3].name, away: g[0].name, type: 'UCL', group: gName}); matches.push({home: g[2].name, away: g[1].name, type: 'UCL', group: gName}); }
    });
    schedule.push({ round: `UCL Gr. J${j+1}`, date: new Date(date), matches });
    date.setDate(date.getDate() + 21);
  }
  return { schedule, groups, standings: uclStandings };
};

export const getCoachStyleModifiers = (coachStyle) => {
  switch(coachStyle) {
    case 'Ofensivo':
      return { shotsBonus: 1.5, goalProbBonus: 0.05, concedePenalty: 0.10 };
    case 'Defensivo':
      return { shotsBonus: -1.2, goalProbBonus: -0.04, concedePenalty: -0.08 };
    case 'Balanceado':
    default:
      return { shotsBonus: 0, goalProbBonus: 0, concedePenalty: 0 };
  }
};