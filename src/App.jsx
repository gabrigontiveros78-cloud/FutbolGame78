// --- App.jsx ---
import React, { useState, useEffect, useRef } from 'react';
import {
  Calendar,
  ChevronRight,
  Clock,
  Trophy,
  Shield,
  ChevronDown,
  LayoutDashboard,
  ArrowLeft,
  Coins,
  Globe,
  User,
  Activity,
  Ruler,
  Weight,
  Star,
  TrendingUp,
  Play,
  Shirt,
  MapPin,
  List,
  Loader2,
  Zap,
  Dumbbell,
  Medal,
  X,
  Search,
  Flag,
  ArrowUp,
  ArrowDown,
  Minus,
  Users,
  Banknote,
  Briefcase,
  PenTool,
  Handshake,
  Timer,
  Pause,
  FastForward,
  Target,
  Crosshair,
  ShieldCheck,
  CircleDot,
  HeartPulse,
  AlertCircle,
  Building2
} from 'lucide-react';
import { INITIAL_LEAGUES, INITIAL_NATIONAL_TEAMS, INITIAL_PLAYER, POSITIONS } from './data';
import { calculateValue, calculateWage, formatMoney, calculateOvr, generateLeagueSchedule, generateCupBracket, generateUCLGroups, isValidYear, createSafeDate, resolveKnockoutDraw, getCoachStyleModifiers } from './utils';
import PropertiesMenu from './properties/PropertiesMenu';

export default function App() {
  const [season, setSeason] = useState(2025);
  const [currentDate, setCurrentDate] = useState(new Date(2025, 7, 17));
  const [leagues, setLeagues] = useState(INITIAL_LEAGUES);
  const [nationalTeams, setNationalTeams] = useState(INITIAL_NATIONAL_TEAMS);
  const [creationData, setCreationData] = useState({
    name: '',
    nationality: 'España',
    position: 'Centrocampista'
  });
  const [player, setPlayer] = useState(INITIAL_PLAYER);
  const [leagueSchedule, setLeagueSchedule] = useState([]);
  const [standings, setStandings] = useState({});
  const [competitionsData, setCompetitionsData] = useState({ ucl: null, cup: null, intl: null });
  const [seasonChanges, setSeasonChanges] = useState([]);
  const [matchResult, setMatchResult] = useState(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [tournamentStage, setTournamentStage] = useState(null);
  const [currentTournament, setCurrentTournament] = useState(null);
  const [selectedLeagueId, setSelectedLeagueId] = useState('eng_1');
  const [isLeagueSelectorOpen, setIsLeagueSelectorOpen] = useState(false);
  const [showProperties, setShowProperties] = useState(false);
  const [view, setView] = useState('creation');
  const [combinedTab, setCombinedTab] = useState('standings');
  const [databaseTab, setDatabaseTab] = useState('clubs');
  const [contractOffers, setContractOffers] = useState([]);

  // --- ESTADOS PARA PARTIDO EN VIVO ---
  const [liveMatch, setLiveMatch] = useState(null);
  const [liveSpeed, setLiveSpeed] = useState(500);
  const commentaryRef = useRef(null);

  // --- ESTADOS PARA MOMENTOS CLAVE ---
  const [keyMoment, setKeyMoment] = useState(null);
  const [keyMomentResult, setKeyMomentResult] = useState(null);

  const [negotiatingOffer, setNegotiatingOffer] = useState(null);
  const [negotiationStatus, setNegotiationStatus] = useState('idle');
  const [playerMoney, setPlayerMoney] = useState(0);

  const scrollContainerRef = useRef(null);
  const lastPaymentMonthRef = useRef(null);
  const lastInjuryCheckWeekRef = useRef(null);

  const getDayName = (date) => date.toLocaleDateString('es-ES', { weekday: 'short' }).toUpperCase().replace('.', '');
  const getDayNumber = (date) => date.getDate();
  const getDaysArray = (centerDate) => {
    const days = [];
    for (let i = -3; i <= 10; i++) {
      const date = new Date(centerDate);
      date.setDate(centerDate.getDate() + i);
      days.push(date);
    }
    return days;
  };
  const visibleDays = getDaysArray(currentDate);

  const getTeamOvr = (teamName) => {
    if (currentTournament) {
      const nat = nationalTeams.find(t => t.name === teamName);
      if (nat) return nat.ovr;
    }
    for (const league of leagues) {
      const team = league.teams.find(t => t.name === teamName);
      if (team) return team.ovr;
    }
    return 70;
  };

  const getTeamCoachStyle = (teamName) => {
    if (currentTournament) {
      return 'Balanceado';
    }
    for (const league of leagues) {
      const team = league.teams.find(t => t.name === teamName);
      if (team) return team.coachStyle || 'Balanceado';
    }
    return 'Balanceado';
  };

  const calculatePlayerRole = (playerOvr, teamName) => {
    if (!teamName || teamName === 'Agente Libre') return 'Sin Equipo';
    let teamOvr = 70;
    for (const league of leagues) {
      const team = league.teams.find(t => t.name === teamName);
      if (team) {
        teamOvr = team.ovr;
        break;
      }
    }
    const diff = playerOvr - teamOvr;
    if (diff >= 3) return 'Estrella';
    if (diff >= -2) return 'Titular';
    if (diff >= -5) return 'Rotación';
    return 'Suplente';
  };

  const isSameDate = (d1, d2) => d1.getDate() === d2.getDate() && d1.getMonth() === d2.getMonth() && d1.getFullYear() === d2.getFullYear();

  const updateTableWithResult = (tempStandings, home, away, homeScore, awayScore, isLeague = true) => {
    if (!isLeague) return;
    if (!tempStandings[home]) tempStandings[home] = { pts: 0, pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0 };
    if (!tempStandings[away]) tempStandings[away] = { pts: 0, pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0 };

    tempStandings[home].pj += 1;
    tempStandings[away].pj += 1;
    tempStandings[home].gf += homeScore;
    tempStandings[home].gc += awayScore;
    tempStandings[away].gf += awayScore;
    tempStandings[away].gc += homeScore;

    if (homeScore > awayScore) {
      tempStandings[home].pts += 3;
      tempStandings[home].pg += 1;
      tempStandings[away].pp += 1;
    } else if (homeScore < awayScore) {
      tempStandings[away].pts += 3;
      tempStandings[away].pg += 1;
      tempStandings[home].pp += 1;
    } else {
      tempStandings[home].pts += 1;
      tempStandings[away].pts += 1;
      tempStandings[home].pe += 1;
      tempStandings[away].pe += 1;
    }
  };

  const updateUCLTable = (compData, home, away, homeScore, awayScore, group) => {
    const ucl = { ...compData.ucl };
    const newStandings = JSON.parse(JSON.stringify(ucl.standings || {}));
    [home, away].forEach(t => {
      if (!newStandings[t]) newStandings[t] = { pts: 0, pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, group };
    });
    const h = newStandings[home];
    const a = newStandings[away];
    h.pj++; a.pj++;
    h.gf += homeScore; h.gc += awayScore;
    a.gf += awayScore; a.gc += homeScore;
    if (homeScore > awayScore) { h.pts += 3; h.pg++; a.pp++; }
    else if (homeScore < awayScore) { a.pts += 3; a.pg++; h.pp++; }
    else { h.pts++; a.pts++; h.pe++; a.pe++; }
    ucl.standings = newStandings;
    return { ...compData, ucl };
  };

  // --- SISTEMA DE PARTIDO EN VIVO ---
  const calculatePlayerContribution = (isPlayerTeam, minutesPlayed) => {
    if (!isPlayerTeam || minutesPlayed === 0) return 0;

    const roleMultiplier =
      player.role === 'Estrella' ? 1.0 :
      player.role === 'Titular' ? 0.75 :
      player.role === 'Rotación' ? 0.50 :
      0.25;

    const avgStat = (player.stats.ritmo + player.stats.tiro + player.stats.pase + player.stats.regate + player.stats.defensa + player.stats.fisico) / 6;
    const baseContribution = (avgStat - 60) / 100 * 2;
    const minuteFactor = minutesPlayed / 90;

    return baseContribution * roleMultiplier * minuteFactor;
  };

  const KEY_MOMENT_TYPES = {
    SHOT_OPPORTUNITY: {
      id: 'SHOT_OPPORTUNITY',
      title: 'Ocasion de Gol',
      description: 'Tienes espacio para disparar. Es tu momento.',
      options: [
        { id: 'safe_shot', label: 'Disparo seguro', stat: 'tiro', baseSuccess: 0.65, statWeight: 0.15, riskReward: 0.8 },
        { id: 'balanced_shot', label: 'Disparo al palo', stat: 'tiro', baseSuccess: 0.50, statWeight: 0.22, riskReward: 1.0 },
        { id: 'risky_shot', label: 'Disparo potente', stat: 'tiro', baseSuccess: 0.35, statWeight: 0.28, riskReward: 1.3 }
      ]
    },
    ONE_ON_ONE: {
      id: 'ONE_ON_ONE',
      title: 'Mano a Mano',
      description: 'Contraataque claro. Solo tu y el portero.',
      options: [
        { id: 'safe_one_on_one', label: 'Colocar bajo', stat: 'tiro', baseSuccess: 0.68, statWeight: 0.14, riskReward: 0.85 },
        { id: 'balanced_one_on_one', label: 'Disparo decidido', stat: 'tiro', baseSuccess: 0.55, statWeight: 0.20, riskReward: 1.0 },
        { id: 'risky_one_on_one', label: 'Regatear portero', stat: 'regate', baseSuccess: 0.38, statWeight: 0.26, riskReward: 1.4 }
      ]
    },
    HEADER_CHANCE: {
      id: 'HEADER_CHANCE',
      title: 'Centro al Area',
      description: 'Gran centro. Te elevas para rematar.',
      options: [
        { id: 'safe_header', label: 'Cabezazo seguro', stat: 'fisico', baseSuccess: 0.60, statWeight: 0.16, riskReward: 0.8 },
        { id: 'balanced_header', label: 'Cabezazo potente', stat: 'fisico', baseSuccess: 0.48, statWeight: 0.22, riskReward: 1.0 },
        { id: 'risky_header', label: 'Cabezazo acrobático', stat: 'ritmo', baseSuccess: 0.32, statWeight: 0.28, riskReward: 1.4 }
      ]
    },
    DEFENSIVE_DUEL: {
      id: 'DEFENSIVE_DUEL',
      title: 'Duelo Defensivo',
      description: 'Delantero rival buscando ocasion. Defiende.',
      options: [
        { id: 'safe_defense', label: 'Cobertura segura', stat: 'defensa', baseSuccess: 0.70, statWeight: 0.12, riskReward: 0.8, isDefense: true },
        { id: 'balanced_defense', label: 'Marcaje firme', stat: 'defensa', baseSuccess: 0.55, statWeight: 0.22, riskReward: 1.0, isDefense: true },
        { id: 'risky_defense', label: 'Entrada fuerte', stat: 'defensa', baseSuccess: 0.38, statWeight: 0.28, riskReward: 1.4, isDefense: true, cardRisk: 0.15 }
      ]
    }
  };

  const generateKeyMoments = (playerPos, minutesPlayed, isStarter, entryMinute) => {
    const moments = [];
    const minStart = isStarter ? 5 : entryMinute + 3;
    const minEnd = Math.min(89, entryMinute + minutesPlayed - 2);

    if (minEnd <= minStart) return moments;

    let baseChance = 0.35;
    if (player.role === 'Estrella') baseChance = 0.50;
    else if (player.role === 'Titular') baseChance = 0.40;

    const maxMoments = player.role === 'Estrella' ? 3 : player.role === 'Titular' ? 2 : 1;

    const availableTypes = [];

    if (playerPos === 'Delantero') {
      availableTypes.push(
        { type: KEY_MOMENT_TYPES.SHOT_OPPORTUNITY, weight: 35 },
        { type: KEY_MOMENT_TYPES.ONE_ON_ONE, weight: 35 },
        { type: KEY_MOMENT_TYPES.HEADER_CHANCE, weight: 30 }
      );
    } else if (playerPos === 'Centrocampista') {
      availableTypes.push(
        { type: KEY_MOMENT_TYPES.SHOT_OPPORTUNITY, weight: 25 },
        { type: KEY_MOMENT_TYPES.HEADER_CHANCE, weight: 25 },
        { type: KEY_MOMENT_TYPES.DEFENSIVE_DUEL, weight: 30 }
      );
    } else {
      availableTypes.push(
        { type: KEY_MOMENT_TYPES.DEFENSIVE_DUEL, weight: 100 }
      );
    }

    const totalWeight = availableTypes.reduce((sum, t) => sum + t.weight, 0);
    const usedMinutes = new Set();

    for (let i = 0; i < maxMoments; i++) {
      if (Math.random() > baseChance) continue;

      let rand = Math.random() * totalWeight;
      let selectedType = availableTypes[0].type;

      for (const t of availableTypes) {
        rand -= t.weight;
        if (rand <= 0) {
          selectedType = t.type;
          break;
        }
      }

      let minute;
      let tries = 0;
      do {
        minute = Math.floor(Math.random() * (minEnd - minStart)) + minStart;
        tries++;
      } while (usedMinutes.has(minute) && tries < 20);

      if (tries >= 20) continue;
      usedMinutes.add(minute);

      moments.push({
        minute,
        type: selectedType,
        resolved: false
      });

      baseChance *= 0.6;
    }

    return moments.sort((a, b) => a.minute - b.minute);
  };

  const resolveKeyMoment = (moment, chosenOption) => {
    const statValue = player.stats[chosenOption.stat] || 70;
    const normalizedStat = (statValue - 60) / 40;

    let successChance = chosenOption.baseSuccess + (normalizedStat * chosenOption.statWeight);

    if (player.role === 'Estrella') successChance += 0.05;
    else if (player.role === 'Titular') successChance += 0.02;
    else if (player.role === 'Suplente') successChance -= 0.02;

    const randomFactor = (Math.random() * 0.12) - 0.06;
    successChance += randomFactor;

    const maxSuccess = 0.85;
    const minSuccess = 0.05;
    successChance = Math.max(minSuccess, Math.min(maxSuccess, successChance));

    const roll = Math.random();
    const isSuccess = roll < successChance;

    let resultText = '';
    let resultType = 'neutral';
    let goalsAdded = 0;
    let assistsAdded = 0;
    let xpBonus = 0;
    let ratingBonus = 0;
    let gotCard = false;

    if (chosenOption.cardRisk && Math.random() < chosenOption.cardRisk) {
      gotCard = true;
    }

    if (isSuccess) {
      if (chosenOption.isDefense) {
        resultText = getDefenseSuccessText(chosenOption.id);
        resultType = 'defense_success';
        xpBonus = 25;
        ratingBonus = 0.4;
      } else if (chosenOption.isAssist) {
        resultText = getAssistSuccessText(chosenOption.id, moment.type.id);
        resultType = 'assist';
        assistsAdded = 1;
        xpBonus = 30;
        ratingBonus = 0.6;
      } else {
        resultText = getGoalSuccessText(chosenOption.id, moment.type.id);
        resultType = 'goal';
        goalsAdded = 1;
        xpBonus = 45;
        ratingBonus = 1.0;
      }
    } else {
      if (chosenOption.isDefense) {
        resultText = getDefenseFailText(chosenOption.id);
        resultType = 'defense_fail';
        xpBonus = 5;
        ratingBonus = gotCard ? -0.5 : -0.3;
      } else {
        resultText = getFailText(chosenOption.id, moment.type.id);
        resultType = 'miss';
        xpBonus = 8;
        ratingBonus = -0.15;
      }
    }

    return {
      success: isSuccess,
      resultText,
      resultType,
      goalsAdded,
      assistsAdded,
      xpBonus: Math.floor(xpBonus * chosenOption.riskReward),
      ratingBonus: ratingBonus * chosenOption.riskReward,
      chosenOption,
      gotCard
    };
  };

  const getGoalSuccessText = (optionId, momentType) => {
    const texts = {
      safe_shot: ['Gol con seguridad.', 'El portero no llega.', 'Definicion limpia.'],
      balanced_shot: ['Que golazo!', 'Se cuela en la escuadra.', 'Tiro preciso.'],
      risky_shot: ['GOOOOOL! Imparable!', 'Potencia pura. Increible.', 'Estupendo.'],
      safe_one_on_one: ['Colocado bajo. Gol.', 'Definicion facil.', 'Portero sin opciones.'],
      balanced_one_on_one: ['Golazo frente al portero!', 'Marca decisivo.', 'Definicion de clase.'],
      risky_one_on_one: ['Lo regatea y marca! Espectacular!', 'Clase pura.', 'Golazo para el video.'],
      safe_header: ['Cabezazo seguro. Gol.', 'Remate limpio.', 'Portero batido.'],
      balanced_header: ['Cabezazo potente al fondo de la red!', 'Gol de cabeza.', 'Definicion aerea.'],
      risky_header: ['GOOOL acrobatico! Increible!', 'Se estira y marca. Genial.', 'Gol para aplaudir.']
    };
    const options = texts[optionId] || ['Gol!'];
    return options[Math.floor(Math.random() * options.length)];
  };

  const getAssistSuccessText = (optionId, momentType) => {
    return 'Asistencia!';
  };

  const getDefenseSuccessText = (optionId) => {
    const texts = {
      safe_defense: ['Defensa solida. Balon recuperado.', 'Gran cobertura.', 'Corta el ataque.'],
      balanced_defense: ['Entrada firme! Balon limpio.', 'Gran marcaje.', 'Defensa decisiva.'],
      risky_defense: ['Entrada fuerte! Balon despejado!', 'Defensa espectacular.', 'Salva un gol.']
    };
    const options = texts[optionId] || ['Gran defensa!'];
    return options[Math.floor(Math.random() * options.length)];
  };

  const getDefenseFailText = (optionId) => {
    const texts = {
      safe_defense: ['El rival encuentra hueco.', 'Espacio para disparar.'],
      balanced_defense: ['El rival lo supera.', 'Ocasion para el contrario.'],
      risky_defense: ['Tarjeta amarilla!', 'Falta en el area. Penalti.']
    };
    const options = texts[optionId] || ['El rival avanza.'];
    return options[Math.floor(Math.random() * options.length)];
  };

  const getFailText = (optionId, momentType) => {
    const texts = {
      safe_shot: ['El portero estaba atento. Despeja.', 'Se va alto.', 'Falla la definicion.'],
      balanced_shot: ['El portero realiza una gran parada.', 'Pasa rozando el palo.', 'Fuera.'],
      risky_shot: ['El portero hace una parada espectacular!', 'Se va por la linea de fondo.', 'Despeja en el ultimo momento.'],
      safe_one_on_one: ['El portero atrapa.', 'Definicion fallida.', 'Se va fuera.'],
      balanced_one_on_one: ['Gran parada del portero!', 'Pasa muy cerca.', 'Falla en el mano a mano.'],
      risky_one_on_one: ['El portero cierra bien. Falla el regateo.', 'Definicion fallida.', 'Pierde el balon.'],
      safe_header: ['El portero atrapa el balon.', 'Cabezazo alto.', 'Se va fuera.'],
      balanced_header: ['Defensa despeja en el aire.', 'Gran parada aerea.', 'Se va por encima.'],
      risky_header: ['Increible parada! No entra!', 'Se va fuera por poco.', 'El portero despeja acrobaticamente.']
    };
    const options = texts[optionId] || ['No pudo ser.'];
    return options[Math.floor(Math.random() * options.length)];
  };

  const INJURY_TYPES = [
    { type: 'Contusion leve', weeks: 1, probability: 0.20 },
    { type: 'Sobrecarga muscular', weeks: 1, probability: 0.18 },
    { type: 'Esguince de tobillo grado I', weeks: 2, probability: 0.15 },
    { type: 'Distension en isquiotibiales', weeks: 2, probability: 0.12 },
    { type: 'Contusion en muslo', weeks: 1, probability: 0.10 },
    { type: 'Esguince de tobillo grado II', weeks: 3, probability: 0.08 },
    { type: 'Desgarro en gemelo', weeks: 3, probability: 0.05 },
    { type: 'Lesion en aductor', weeks: 3, probability: 0.04 },
    { type: 'Contractura lumbar', weeks: 2, probability: 0.03 },
    { type: 'Desgarro en cuadriceps', weeks: 4, probability: 0.02 },
    { type: 'Fractura de dedo del pie', weeks: 2, probability: 0.01 },
    { type: 'Lesion en menisco', weeks: 5, probability: 0.01 },
    { type: 'Esguince de rodilla', weeks: 4, probability: 0.005 },
    { type: 'Fractura de nariz', weeks: 2, probability: 0.003 },
    { type: 'Luxacion de hombro', weeks: 6, probability: 0.002 },
    { type: 'Rotura de ligamento cruzado', weeks: 24, probability: 0.001 }
  ];

  const calculateInjuryRisk = (minutesPlayed, position, fisico, badges = []) => {
    let baseRisk = 0.02;

    const minutesFactor = minutesPlayed / 90;
    baseRisk += minutesFactor * 0.03;

    if (position === 'Defensa') baseRisk += 0.01;
    else if (position === 'Delantero') baseRisk += 0.005;

    const fisicoFactor = (85 - fisico) / 100;
    baseRisk += fisicoFactor * 0.02;

    if (badges.includes('De Cristal')) {
      baseRisk *= 1.75;
    }
    if (badges.includes('Fuerte')) {
      baseRisk *= 0.50;
    }

    return Math.max(0.01, Math.min(0.12, baseRisk));
  };

  const generateInjury = (minutesPlayed) => {
    const injuryRoll = Math.random();
    const totalRisk = calculateInjuryRisk(minutesPlayed, player.position, player.stats.fisico, player.badges);

    if (injuryRoll > totalRisk) return null;

    let rand = Math.random();
    let cumulative = 0;

    for (const injury of INJURY_TYPES) {
      cumulative += injury.probability;
      if (rand <= cumulative) {
        return {
          type: injury.type,
          weeks: injury.weeks
        };
      }
    }

    return INJURY_TYPES[0];
  };

  const startLiveMatch = (matchData, roundIndex, matchIndex) => {
    const homeOvrBase = getTeamOvr(matchData.home);
    const awayOvrBase = getTeamOvr(matchData.away);

    let homeOvrEffective = homeOvrBase + 3;
    let awayOvrEffective = awayOvrBase;

    let didPlayerPlay = true;
    let minutesPlayed = 0;
    let isStarter = false;

    if (player.injury.isInjured) {
      didPlayerPlay = false;
    } else {
      let playChance = 1.0;
      if (player.role === 'Suplente') playChance = 0.30;
      else if (player.role === 'Rotación') playChance = 0.60;
      else if (player.role === 'Titular') playChance = 0.95;
      else if (player.role === 'Estrella') playChance = 0.99;

      if (Math.random() > playChance) didPlayerPlay = false;
    }

    if (didPlayerPlay) {
      if (player.role === 'Estrella' || player.role === 'Titular') isStarter = Math.random() < 0.95;
      else if (player.role === 'Rotación') isStarter = Math.random() < 0.60;
      else isStarter = Math.random() < 0.10;

      if (isStarter) {
        minutesPlayed = 60 + Math.floor(Math.random() * 31);
      } else {
        minutesPlayed = 10 + Math.floor(Math.random() * 36);
      }

      if (player.team === matchData.home) {
        homeOvrEffective += calculatePlayerContribution(true, minutesPlayed);
      } else {
        awayOvrEffective += calculatePlayerContribution(true, minutesPlayed);
      }
    }

    const diff = homeOvrEffective - awayOvrEffective;

    const homeShots = Math.max(1, Math.floor(5.5 + (diff / 4.5) + (Math.random() * 2.5 - 1.25)));
    const awayShots = Math.max(1, Math.floor(5.5 - (diff / 4.5) + (Math.random() * 2.5 - 1.25)));

    const processGoals = (numOccasions, teamDiff) => {
      let goals = 0;
      for (let i = 0; i < numOccasions; i++) {
        const typeRand = Math.random();
        let prob = 0;
        if (typeRand < 0.18) prob = 0.32 + (teamDiff * 0.011);
        else if (typeRand < 0.62) prob = 0.12 + (teamDiff * 0.006);
        else prob = 0.03 + (teamDiff * 0.0025);
        if (Math.random() < Math.max(0.01, Math.min(0.85, prob))) goals++;
      }
      return goals;
    };

    let finalHomeScore = processGoals(homeShots, diff);
    let finalAwayScore = processGoals(awayShots, -diff);

    const isKnockout = matchData.type === 'CUP' || (matchData.type === 'UCL' && !matchData.group) || matchData.type === 'INTL_KO';
    if (isKnockout && finalHomeScore === finalAwayScore) {
      const resolved = resolveKnockoutDraw(finalHomeScore, finalAwayScore, homeOvrEffective, awayOvrEffective);
      finalHomeScore = resolved.finalHomeScore;
      finalAwayScore = resolved.finalAwayScore;
    }

    let playerGoals = 0;
    let playerAssists = 0;
    let matchRating = 6.0;
    let matchXp = 0;

    const myTeamFinalGoals = didPlayerPlay ? (player.team === matchData.home ? finalHomeScore : finalAwayScore) : 0;
    const oppFinalGoals = didPlayerPlay ? (player.team === matchData.home ? finalAwayScore : finalHomeScore) : 0;

    let reservedGoal = false;
    let myTeamGoalsForCalculation = myTeamFinalGoals;

    if (didPlayerPlay && minutesPlayed > 0 && myTeamFinalGoals > 0 && isStarter) {
      reservedGoal = true;
      myTeamGoalsForCalculation = Math.max(0, myTeamFinalGoals - 1);
    }

    if (didPlayerPlay && minutesPlayed > 0) {
      const minuteFraction = minutesPlayed / 90;

      if (minutesPlayed > 10 && myTeamGoalsForCalculation > 0) {
        let goalShareProb = 0.02;

        if (player.position === 'Delantero') {
          goalShareProb = 0.25 + ((player.stats.tiro - 60) / 100) * 0.20;
        } else if (player.position === 'Centrocampista') {
          goalShareProb = 0.10 + ((player.stats.tiro - 60) / 100) * 0.12;
        } else {
          goalShareProb = 0.02 + ((player.stats.tiro - 60) / 100) * 0.08;
        }

        goalShareProb *= minuteFraction;
        goalShareProb = Math.max(0, Math.min(0.95, goalShareProb));

        for (let g = 0; g < myTeamGoalsForCalculation; g++) {
          if (Math.random() < goalShareProb) {
            playerGoals++;
            goalShareProb *= 0.5;
          }
        }
      }

      const myTeamAttackGoals = myTeamGoalsForCalculation - playerGoals;
      if (minutesPlayed > 15 && myTeamAttackGoals > 0) {
        const passingFactor = (player.stats.pase - 60) / 100;
        const regueFactor = (player.stats.regate - 60) / 100;

        let assistProb = 0.05;
        if (player.position === 'Centrocampista') {
          assistProb = 0.20 + (passingFactor * 0.20) + (regueFactor * 0.10);
        } else if (player.position === 'Delantero') {
          assistProb = 0.12 + (passingFactor * 0.18) + (regueFactor * 0.12);
        } else {
          assistProb = 0.08 + (passingFactor * 0.15) + (regueFactor * 0.08);
        }

        assistProb *= minuteFraction;
        assistProb = Math.max(0, Math.min(0.85, assistProb));

        for (let g = 0; g < myTeamAttackGoals; g++) {
          if (Math.random() < assistProb) {
            playerAssists++;
            assistProb *= 0.50;
          }
        }
      }

      const defenseFactor = (player.stats.defensa - 60) / 100;

      let ratingChange = 0;

      ratingChange += playerGoals * 0.8;
      ratingChange += playerAssists * 0.6;

      if (myTeamFinalGoals > oppFinalGoals) {
        ratingChange += 0.9;
      } else if (myTeamFinalGoals === oppFinalGoals) {
        ratingChange += 0.2;
      } else {
        ratingChange -= 0.7;
      }

      const overallPerformance = (
        ((player.stats.ritmo - 60) / 100) * 0.15 +
        ((player.stats.pase - 60) / 100) * 0.20 +
        ((player.stats.regate - 60) / 100) * 0.20 +
        defenseFactor * 0.20 +
        ((player.stats.fisico - 60) / 100) * 0.15
      );

      ratingChange += overallPerformance * 2.0;
      ratingChange += (Math.random() * 1.6) - 0.8;

      matchRating = Math.min(10.0, Math.max(3.0, 6.0 + ratingChange));

      matchXp = 35;
      if (myTeamFinalGoals > oppFinalGoals) matchXp += 50;
      else if (myTeamFinalGoals === oppFinalGoals && !isKnockout) matchXp += 20;
      else if (myTeamFinalGoals === oppFinalGoals && isKnockout) matchXp += 35;
      else matchXp += 10;

      matchXp += (playerGoals * 40) + (playerAssists * 25);
      matchXp += Math.floor(matchRating * 4);
      matchXp = Math.floor(matchXp * (minuteFraction * 0.5 + 0.5));
    } else {
      matchXp = 10;
    }

    const timeline = [];
    const usedMinutes = new Set();

    let playerEntryMinute = 1;
    if (didPlayerPlay) {
      if (isStarter) {
        playerEntryMinute = 1;
      } else {
        playerEntryMinute = 90 - minutesPlayed;
      }
    }

    const getUniqueMinute = (start = 1, end = 90) => {
      let m;
      let tries = 0;
      const safeStart = Math.min(start, end);
      do {
        m = Math.floor(Math.random() * (end - safeStart + 1)) + safeStart;
        tries++;
      } while (usedMinutes.has(m) && tries < 20);
      usedMinutes.add(m);
      return m;
    };

    const keyMoments = didPlayerPlay ? generateKeyMoments(player.position, minutesPlayed, isStarter, playerEntryMinute) : [];

    keyMoments.forEach(km => {
      usedMinutes.add(km.minute);
      timeline.push({
        minute: km.minute,
        type: 'KEY_MOMENT',
        team: 'mine',
        momentData: km,
        text: `MOMENTO CLAVE: ${km.type.title}`
      });
    });

    let myTeamGoalsLeft = player.team === matchData.home ? finalHomeScore : finalAwayScore;
    let oppGoalsLeft = player.team === matchData.home ? finalAwayScore : finalHomeScore;
    let myGoalsLeft = playerGoals;

    for (let i = 0; i < myTeamGoalsLeft; i++) {
      const isMine = myGoalsLeft > 0;
      let min;
      if (isMine) {
        min = getUniqueMinute(Math.max(5, playerEntryMinute), 89);
        myGoalsLeft--;
      } else {
        min = getUniqueMinute(5, 89);
      }
      timeline.push({
        minute: min,
        type: 'GOAL',
        team: 'mine',
        text: isMine ? `¡GOLAZO! ${player.name} marca para el equipo.` : `¡GOL! Gran jugada colectiva que termina en la red.`
      });
    }

    for (let i = 0; i < oppGoalsLeft; i++) {
      const min = getUniqueMinute(5, 89);
      timeline.push({
        minute: min,
        type: 'GOAL',
        team: 'opp',
        text: `Gol del rival. La defensa no pudo hacer nada.`
      });
    }

    if (didPlayerPlay && !isStarter) {
      timeline.push({
        minute: playerEntryMinute,
         type: 'SUB',
         team: 'mine',
         text: 'SALES AL CAMPO. Es tu momento de brillar!'
       });
    }

    const chancesTexts = {
      mine: [
        'Disparo que se va rozando el palo.',
        'Ocasion clara que el portero despeja.',
        'Remate de cabeza que sale desviado.',
        'Centro peligroso al area que nadie remata.',
        'Disparo lejano que sale alto.'
      ],
      opp: [
        'Disparo del rival que sale fuera.',
        'El portero despeja un centro peligroso.',
        'Contraataque rival que termina en nada.',
        'Tiro lejano del rival que no encuentra porteria.',
        'Ocasion del rival que sale desviada.'
      ]
    };

    const cardTexts = [
      'Tarjeta amarilla por falta tactica.',
      'Amarilla por protestar al arbitro.',
      'Tarjeta por entrada dura.',
      'Amonestacion por perder tiempo.'
    ];

    const numChancesMine = Math.floor(Math.random() * 3) + 1;
    const numChancesOpp = Math.floor(Math.random() * 3) + 1;

    for (let i = 0; i < numChancesMine; i++) {
      const min = getUniqueMinute(8, 88);
      timeline.push({
        minute: min,
        type: 'CHANCE',
        team: 'mine',
        text: chancesTexts.mine[Math.floor(Math.random() * chancesTexts.mine.length)]
      });
    }

    for (let i = 0; i < numChancesOpp; i++) {
      const min = getUniqueMinute(8, 88);
      timeline.push({
        minute: min,
        type: 'CHANCE',
        team: 'opp',
        text: chancesTexts.opp[Math.floor(Math.random() * chancesTexts.opp.length)]
      });
    }

    if (Math.random() < 0.35) {
      const min = getUniqueMinute(15, 85);
      timeline.push({
        minute: min,
        type: 'CARD',
        team: Math.random() < 0.5 ? 'mine' : 'opp',
        text: cardTexts[Math.floor(Math.random() * cardTexts.length)]
      });
    }

    if (Math.random() < 0.20) {
      const min = getUniqueMinute(20, 80);
      timeline.push({
        minute: min,
        type: 'CARD',
        team: Math.random() < 0.5 ? 'mine' : 'opp',
        text: cardTexts[Math.floor(Math.random() * cardTexts.length)]
      });
    }

    timeline.push({
      minute: 1,
      type: 'INFO',
      team: 'none',
      text: 'Comienza el partido. El arbitro da el pitido inicial.'
    });

    timeline.push({
      minute: 45,
      type: 'INFO',
      team: 'none',
      text: 'Final de la primera parte. Los equipos se retiran al vestuario.'
    });

    timeline.push({
      minute: 46,
      type: 'INFO',
      team: 'none',
      text: 'Comienza la segunda parte.'
    });

    timeline.sort((a, b) => a.minute - b.minute);

    setKeyMoment(null);
    setKeyMomentResult(null);

    setLiveMatch({
      ...matchData,
      roundIndex,
      matchIndex,
      minute: 0,
      currentHomeScore: 0,
      currentAwayScore: 0,
      events: timeline,
      logs: [],
      keyMoments,
      keyMomentBonuses: { goals: 0, assists: 0, xp: 0, rating: 0 },
      finalResult: { finalHomeScore, finalAwayScore, playerGoals, playerAssists, matchRating, matchXp, didPlayerPlay, minutesPlayed },
      reservedGoal,
      reservedGoalUsed: false,
      isFinished: false,
      isPaused: false
    });

    setLiveSpeed(500);
    setView('live_match');
  };

  useEffect(() => {
    if (view !== 'live_match' || !liveMatch || liveMatch.isFinished || liveMatch.isPaused) return;

    const timer = setInterval(() => {
      setLiveMatch(prev => {
        if (prev.isPaused) return prev;

        const nextMinute = prev.minute + 1;

        const keyMomentEvent = prev.events.find(e => e.minute === nextMinute && e.type === 'KEY_MOMENT' && !e.resolved);

        if (keyMomentEvent) {
          setKeyMoment(keyMomentEvent.momentData);
          return { ...prev, minute: nextMinute, isPaused: true };
        }

        const newEvents = prev.events.filter(e => e.minute === nextMinute && e.type !== 'KEY_MOMENT');
        const newLogs = [...prev.logs];
        let hScore = prev.currentHomeScore;
        let aScore = prev.currentAwayScore;

        newEvents.forEach(e => {
          newLogs.push(e);
          if (e.type === 'GOAL') {
            if (prev.home === player.team) {
               if (e.team === 'mine') hScore++; else aScore++;
            } else {
               if (e.team === 'mine') aScore++; else hScore++;
            }
          }
        });

        if (commentaryRef.current) {
          commentaryRef.current.scrollTop = commentaryRef.current.scrollHeight;
        }

        if (nextMinute >= 90) {
          clearInterval(timer);
          return { ...prev, minute: 90, currentHomeScore: hScore, currentAwayScore: aScore, logs: newLogs, isFinished: true };
        }

        return { ...prev, minute: nextMinute, currentHomeScore: hScore, currentAwayScore: aScore, logs: newLogs };
      });
    }, liveSpeed);

    return () => clearInterval(timer);
  }, [view, liveMatch, liveSpeed]);

  const handleKeyMomentChoice = (chosenOption) => {
    if (!keyMoment || !liveMatch) return;

    const result = resolveKeyMoment(keyMoment, chosenOption);
    setKeyMomentResult(result);

    setTimeout(() => {
      setLiveMatch(prev => {
        const newLogs = [...prev.logs];
        const newBonuses = { ...prev.keyMomentBonuses };
        const newEvents = [...prev.events];

        let hScore = prev.currentHomeScore;
        let aScore = prev.currentAwayScore;

        if (result.gotCard) {
          newLogs.push({
            minute: prev.minute,
            type: 'CARD',
            team: 'mine',
            text: `Tarjeta amarilla para ${player.name} por entrada dura.`,
            isKeyMoment: true
          });
          newBonuses.rating -= 0.3;
        }

        if (result.resultType === 'goal') {
          newLogs.push({
            minute: prev.minute,
            type: 'GOAL',
            team: 'mine',
            text: `GOLAZO! ${player.name}: ${result.resultText}`,
            isKeyMoment: true
          });
          newEvents.push({
            minute: prev.minute,
            type: 'GOAL',
            team: 'mine',
            text: `¡GOLAZO! ${player.name} marca tras un momento clave.`,
            isKeyMoment: true
          });
          if (prev.home === player.team) hScore++;
          else aScore++;
          newBonuses.goals += 1;
        } else if (result.resultType === 'assist') {
          newLogs.push({
            minute: prev.minute,
            type: 'GOAL',
            team: 'mine',
            text: `ASISTENCIA! ${player.name}: ${result.resultText}`,
            isKeyMoment: true
          });
          newEvents.push({
            minute: prev.minute,
            type: 'GOAL',
            team: 'mine',
            text: `¡GOL! Asistencia de ${player.name} en un momento clave.`,
            isKeyMoment: true
          });
          if (prev.home === player.team) hScore++;
          else aScore++;
          newBonuses.assists += 1;
        } else if (result.resultType === 'defense_success') {
          newLogs.push({
            minute: prev.minute,
            type: 'DEFENSE',
            team: 'mine',
            text: `GRAN DEFENSA! ${player.name}: ${result.resultText}`,
            isKeyMoment: true
          });
        } else if (result.resultType === 'defense_fail') {
          newLogs.push({
            minute: prev.minute,
            type: 'CHANCE',
            team: 'opp',
            text: `${result.resultText} Ocasion peligrosa del rival.`,
            isKeyMoment: true
          });
        } else {
          newLogs.push({
            minute: prev.minute,
            type: 'CHANCE',
            team: 'mine',
            text: `${result.resultText}`,
            isKeyMoment: true
          });
        }

        newBonuses.xp += result.xpBonus;
        newBonuses.rating += result.ratingBonus;

        const updatedEvents = newEvents.map(e =>
          e.type === 'KEY_MOMENT' && e.momentData.minute === keyMoment.minute
            ? { ...e, resolved: true }
            : e
        ).sort((a, b) => a.minute - b.minute);

        const reservedGoalWasUsed = false;

        return {
          ...prev,
          currentHomeScore: hScore,
          currentAwayScore: aScore,
          logs: newLogs,
          events: updatedEvents,
          keyMomentBonuses: newBonuses,
          reservedGoalUsed: prev.reservedGoalUsed || reservedGoalWasUsed,
          isPaused: false
        };
      });

      setKeyMoment(null);
      setKeyMomentResult(null);
    }, 2000);
  };

 const finishLiveMatch = () => {
  const { roundIndex, matchIndex, finalResult, keyMomentBonuses, currentHomeScore, currentAwayScore } = liveMatch;

  const newSchedule = leagueSchedule.map(round => ({
    ...round,
    matches: round.matches.map(match => ({...match}))
  }));

  const tempStandings = JSON.parse(JSON.stringify(standings));
  let tempCompetitions = JSON.parse(JSON.stringify(competitionsData));

  let actualHomeScore = currentHomeScore;
  let actualAwayScore = currentAwayScore;

  const finalScoreStr = `${actualHomeScore}-${actualAwayScore}`;
  newSchedule[roundIndex].matches[matchIndex].score = finalScoreStr;

  let totalPlayerGoals = finalResult.playerGoals + (keyMomentBonuses?.goals || 0);
  let totalPlayerAssists = finalResult.playerAssists + (keyMomentBonuses?.assists || 0);

  const playerTeamScore = liveMatch.home === player.team ? actualHomeScore : actualAwayScore;
  const validatedPlayerGoals = Math.min(totalPlayerGoals, playerTeamScore);
  const validatedPlayerAssists = Math.min(totalPlayerAssists, Math.max(0, playerTeamScore - validatedPlayerGoals));

  const totalXp = finalResult.matchXp + (keyMomentBonuses?.xp || 0);
  const totalRating = Math.min(10, Math.max(3, finalResult.matchRating + (keyMomentBonuses?.rating || 0)));

  let newInjury = null;
  if (finalResult.didPlayerPlay && finalResult.minutesPlayed > 0) {
    newInjury = generateInjury(finalResult.minutesPlayed);
  }

  if (finalResult.didPlayerPlay) {
    setPlayer(prev => ({
      ...prev,
      xp: prev.xp + totalXp,
      seasonStats: {
        goals: prev.seasonStats.goals + validatedPlayerGoals,
        assists: prev.seasonStats.assists + validatedPlayerAssists,
        matches: prev.seasonStats.matches + 1,
        ratingSum: prev.seasonStats.ratingSum + totalRating
      },
      injury: newInjury ? {
        isInjured: true,
        type: newInjury.type,
        weeksRemaining: newInjury.weeks
      } : prev.injury
    }));
  } else {
    setPlayer(prev => ({ ...prev, xp: prev.xp + 10 }));
  }

  const myMatch = newSchedule[roundIndex].matches[matchIndex];

  if (myMatch.type === 'LEAGUE') {
    updateTableWithResult(tempStandings, myMatch.home, myMatch.away, actualHomeScore, actualAwayScore, true);
  } else if (myMatch.type === 'UCL' && myMatch.group) {
    tempCompetitions = updateUCLTable(tempCompetitions, myMatch.home, myMatch.away, actualHomeScore, actualAwayScore, myMatch.group);
  }
  
  if (myMatch.type === 'CUP' && tempCompetitions.cup) {
     tempCompetitions.cup.forEach(r => r.matches.forEach(m => { 
         if(m.home === myMatch.home && m.away === myMatch.away) m.score = finalScoreStr; 
     }));
  }
  if (myMatch.type === 'UCL' && !myMatch.group && tempCompetitions.ucl && tempCompetitions.ucl.knockouts) {
     tempCompetitions.ucl.knockouts.forEach(r => r.matches.forEach(m => { 
         if(m.home === myMatch.home && m.away === myMatch.away) m.score = finalScoreStr; 
     }));
  }
  
  // Actualizar Bracket Internacional (Tu partido)
  if (myMatch.type === 'INTL_KO' && tempCompetitions.intl) {
     tempCompetitions.intl.forEach(r => r.matches.forEach(m => { 
         if(m.home === myMatch.home && m.away === myMatch.away) m.score = finalScoreStr; 
     }));
  }

  // Simular resto de la jornada
  newSchedule[roundIndex].matches.forEach(m => {
    if (m.score) return;

    const hOvr = getTeamOvr(m.home);
    const aOvr = getTeamOvr(m.away);
    const diff = (hOvr + 3) - aOvr;
    
    let hScore = Math.floor(Math.random() * Math.max(1, 2 + diff/10));
    let aScore = Math.floor(Math.random() * Math.max(1, 2 - diff/10));

    const isKnockout = m.type === 'CUP' || (m.type === 'UCL' && !m.group) || m.type === 'INTL_KO';
    if (isKnockout && hScore === aScore) {
      const resolved = resolveKnockoutDraw(hScore, aScore, hOvr + 3, aOvr);
      hScore = resolved.finalHomeScore;
      aScore = resolved.finalAwayScore;
    }

    const simScoreStr = `${hScore}-${aScore}`;
    m.score = simScoreStr;

    if (m.type === 'LEAGUE') updateTableWithResult(tempStandings, m.home, m.away, hScore, aScore, true);
    else if (m.type === 'UCL' && m.group) tempCompetitions = updateUCLTable(tempCompetitions, m.home, m.away, hScore, aScore, m.group);
    
    if (m.type === 'CUP' && tempCompetitions.cup) {
       tempCompetitions.cup.forEach(r => r.matches.forEach(cm => { if(cm.home===m.home && cm.away===m.away) cm.score = simScoreStr; }));
    }
    if (m.type === 'UCL' && !m.group && tempCompetitions.ucl && tempCompetitions.ucl.knockouts) {
       tempCompetitions.ucl.knockouts.forEach(r => r.matches.forEach(cm => { if(cm.home===m.home && cm.away===m.away) cm.score = simScoreStr; }));
    }
    // Actualizar Bracket Internacional (Simulados)
    if (m.type === 'INTL_KO' && tempCompetitions.intl) {
       tempCompetitions.intl.forEach(r => r.matches.forEach(cm => { if(cm.home===m.home && cm.away===m.away) cm.score = simScoreStr; }));
    }
  });

  const roundMatches = newSchedule[roundIndex].matches;
  const isRoundComplete = roundMatches.every(m => m.score);

  if (isRoundComplete) {
    const roundType = roundMatches[0].type;
    
    if (roundType === 'CUP') {
      const winners = roundMatches.map(m => {
        const [h, a] = m.score.split('-').map(Number);
        return h > a ? m.home : m.away;
      });
      if (winners.length > 1) {
        const nextRoundName = winners.length === 8 ? 'Copa 4tos' : winners.length === 4 ? 'Copa Semis' : 'COPA FINAL';
        const nextDate = new Date(currentDate); 
        nextDate.setDate(nextDate.getDate() + 28);
        
        const nextMatches = [];
        for(let i=0; i<winners.length; i+=2) {
          nextMatches.push({ home: winners[i], away: winners[i+1], type: 'CUP', score: null });
        }
        
        const newRoundObj = { round: nextRoundName, date: nextDate, matches: nextMatches };
        newSchedule.push(newRoundObj);
        newSchedule.sort((a,b) => a.date - b.date);
        
        if (!tempCompetitions.cup) tempCompetitions.cup = [];
        tempCompetitions.cup.push(newRoundObj);
      }
    } 
    // TORNEO INTERNACIONAL COMPLETO
    else if (roundType === 'INTL_KO') {
       const winners = roundMatches.map(m => {
         const [h, a] = m.score.split('-').map(Number);
         return h > a ? m.home : m.away;
       });

       if (!winners.includes(player.team)) {
           setTournamentStage('eliminated');
       } else if (winners.length === 1) {
           if (winners[0] === player.team) setTournamentStage('winner');
       }

       if (winners.length > 1) {
           let nextRoundName = '';
           if (winners.length === 8) nextRoundName = 'Cuartos';
           else if (winners.length === 4) nextRoundName = 'Semis';
           else if (winners.length === 2) nextRoundName = 'Final';

           const nextDate = new Date(currentDate);
           nextDate.setDate(nextDate.getDate() + 4);

           const nextMatches = [];
           for (let i = 0; i < winners.length; i += 2) {
               nextMatches.push({ home: winners[i], away: winners[i+1], score: null, type: 'INTL_KO' });
           }

           const newRoundObj = { round: nextRoundName, date: nextDate, matches: nextMatches };
           newSchedule.push(newRoundObj);
           
           if (!tempCompetitions.intl) tempCompetitions.intl = [];
           tempCompetitions.intl.push(newRoundObj);
       }
    }
    else if (roundType === 'UCL' && !roundMatches[0].group) {
      const winners = roundMatches.map(m => {
        const [h, a] = m.score.split('-').map(Number);
        return h > a ? m.home : m.away;
      });
      if (winners.length > 1) {
        let nextRoundName = '';
        if (winners.length === 8) nextRoundName = 'UCL 4tos';
        else if (winners.length === 4) nextRoundName = 'UCL Semis';
        else if (winners.length === 2) nextRoundName = 'UCL FINAL';
        
        const nextDate = new Date(currentDate); 
        nextDate.setDate(nextDate.getDate() + 14);
        
        const nextMatches = [];
        for(let i=0; i<winners.length; i+=2) {
           nextMatches.push({ home: winners[i], away: winners[i+1], type: 'UCL', score: null });
        }
        
        const newRoundObj = { round: nextRoundName, date: nextDate, matches: nextMatches };
        newSchedule.push(newRoundObj);
        newSchedule.sort((a,b) => a.date - b.date);
        
        if (!tempCompetitions.ucl.knockouts) tempCompetitions.ucl.knockouts = [];
        tempCompetitions.ucl.knockouts.push(newRoundObj);
      }
    }
    else if (roundType === 'UCL' && roundMatches[0].group) {
      if (newSchedule[roundIndex].round.includes('J6')) {
         const uclSt = tempCompetitions.ucl.standings;
         const groupWinners = [];
         const groupRunners = [];
         ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].forEach(g => {
           if (!tempCompetitions.ucl.groups[g]) return;
           const groupTeams = Object.keys(uclSt).filter(t => uclSt[t].group === g);
           const sorted = groupTeams.sort((a,b) => uclSt[b].pts - uclSt[a].pts || (uclSt[b].gf - uclSt[b].gc) - (uclSt[a].gf - uclSt[a].gc));
           groupWinners.push({ team: sorted[0], group: g });
           groupRunners.push({ team: sorted[1], group: g });
         });

         const shuffledRunners = [...groupRunners].sort(() => Math.random() - 0.5);

         const nextDate = new Date(currentDate);
         nextDate.setMonth(nextDate.getMonth() + 2);

         const nextMatches = [];
         for(let i=0; i<groupWinners.length; i++) {
            let runnerIdx = shuffledRunners.findIndex(r => r.group !== groupWinners[i].group);
            if (runnerIdx === -1) runnerIdx = 0;
            const runner = shuffledRunners.splice(runnerIdx, 1)[0];
            nextMatches.push({ home: groupWinners[i].team, away: runner.team, type: 'UCL', score: null });
         }

         const newRoundObj = { round: 'UCL 8vos', date: nextDate, matches: nextMatches };
         newSchedule.push(newRoundObj);
         newSchedule.sort((a,b) => a.date - b.date);

         if (!tempCompetitions.ucl.knockouts) tempCompetitions.ucl.knockouts = [];
         tempCompetitions.ucl.knockouts.push(newRoundObj);
      }
    }
  }

  setLeagueSchedule(newSchedule);
  setStandings(tempStandings);
  setCompetitionsData(tempCompetitions);

  setMatchResult({
    home: liveMatch.home,
    away: liveMatch.away,
    homeScore: actualHomeScore,
    awayScore: actualAwayScore,
    didPlay: finalResult.didPlayerPlay,
    matchRating: totalRating,
    minutesPlayed: finalResult.minutesPlayed,
    playerGoals: validatedPlayerGoals,
    playerAssists: validatedPlayerAssists,
    xpGained: totalXp,
    injury: newInjury
  });
};

const simulateMatch = () => {

  const roundsTodayIndices = [];
  leagueSchedule.forEach((r, i) => {
    const isPastOrToday = r.date <= currentDate || isSameDate(r.date, currentDate);
    const hasPendingMatches = r.matches.some(m => !m.score);
    if (isPastOrToday && hasPendingMatches) roundsTodayIndices.push(i);
  });

  if (roundsTodayIndices.length === 0) return;

  const newSchedule = leagueSchedule.map(round => ({
    ...round,
    matches: round.matches.map(match => ({...match}))
  }));

  const tempStandings = JSON.parse(JSON.stringify(standings));
  let tempCompetitions = JSON.parse(JSON.stringify(competitionsData));

  roundsTodayIndices.forEach(roundIndex => {
      const round = newSchedule[roundIndex];
      round.matches.forEach((match, mIdx) => {
        if (match.score) return;

        let homeOvr = getTeamOvr(match.home);
        let awayOvr = getTeamOvr(match.away);

        const isPlayerInMatch = match.home === player.team || match.away === player.team;
        if (isPlayerInMatch && player.team !== 'Agente Libre') {
          let playChance = 1.0;
          if (player.role === 'Suplente') playChance = 0.30;
          else if (player.role === 'Rotación') playChance = 0.60;
          else if (player.role === 'Titular') playChance = 0.95;
          else if (player.role === 'Estrella') playChance = 0.99;

          if (Math.random() < playChance) {
            let minutesPlayed = 0;
            let isStarter = false;
            if (player.role === 'Estrella' || player.role === 'Titular') isStarter = Math.random() < 0.95;
            else if (player.role === 'Rotación') isStarter = Math.random() < 0.60;
            else isStarter = Math.random() < 0.10;

            if (isStarter) {
              minutesPlayed = 60 + Math.floor(Math.random() * 31);
            } else {
              minutesPlayed = 10 + Math.floor(Math.random() * 36);
            }
            const contribution = calculatePlayerContribution(true, minutesPlayed);
            if (match.home === player.team) {
              homeOvr += contribution;
            } else {
              awayOvr += contribution;
            }
          }
        }

        const homeOvrEffective = homeOvr + 3;
        const diff = homeOvrEffective - awayOvr;

        const homeCoachStyle = getTeamCoachStyle(match.home);
        const awayCoachStyle = getTeamCoachStyle(match.away);
        const homeModifiers = getCoachStyleModifiers(homeCoachStyle);
        const awayModifiers = getCoachStyleModifiers(awayCoachStyle);

        const homeShots = Math.max(1, Math.floor(5.5 + (diff / 4.5) + (Math.random() * 2.5 - 1.25) + homeModifiers.shotsBonus));
        const awayShots = Math.max(1, Math.floor(5.5 - (diff / 4.5) + (Math.random() * 2.5 - 1.25) + awayModifiers.shotsBonus));

        const processGoals = (numOccasions, teamDiff, probBonus, opponentConcedePenalty) => {
          let goals = 0;
          for (let i = 0; i < numOccasions; i++) {
            const typeRand = Math.random();
            let prob = 0;
            if (typeRand < 0.18) prob = 0.32 + (teamDiff * 0.011);
            else if (typeRand < 0.62) prob = 0.12 + (teamDiff * 0.006);
            else prob = 0.03 + (teamDiff * 0.0025);
            prob += probBonus + opponentConcedePenalty;
            if (Math.random() < Math.max(0.01, Math.min(0.85, prob))) goals++;
          }
          return goals;
        };

        let hScore = processGoals(homeShots, diff, homeModifiers.goalProbBonus, awayModifiers.concedePenalty);
        let aScore = processGoals(awayShots, -diff, awayModifiers.goalProbBonus, homeModifiers.concedePenalty);

        const isKnockout = match.type === 'CUP' || (match.type === 'UCL' && !match.group) || match.type === 'INTL_KO';
        if (isKnockout && hScore === aScore) {
          const resolved = resolveKnockoutDraw(hScore, aScore, homeOvrEffective, awayOvr);
          hScore = resolved.finalHomeScore;
          aScore = resolved.finalAwayScore;
        }

        const scoreStr = `${hScore}-${aScore}`;
        newSchedule[roundIndex].matches[mIdx].score = scoreStr;

        if (match.type === 'LEAGUE') updateTableWithResult(tempStandings, match.home, match.away, hScore, aScore, true);
        else if (match.type === 'UCL' && match.group) tempCompetitions = updateUCLTable(tempCompetitions, match.home, match.away, hScore, aScore, match.group);
        
        if (match.type === 'CUP' && tempCompetitions.cup) {
           tempCompetitions.cup.forEach(r => r.matches.forEach(cm => { if(cm.home===match.home && cm.away===match.away) cm.score = scoreStr; }));
        }
        if (match.type === 'UCL' && !match.group && tempCompetitions.ucl && tempCompetitions.ucl.knockouts) {
           tempCompetitions.ucl.knockouts.forEach(r => r.matches.forEach(cm => { if(cm.home===match.home && cm.away===match.away) cm.score = scoreStr; }));
        }
        if (match.type === 'INTL_KO' && tempCompetitions.intl) {
           tempCompetitions.intl.forEach(r => r.matches.forEach(cm => { if(cm.home===match.home && cm.away===match.away) cm.score = scoreStr; }));
        }
      });
      
      const roundMatches = newSchedule[roundIndex].matches;
      const isRoundComplete = roundMatches.every(m => m.score);

      if (isRoundComplete) {
        const roundType = roundMatches[0].type;
        
        if (roundType === 'INTL_KO') {
           const winners = roundMatches.map(m => {
             const [h, a] = m.score.split('-').map(Number);
             return h > a ? m.home : m.away;
           });

           if (!winners.includes(player.team)) {
               setTournamentStage('eliminated');
           } else if (winners.length === 1) {
               if (winners[0] === player.team) setTournamentStage('winner');
           }

           if (winners.length > 1) {
               let nextRoundName = '';
               if (round.round === 'Octavos') nextRoundName = 'Cuartos';
               else if (round.round === 'Cuartos') nextRoundName = 'Semis';
               else if (round.round === 'Semis') nextRoundName = 'Final';
               
               if (nextRoundName) {
                   const nextDate = new Date(currentDate);
                   nextDate.setDate(nextDate.getDate() + 4);
                   
                   const nextMatches = [];
                   for (let i = 0; i < winners.length; i += 2) {
                       nextMatches.push({ home: winners[i], away: winners[i+1], score: null, type: 'INTL_KO' });
                   }

                   const newRoundObj = { round: nextRoundName, date: nextDate, matches: nextMatches };
                   newSchedule.push(newRoundObj);
                   if (!tempCompetitions.intl) tempCompetitions.intl = [];
                   tempCompetitions.intl.push(newRoundObj);
               }
           }
        } 
        else if (roundType === 'CUP') {
          const winners = roundMatches.map(m => {
            const [h, a] = m.score.split('-').map(Number);
            return h > a ? m.home : m.away;
          });
          if (winners.length > 1) {
            const nextRoundName = winners.length === 8 ? 'Copa 4tos' : winners.length === 4 ? 'Copa Semis' : 'COPA FINAL';
            const nextDate = new Date(currentDate); nextDate.setDate(nextDate.getDate() + 28);
            const nextMatches = [];
            for(let i=0; i<winners.length; i+=2) nextMatches.push({ home: winners[i], away: winners[i+1], type: 'CUP', score: null });
            const newRoundObj = { round: nextRoundName, date: nextDate, matches: nextMatches };
            newSchedule.push(newRoundObj);
            newSchedule.sort((a,b) => a.date - b.date);
            if (!tempCompetitions.cup) tempCompetitions.cup = [];
            tempCompetitions.cup.push(newRoundObj);
          }
        } else if (roundType === 'UCL' && roundMatches[0].group) {
           if (round.round.includes('J6')) {
             const uclSt = tempCompetitions.ucl.standings;
             const groupWinners = [];
             const groupRunners = [];
             ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].forEach(g => {
               if (!tempCompetitions.ucl.groups[g]) return;
               const groupTeams = Object.keys(uclSt).filter(t => uclSt[t].group === g);
               const sorted = groupTeams.sort((a,b) => uclSt[b].pts - uclSt[a].pts || (uclSt[b].gf - uclSt[b].gc) - (uclSt[a].gf - uclSt[a].gc));
               groupWinners.push({ team: sorted[0], group: g });
               groupRunners.push({ team: sorted[1], group: g });
             });

             const shuffledRunners = [...groupRunners].sort(() => Math.random() - 0.5);

             const nextDate = new Date(currentDate); nextDate.setMonth(nextDate.getMonth() + 2);

             const nextMatches = [];
             for(let i=0; i<groupWinners.length; i++) {
                let runnerIdx = shuffledRunners.findIndex(r => r.group !== groupWinners[i].group);
                if (runnerIdx === -1) runnerIdx = 0;
                const runner = shuffledRunners.splice(runnerIdx, 1)[0];
                nextMatches.push({ home: groupWinners[i].team, away: runner.team, type: 'UCL', score: null });
             }

             const newRoundObj = { round: 'UCL 8vos', date: nextDate, matches: nextMatches };
             newSchedule.push(newRoundObj);
             newSchedule.sort((a,b) => a.date - b.date);
             if (!tempCompetitions.ucl.knockouts) tempCompetitions.ucl.knockouts = [];
             tempCompetitions.ucl.knockouts.push(newRoundObj);
          }
        } else if (roundType === 'UCL' && !roundMatches[0].group) {
          const winners = roundMatches.map(m => {
            const [h, a] = m.score.split('-').map(Number);
            return h > a ? m.home : m.away;
          });
          if (winners.length > 1) {
            let nextRoundName = '';
            if (winners.length === 8) nextRoundName = 'UCL 4tos';
            else if (winners.length === 4) nextRoundName = 'UCL Semis';
            else if (winners.length === 2) nextRoundName = 'UCL FINAL';
            const nextDate = new Date(currentDate); nextDate.setDate(nextDate.getDate() + 14);
            const nextMatches = [];
            for(let i=0; i<winners.length; i+=2) nextMatches.push({ home: winners[i], away: winners[i+1], type: 'UCL', score: null });
            const newRoundObj = { round: nextRoundName, date: nextDate, matches: nextMatches };
            newSchedule.push(newRoundObj);
            newSchedule.sort((a,b) => a.date - b.date);
            if (!tempCompetitions.ucl.knockouts) tempCompetitions.ucl.knockouts = [];
            tempCompetitions.ucl.knockouts.push(newRoundObj);
          }
        }
      }
  });

  setLeagueSchedule(newSchedule);
  setStandings(tempStandings);
  setCompetitionsData(tempCompetitions);
};

  const getMatchForDate = (date) => {
    if (!leagueSchedule.length || player.team === 'Agente Libre') return null;
    const round = leagueSchedule.find(r => isSameDate(r.date, date));
    if (!round) return null;
    return round.matches.find(m => m.home === player.team || m.away === player.team);
  };

  const getNextMatch = () => {
    if (!leagueSchedule.length || player.team === 'Agente Libre') return null;
    for (const round of leagueSchedule) {
      if (round.date >= currentDate) {
        const match = round.matches.find(m => m.home === player.team || m.away === player.team);
        if (match && (round.date > currentDate || (isSameDate(round.date, currentDate) && !match.score))) {
          return { match, date: round.date, round: round.round };
        }
      }
    }
    return null;
  };

  const startInternationalTournament = (type, year) => {
    setCurrentTournament(type);
    setTournamentStage('r16'); 
    const startMonth = 6; 
    const startDate = new Date(year, startMonth, 15);
    setCurrentDate(startDate);
    
    let participants = [];
    const allNations = [...nationalTeams];

    if (type === 'EURO') {
       const euroNations = [
         'Francia', 'España', 'Inglaterra', 'Alemania', 'Portugal', 'Países Bajos', 'Italia', 'Bélgica',
         'Croacia', 'Suiza', 'Dinamarca', 'Polonia', 'Suecia', 'Ucrania', 'Turquía', 'Austria',
         'Serbia', 'Rep. Checa', 'Escocia', 'Rumanía'
       ];
       participants = allNations.filter(t => euroNations.includes(t.name)).sort((a, b) => b.ovr - a.ovr);
    } else {
       participants = [...allNations].sort((a, b) => b.ovr - a.ovr);
    }

    const playerNation = allNations.find(n => n.name === player.nationality);

    if (!participants.find(p => p.name === player.nationality)) {
       participants = participants.filter((_, i) => i !== 15);
       participants.push(playerNation);
       participants.sort((a, b) => b.ovr - a.ovr);
    }

    const final16 = participants.slice(0, 16);
    
    const matches = [];
    for (let i = 0; i < 8; i++) {
      matches.push({
        home: final16[i * 2].name,
        away: final16[i * 2 + 1].name,
        score: null,
        type: 'INTL_KO'
      });
    }

    const firstRoundObj = {
      round: 'Octavos',
      date: new Date(startDate),
      matches: matches
    };
    
    setLeagueSchedule([firstRoundObj]);
    setStandings({}); 
    
    setCompetitionsData(prev => ({
      ...prev,
      intl: [firstRoundObj]
    }));

    setPlayer(prev => ({
      ...prev,
      originalTeam: prev.team,
      originalColor: prev.teamColor,
      team: prev.nationality,
      teamColor: playerNation ? playerNation.color : '#333'
    }));
  };

  const calculateSeasonRewards = () => {
    const spGained = Math.floor(player.xp / 500); 
    setPlayer(prev => ({
      ...prev,
      skillPoints: prev.skillPoints + spGained,
      xp: 0
    }));
    setView('upgrades');
  };

  const processSeasonEvolution = () => {
    const newChanges = [];
    const newLeagues = leagues.map(league => {
      const newTeams = league.teams.map(team => {
        let change = Math.floor(Math.random() * 6) - 2;
        if (team.ovr > 90) change -= 1;
        if (team.ovr < 70) change += 1;
        const newOvr = Math.max(60, Math.min(95, team.ovr + change));
        const finalChange = newOvr - team.ovr;
        newChanges.push({ team: team.name, league: league.name, oldOvr: team.ovr, newOvr: newOvr, change: finalChange, color: team.color });
        return { ...team, ovr: newOvr };
      });
      return { ...league, teams: newTeams };
    });
    setLeagues(newLeagues);
    setSeasonChanges(newChanges);
    setView('season_summary');
  };

  const generateContractOffers = () => {
    const myOvr = player.ovr;
    const offers = [];
    const allTeams = [];
    leagues.forEach(l => l.teams.forEach(t => allTeams.push({ ...t, leagueId: l.id })));

    const canTeamSignPlayer = (teamOvr, teamStatus, playerOvr) => {
      const ovrDiff = playerOvr - teamOvr;

      if (ovrDiff <= 3) return true;

      if (teamStatus === 'Ultra Rico' && ovrDiff <= 8) return true;
      if (teamStatus === 'Rico' && ovrDiff <= 5) return true;
      if (teamStatus === 'Estándar' && ovrDiff <= 2) return true;
      if (teamStatus === 'Humilde' && ovrDiff <= 0) return true;

      return false;
    };

    const currentTeamData = allTeams.find(t => t.name === player.team);
    if (currentTeamData) {
      const newVal = calculateValue(player.ovr, player.age);
      const newWage = calculateWage(newVal) * 1.1;
      offers.push({
        type: 'Renovación',
        team: currentTeamData.name,
        color: currentTeamData.color,
        ovr: currentTeamData.ovr,
        wage: newWage,
        years: 3,
        leagueId: currentTeamData.leagueId,
        desc: 'Tu equipo actual quiere que te quedes.'
      });
    }

    const potentialTeams = allTeams.filter(t =>
      t.name !== player.team &&
      Math.abs(t.ovr - myOvr) <= 5 &&
      canTeamSignPlayer(t.ovr, t.status, myOvr)
    );
    if (potentialTeams.length > 0) {
      const t = potentialTeams[Math.floor(Math.random() * potentialTeams.length)];
      const newVal = calculateValue(player.ovr, player.age);
      offers.push({
        type: 'Transferencia',
        team: t.name,
        color: t.color,
        ovr: t.ovr,
        wage: calculateWage(newVal),
        years: 4,
        leagueId: t.leagueId,
        desc: 'Un proyecto deportivo interesante.'
      });
    }

    let betterTeams = allTeams.filter(t =>
      t.name !== player.team &&
      t.ovr > myOvr + 2 &&
      canTeamSignPlayer(t.ovr, t.status, myOvr)
    );

    if (betterTeams.length > 0) {
      const t = betterTeams[Math.floor(Math.random() * betterTeams.length)];
      const newVal = calculateValue(player.ovr, player.age);
      offers.push({
        type: 'Gran Oportunidad',
        team: t.name,
        color: t.color,
        ovr: t.ovr,
        wage: calculateWage(newVal) * 1.2,
        years: 2,
        leagueId: t.leagueId,
        desc: 'Un desafío en un club de mayor nivel.'
      });
    }

    setContractOffers(offers.slice(0, 3));
    setView('contract_offers');
  };

const setupNewSeasonSchedule = () => {
  const nextSeason = season + 1;

  if (!isValidYear(nextSeason)) {
    console.error('Año inválido para nueva temporada:', nextSeason);
    return;
  }

  const nextDate = createSafeDate(nextSeason, 7, 17);

  const myLeague = leagues.find(l => l.id === player.leagueId);
  const leagueTeams = myLeague ? myLeague.teams : [];

  let schedule = [];
  const newStandings = {};
  let uclInfo = null, cupInfo = null;

  if (leagueTeams.length > 0) {
     const lSchedule = generateLeagueSchedule(leagueTeams, `${nextSeason}-08-17`);
     const cupBracket = generateCupBracket(leagueTeams, `${nextSeason}-09-23`);
     const uclData = generateUCLGroups(leagues, `${nextSeason}-10-07`, standings);

     schedule = [...lSchedule, ...cupBracket, ...uclData.schedule].sort((a,b) => a.date - b.date);
     uclInfo = uclData;
     cupInfo = cupBracket;

     leagueTeams.forEach(t => {
       newStandings[t.name] = { pts: 0, pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0 };
     });
  }

  setSeason(nextSeason);
  setCurrentDate(nextDate);
  setLeagueSchedule(schedule);
  setStandings(newStandings);
  setCompetitionsData({ ucl: uclInfo, cup: cupInfo, intl: null });
  setView('home');
};

  const handleSeasonTransition = () => {
    let leaguePosition = '-';
    if (player.leagueId) {
      const sortedTable = Object.entries(standings).sort((a, b) => b[1].pts - a[1].pts || (b[1].gf - b[1].gc) - (a[1].gf - a[1].gc));
      const posIndex = sortedTable.findIndex(item => item[0] === player.team);
      if (posIndex !== -1) leaguePosition = posIndex + 1;
    }

    const historyEntry = {
      year: season,
      team: player.team,
      teamColor: player.teamColor,
      matches: player.seasonStats.matches,
      goals: player.seasonStats.goals,
      assists: player.seasonStats.assists,
      avgRating: player.seasonStats.matches > 0 ? (player.seasonStats.ratingSum / player.seasonStats.matches).toFixed(1) : '-',
      position: leaguePosition,
      champion: leaguePosition === 1 
    };

    const newYears = Math.max(0, player.contract.years - 1);
    const newValue = calculateValue(player.ovr, player.age);
    
    setPlayer(prev => ({
      ...prev,
      age: prev.age + 1,
      history: [...prev.history, historyEntry],
      seasonStats: { goals: 0, assists: 0, matches: 0, ratingSum: 0 },
      contract: { ...prev.contract, years: newYears, value: newValue }
    }));

    const currentTeamOvr = getTeamOvr(player.team);
    const isTooGood = (player.ovr - currentTeamOvr) >= 6;

    if (currentTournament && player.originalTeam) {
      setPlayer(prev => ({
        ...prev,
        team: prev.originalTeam,
        teamColor: prev.originalColor
      }));
      setCurrentTournament(null);
      setTournamentStage(null);
    }

    if (newYears === 0 || isTooGood) generateContractOffers();
    else setupNewSeasonSchedule();
  };

  const acceptOffer = (offer) => {
    const newRole = calculatePlayerRole(player.ovr, offer.team);
    
    setPlayer(prev => ({
      ...prev,
      team: offer.team,
      teamColor: offer.color,
      leagueId: offer.leagueId,
      role: newRole,
      contract: {
        years: offer.years,
        wage: offer.wage,
        value: calculateValue(prev.ovr, prev.age)
      }
    }));
    setupNewSeasonSchedule();
  };

  const handleNegotiation = (riskLevel) => {
    const currentWage = negotiatingOffer.wage;
    const randomChance = Math.random();
    if (riskLevel === 'low') {
      if (randomChance < 0.70) {
        const newWage = Math.round(currentWage * 1.08);
        setNegotiatingOffer({ ...negotiatingOffer, wage: newWage, desc: "Aceptamos tu contraoferta." });
        setNegotiationStatus('success');
      } else {
        const lowerWage = Math.round(currentWage * 0.95);
        setNegotiatingOffer({ ...negotiatingOffer, wage: lowerWage, desc: "La oferta ha bajado." });
        setNegotiationStatus('fail');
      }
    } else {
      if (randomChance < 0.40) {
        const newWage = Math.round(currentWage * 1.30);
        setNegotiatingOffer({ ...negotiatingOffer, wage: newWage, desc: "Trato hecho, estrella." });
        setNegotiationStatus('success');
      } else setNegotiationStatus('withdrawn');
    }
  };

  const closeNegotiation = (result) => {
    if (result === 'accept') {
      acceptOffer(negotiatingOffer);
      setNegotiatingOffer(null);
      setNegotiationStatus('idle');
    } else if (result === 'withdrawn') {
      setContractOffers(prev => prev.filter(o => o.team !== negotiatingOffer.team));
      setNegotiatingOffer(null);
      setNegotiationStatus('idle');
    } else {
      setNegotiatingOffer(null);
      setNegotiationStatus('idle');
    }
  };

  const upgradeStat = (statKey) => {
    if (player.skillPoints > 0 && player.stats[statKey] < 99) {
      const newStats = { ...player.stats, [statKey]: player.stats[statKey] + 1 };
      let newOvr;

      if (player.position === 'Delantero') {
         const weightedSum = (newStats.tiro * 0.35) + (newStats.ritmo * 0.25) + (newStats.regate * 0.25) + (newStats.fisico * 0.15);
         newOvr = Math.floor(weightedSum);
      } else if (player.position === 'Defensa') {
         const weightedSum = (newStats.defensa * 0.40) + (newStats.fisico * 0.30) + (newStats.ritmo * 0.20) + (newStats.pase * 0.10);
         newOvr = Math.floor(weightedSum);
      } else if (player.position === 'Centrocampista') {
         const weightedSum = (newStats.pase * 0.30) + (newStats.regate * 0.25) + (newStats.ritmo * 0.20) + (newStats.fisico * 0.15) + (newStats.defensa * 0.10);
         newOvr = Math.floor(weightedSum);
      } else {
         const statsValues = Object.values(newStats).sort((a, b) => b - a);
         const top5Sum = statsValues.slice(0, 5).reduce((a, b) => a + b, 0);
         newOvr = Math.floor(top5Sum / 5);
      }

      const newVal = calculateValue(newOvr, player.age);
      setPlayer(prev => ({
        ...prev,
        stats: newStats,
        skillPoints: prev.skillPoints - 1,
        ovr: newOvr,
        contract: { ...prev.contract, value: newVal }
      }));
    }
  };

  const hasMatchesPending = leagueSchedule.some(round =>
    round.matches.some(m => !m.score && (m.type === 'UCL' || m.type === 'CUP' || m.type === 'LEAGUE'))
  );

  const hasTournamentMatchesPending = currentTournament && leagueSchedule.some(round =>
    round.matches.some(m => m.type === 'INTL_KO' && !m.score)
  );

  const isSeasonFinished = currentTournament
    ? ((tournamentStage === 'eliminated' || tournamentStage === 'winner') && !hasTournamentMatchesPending)
    : (currentDate.getMonth() === 5 && currentDate.getDate() >= 30 && !hasMatchesPending); 

  useEffect(() => {
    let timer;
    if (isSimulating) {
      timer = setTimeout(() => {
        const nextDay = new Date(currentDate);
        nextDay.setDate(currentDate.getDate() + 1);

        simulateMatch();

        const hasPendingMatches = leagueSchedule.some(round =>
          round.matches.some(m => !m.score && (m.type === 'UCL' || m.type === 'CUP' || m.type === 'LEAGUE'))
        );
        const seasonFinishedNextDay = !currentTournament && (nextDay.getMonth() === 5 && nextDay.getDate() >= 30) && !hasPendingMatches;

        const hasTournamentPending = currentTournament && leagueSchedule.some(round =>
          round.matches.some(m => m.type === 'INTL_KO' && !m.score)
        );
        const tournamentEnded = currentTournament && (tournamentStage === 'eliminated' || tournamentStage === 'winner') && !hasTournamentPending;
        const noMoreMatches = leagueSchedule.length === 0 || !leagueSchedule.some(r => r.date >= nextDay);

        const isWaitingForSeasonEnd = !currentTournament && (nextDay.getMonth() === 4 || nextDay.getMonth() === 5) && nextDay.getDate() < 30;

        setCurrentDate(nextDay);

        const hasMyMatch = leagueSchedule.find(r => isSameDate(r.date, nextDay))?.matches.some(m => m.home === player.team || m.away === player.team);
        const hasTournamentMatch = currentTournament && leagueSchedule.find(r => isSameDate(r.date, nextDay))?.matches.some(m => m.type === 'INTL_KO');

        if (hasMyMatch || hasTournamentMatch || seasonFinishedNextDay || tournamentEnded || (noMoreMatches && !isWaitingForSeasonEnd)) {
          setIsSimulating(false);
        }
      }, 150);
    }
    return () => clearTimeout(timer);
  }, [isSimulating, currentDate, leagueSchedule, player.team, currentTournament, tournamentStage]);

  const handleMainAction = () => {
    if (currentTournament && (tournamentStage === 'eliminated' || tournamentStage === 'winner') && hasTournamentMatchesPending) {
      setIsSimulating(true);
      return;
    }

    if (isSeasonFinished) {
      const summerYear = season + 1;
      let tournamentType = null;
      if (summerYear % 4 === 0) tournamentType = 'EURO';
      if ((summerYear - 2) % 4 === 0) tournamentType = 'MUNDIAL';
      if (tournamentType && !currentTournament) {
        const myNation = nationalTeams.find(n => n.name === player.nationality);
        if (myNation && player.ovr >= (myNation.ovr - 10)) {
           startInternationalTournament(tournamentType, summerYear);
           return;
        }
      }
      calculateSeasonRewards();
      return;
    }

    const roundsWithPendingMatches = [];
    leagueSchedule.forEach((r, i) => {
      const isPastOrToday = r.date <= currentDate || isSameDate(r.date, currentDate);
      const hasPending = r.matches.some(m => !m.score);
      if (isPastOrToday && hasPending) roundsWithPendingMatches.push(i);
    });

    let myMatchFound = null;
    roundsWithPendingMatches.forEach(idx => {
       const round = leagueSchedule[idx];
       const matchIdx = round.matches.findIndex(m => m.home === player.team || m.away === player.team);
       if (matchIdx !== -1 && !round.matches[matchIdx].score) {
         myMatchFound = { match: round.matches[matchIdx], roundIndex: idx, matchIndex: matchIdx };
       }
    });

    if (myMatchFound) {
      startLiveMatch(myMatchFound.match, myMatchFound.roundIndex, myMatchFound.matchIndex);
    } else {
      if (roundsWithPendingMatches.length > 0) simulateMatch();
      setIsSimulating(true);
    }
  };

  const closeMatchResult = () => {
    setMatchResult(null);

    if (currentTournament && (tournamentStage === 'eliminated' || tournamentStage === 'winner')) {
      const hasTournamentPending = leagueSchedule.some(round =>
        round.matches.some(m => m.type === 'INTL_KO' && !m.score)
      );

      if (!hasTournamentPending) {
        calculateSeasonRewards();
        return;
      }

      const nextTournamentRound = leagueSchedule.find(r =>
        r.matches.some(m => m.type === 'INTL_KO' && !m.score) && r.date > currentDate
      );

      if (nextTournamentRound) {
        setCurrentDate(new Date(nextTournamentRound.date));
        return;
      }
    }

    if (currentTournament) {
      const nextTournamentMatch = leagueSchedule.find(r => {
        const hasMyMatch = r.matches.some(m =>
          (m.home === player.team || m.away === player.team) &&
          m.type === 'INTL_KO' &&
          !m.score
        );
        return hasMyMatch && r.date > currentDate;
      });

      if (nextTournamentMatch) {
        setCurrentDate(new Date(nextTournamentMatch.date));
        return;
      }
    }

    const nextDay = new Date(currentDate);
    nextDay.setDate(currentDate.getDate() + 1);
    setCurrentDate(nextDay);
  };

  useEffect(() => {
    if (scrollContainerRef.current) {
      const currentDayElement = document.getElementById('day-current');
      if (currentDayElement) currentDayElement.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [currentDate]);

  useEffect(() => {
    if (view !== 'creation' && player.contract && player.contract.wage) {
      const currentMonth = currentDate.getMonth();
      const currentYear = currentDate.getFullYear();
      const monthKey = `${currentYear}-${currentMonth}`;

      if (lastPaymentMonthRef.current !== monthKey) {
        setPlayerMoney(prev => prev + player.contract.wage);
        lastPaymentMonthRef.current = monthKey;
      }
    }
  }, [currentDate, player.contract, view]);

  useEffect(() => {
    if (view !== 'creation' && player.injury.isInjured) {
      const currentWeekNumber = Math.floor(currentDate.getTime() / (7 * 24 * 60 * 60 * 1000));
      const weekKey = `${currentDate.getFullYear()}-W${currentWeekNumber}`;

      if (lastInjuryCheckWeekRef.current !== weekKey) {
        lastInjuryCheckWeekRef.current = weekKey;

        setPlayer(prev => {
          if (!prev.injury.isInjured) return prev;

          const newWeeksRemaining = prev.injury.weeksRemaining - 1;

          if (newWeeksRemaining <= 0) {
            return {
              ...prev,
              injury: {
                isInjured: false,
                type: '',
                weeksRemaining: 0
              }
            };
          }

          return {
            ...prev,
            injury: {
              ...prev.injury,
              weeksRemaining: newWeeksRemaining
            }
          };
        });
      }
    }
  }, [currentDate, player.injury, view]);

  const handleStartGame = () => {
    if (!creationData.name.trim()) return;
    let baseStats = { ...INITIAL_PLAYER.stats };
    switch (creationData.position) {
      case 'Delantero': baseStats = { ritmo: 85, tiro: 84, pase: 75, regate: 83, defensa: 45, fisico: 76 }; break;
      case 'Centrocampista': baseStats = { ritmo: 78, tiro: 79, pase: 86, regate: 84, defensa: 70, fisico: 74 }; break;
      case 'Defensa': baseStats = { ritmo: 76, tiro: 55, pase: 74, regate: 70, defensa: 85, fisico: 84 }; break;
      default: break;
    }
    const baseOvr = calculateOvr(baseStats);
    const ovr = baseOvr + Math.floor(Math.random() * 5) - 2; // variación de -2 a +2
    const starterTeams = [];
    leagues.forEach(league => { league.teams.forEach(team => { if (team.ovr >= 78) starterTeams.push({ ...team, leagueId: league.id, leagueName: league.name }); }); });
    const randomTeam = starterTeams.length > 0 ? starterTeams[Math.floor(Math.random() * starterTeams.length)] : { name: 'Agente Libre', color: '#475569', leagueId: null };
    
    let schedule = [];
    const initialStandings = {};
    let uclInfo = null, cupInfo = null;
    if (randomTeam.leagueId) {
       const leagueTeams = leagues.find(l => l.id === randomTeam.leagueId)?.teams || [];
       const lSchedule = generateLeagueSchedule(leagueTeams, `${season}-08-17`);
       const cupBracket = generateCupBracket(leagueTeams, `${season}-09-23`);
       const uclData = generateUCLGroups(leagues, `${season}-10-07`);
       schedule = [...lSchedule, ...cupBracket, ...uclData.schedule].sort((a,b) => a.date - b.date);
       uclInfo = uclData; cupInfo = cupBracket;
       leagueTeams.forEach(t => { initialStandings[t.name] = { pts: 0, pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0 }; });
    }
    const potential = Math.max(ovr + 5, Math.floor(Math.random() * 12) + 88);
    const initialRole = calculatePlayerRole(ovr, randomTeam.name);
    const initValue = calculateValue(ovr, 17);
    const initWage = calculateWage(initValue);

    const initialBadges = [];
    const badgeRoll = Math.random();
    if (badgeRoll < 0.15) {
      initialBadges.push('De Cristal');
    } else if (badgeRoll < 0.25) {
      initialBadges.push('Fuerte');
    }

    setPlayer({
      ...INITIAL_PLAYER, name: creationData.name, nationality: creationData.nationality, position: creationData.position, stats: baseStats, ovr: ovr, potential: potential, role: initialRole, xp: 0, skillPoints: 0, team: randomTeam.name, teamColor: randomTeam.color, leagueId: randomTeam.leagueId, contract: { years: 2, value: initValue, wage: initWage }, badges: initialBadges
    });
    setStandings(initialStandings);
    setLeagueSchedule(schedule);
    setCompetitionsData({ ucl: uclInfo, cup: cupInfo, intl: null });
    setView('home');
  };

  const getOvrColor = (ovr) => {
    if (ovr >= 90) return 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]';
    if (ovr >= 85) return 'bg-teal-500 shadow-[0_0_10px_rgba(20,184,166,0.5)]';
    if (ovr >= 80) return 'bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]';
    if (ovr >= 75) return 'bg-yellow-500';
    if (ovr >= 70) return 'bg-orange-500';
    return 'bg-red-500';
  };
  const getOvrTextColor = (ovr) => {
    if (ovr >= 90) return 'text-emerald-400';
    if (ovr >= 85) return 'text-teal-400';
    if (ovr >= 80) return 'text-blue-400';
    if (ovr >= 75) return 'text-yellow-400';
    if (ovr >= 70) return 'text-orange-400';
    return 'text-red-400';
  };
  const getRoleBadge = (role) => {
    switch(role) {
      case 'Estrella': return <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-yellow-500/20 text-yellow-400 border border-yellow-500/50">🌟 Estrella</span>;
      case 'Titular': return <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/50">✅ Titular</span>;
      case 'Rotación': return <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/50">🔄 Rotación</span>;
      default: return <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/50">🛡️ Suplente</span>;
    }
  };
  const getStatusBadge = (status) => {
    if (status === 'Ultra Rico') return <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-purple-900/80 text-purple-200 border border-purple-500/30 backdrop-blur-sm">💎 Ultra Rico</span>;
    if (status === 'Rico') return <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-900/80 text-emerald-200 border border-emerald-500/30 backdrop-blur-sm">💰 Rico</span>;
    if (status === 'Estándar') return <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-900/80 text-blue-200 border border-blue-500/30 backdrop-blur-sm">⚖️ Estándar</span>;
    if (status === 'Humilde') return <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-700/80 text-slate-300 border border-slate-500/30 backdrop-blur-sm">🛡️ Humilde</span>;
    return null;
  };

  const matchToday = getMatchForDate(currentDate);
  const anyPendingMatches = leagueSchedule.some(r => {
    const isPastOrToday = r.date <= currentDate || isSameDate(r.date, currentDate);
    return isPastOrToday && r.matches.some(m => !m.score);
  });
  const isMatchDay = anyPendingMatches;
  const nextMatchInfo = getNextMatch();

  // --- RENDER VISTAS ---

  if (view === 'live_match' && liveMatch) {
    return (
      <div className="flex flex-col h-screen bg-slate-950 text-white overflow-hidden relative">
        <div className="bg-slate-900 p-6 border-b border-slate-800 shadow-2xl z-10">
          <div className="flex justify-between items-center mb-4">
             <div className="text-center w-1/3">
               <div className="text-2xl font-black text-white">{liveMatch.home}</div>
             </div>
             <div className="flex flex-col items-center w-1/3">
               <div className="text-5xl font-black text-emerald-400 tabular-nums tracking-widest bg-slate-950 px-6 py-2 rounded-xl border border-emerald-500/30 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                 {liveMatch.currentHomeScore} - {liveMatch.currentAwayScore}
               </div>
               <div className="mt-2 text-sm font-bold text-slate-400 bg-slate-800 px-3 py-1 rounded-full flex items-center gap-2">
                 <Clock size={14} className={liveMatch.isFinished ? "" : liveMatch.isPaused ? "text-amber-500" : "animate-pulse text-red-500"}/>
                 {liveMatch.minute}'
                 {liveMatch.isPaused && <span className="text-amber-500 text-xs ml-1">PAUSA</span>}
               </div>
             </div>
             <div className="text-center w-1/3">
               <div className="text-2xl font-black text-white">{liveMatch.away}</div>
             </div>
          </div>

          {!liveMatch.isFinished && !liveMatch.isPaused && (
            <div className="flex justify-center gap-2">
              <button onClick={() => setLiveSpeed(200)} className={`p-2 rounded-lg ${liveSpeed === 200 ? 'bg-emerald-500 text-white' : 'bg-slate-800 text-slate-400'}`}><Play size={16}/></button>
              <button onClick={() => setLiveSpeed(50)} className={`p-2 rounded-lg ${liveSpeed === 50 ? 'bg-emerald-500 text-white' : 'bg-slate-800 text-slate-400'}`}><FastForward size={16}/></button>
              <button onClick={() => setLiveSpeed(10)} className={`p-2 rounded-lg ${liveSpeed === 10 ? 'bg-emerald-500 text-white' : 'bg-slate-800 text-slate-400'}`}><Zap size={16}/></button>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-hidden relative">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none"></div>
          <div ref={commentaryRef} className="h-full overflow-y-auto p-6 space-y-3 scroll-smooth">
            {liveMatch.logs.length === 0 && <div className="text-center text-slate-500 mt-10 italic">El partido esta a punto de comenzar...</div>}
            {liveMatch.logs.map((log, i) => (
              <div key={i} className={`animate-in slide-in-from-bottom-2 fade-in duration-300 flex gap-4
                ${log.type === 'GOAL' && log.team === 'mine' ? 'bg-emerald-900/20 border border-emerald-500/30 p-3 rounded-xl' : ''}
                ${log.type === 'GOAL' && log.team === 'opp' ? 'bg-red-900/20 border border-red-500/30 p-3 rounded-xl' : ''}
                ${log.type === 'DEFENSE' ? 'bg-blue-900/20 border border-blue-500/30 p-3 rounded-xl' : ''}
                ${log.type === 'CHANCE' ? 'bg-slate-800/50 border border-slate-600/30 p-3 rounded-xl' : ''}
              `}>
                <div className="font-bold text-slate-500 w-8 text-right shrink-0">{log.minute}'</div>
                <div>
                  {log.type === 'GOAL' && log.team === 'mine' && <div className="text-emerald-400 font-black text-xs uppercase mb-1 tracking-wider flex items-center gap-1"><CircleDot size={12}/> GOOOL!</div>}
                  {log.type === 'GOAL' && log.team === 'opp' && <div className="text-red-400 font-black text-xs uppercase mb-1 tracking-wider">Gol en contra</div>}
                  {log.type === 'DEFENSE' && <div className="text-blue-400 font-black text-xs uppercase mb-1 tracking-wider flex items-center gap-1"><ShieldCheck size={12}/> Defensa</div>}
                  {log.type === 'CHANCE' && <div className="text-slate-400 font-black text-xs uppercase mb-1 tracking-wider">Ocasion</div>}
                  <div className={`
                    ${log.type === 'GOAL' && log.team === 'mine' ? 'text-white font-bold' : ''}
                    ${log.type === 'GOAL' && log.team === 'opp' ? 'text-red-200' : ''}
                    ${log.type === 'DEFENSE' ? 'text-blue-200' : ''}
                    ${log.type === 'CHANCE' ? 'text-slate-300' : ''}
                    ${log.type === 'SUB' ? 'text-amber-300' : ''}
                    ${!['GOAL', 'DEFENSE', 'CHANCE', 'SUB'].includes(log.type) ? 'text-slate-300' : ''}
                  `}>{log.text}</div>
                </div>
              </div>
            ))}
            {liveMatch.isFinished && (
              <div className="py-6 text-center animate-in zoom-in relative z-20">
                <div className="text-xl font-bold text-white mb-2">FINAL DEL PARTIDO</div>
                <button
                  onClick={finishLiveMatch}
                  className="bg-white text-black px-8 py-3 rounded-full font-bold hover:scale-105 transition-transform shadow-xl cursor-pointer relative z-30"
                >
                  Continuar
                </button>
              </div>
            )}
            <div className="h-20"></div>
          </div>
        </div>

        {keyMoment && !keyMomentResult && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-300">
            <div className="bg-gradient-to-b from-slate-800 to-slate-900 rounded-2xl p-6 max-w-md w-full mx-4 border border-slate-700 shadow-2xl animate-in zoom-in-95 duration-300">
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-amber-500/20 rounded-full mb-4 border border-amber-500/30">
                  <Target size={32} className="text-amber-400" />
                </div>
                <div className="text-amber-400 font-black text-sm uppercase tracking-widest mb-2">Minuto {liveMatch.minute}'</div>
                <h2 className="text-2xl font-black text-white mb-2">{keyMoment.type.title}</h2>
                <p className="text-slate-400 text-sm">{keyMoment.type.description}</p>
              </div>

              <div className="space-y-3">
                {keyMoment.type.options.map((option, idx) => {
                  const statValue = player.stats[option.stat] || 70;
                  const statLabel = option.stat.charAt(0).toUpperCase() + option.stat.slice(1);
                  const difficultyLabel = option.difficulty >= 0.7 ? 'Facil' : option.difficulty >= 0.5 ? 'Normal' : option.difficulty >= 0.35 ? 'Dificil' : 'Muy dificil';
                  const difficultyColor = option.difficulty >= 0.7 ? 'text-emerald-400' : option.difficulty >= 0.5 ? 'text-amber-400' : option.difficulty >= 0.35 ? 'text-orange-400' : 'text-red-400';

                  return (
                    <button
                      key={idx}
                      onClick={() => handleKeyMomentChoice(option)}
                      className="w-full bg-slate-800/80 hover:bg-slate-700/80 border border-slate-600 hover:border-slate-500 rounded-xl p-4 text-left transition-all hover:scale-[1.02] group"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-bold text-white group-hover:text-amber-300 transition-colors">{option.label}</span>
                        <span className={`text-xs font-medium ${difficultyColor}`}>{difficultyLabel}</span>
                      </div>
                      <div className="flex items-center gap-4 text-xs">
                        <div className="flex items-center gap-1 text-slate-400">
                          <Activity size={12} />
                          <span>{statLabel}: <span className="text-white font-medium">{statValue}</span></span>
                        </div>
                        {option.riskReward !== 1.0 && (
                          <div className={`flex items-center gap-1 ${option.riskReward > 1 ? 'text-amber-400' : 'text-slate-500'}`}>
                            <Zap size={12} />
                            <span>{option.riskReward > 1 ? 'Alto riesgo' : 'Seguro'}</span>
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {keyMomentResult && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-200">
            <div className={`rounded-2xl p-8 max-w-sm w-full mx-4 border shadow-2xl animate-in zoom-in-95 duration-300 text-center
              ${keyMomentResult.success ? 'bg-gradient-to-b from-emerald-900/90 to-emerald-950/90 border-emerald-500/50' : 'bg-gradient-to-b from-slate-800 to-slate-900 border-slate-600'}
            `}>
              <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full mb-4 border-2
                ${keyMomentResult.success ? 'bg-emerald-500/20 border-emerald-400' : 'bg-slate-700/50 border-slate-500'}
              `}>
                {keyMomentResult.resultType === 'goal' && <CircleDot size={40} className="text-emerald-400" />}
                {keyMomentResult.resultType === 'assist' && <Star size={40} className="text-emerald-400" />}
                {keyMomentResult.resultType === 'defense_success' && <ShieldCheck size={40} className="text-blue-400" />}
                {keyMomentResult.resultType === 'defense_fail' && <Shield size={40} className="text-red-400" />}
                {keyMomentResult.resultType === 'miss' && <X size={40} className="text-slate-400" />}
              </div>

              <div className={`text-sm font-black uppercase tracking-widest mb-2
                ${keyMomentResult.success ? 'text-emerald-400' : 'text-slate-400'}
              `}>
                {keyMomentResult.resultType === 'goal' && 'GOOOL!'}
                {keyMomentResult.resultType === 'assist' && 'ASISTENCIA!'}
                {keyMomentResult.resultType === 'defense_success' && 'GRAN DEFENSA!'}
                {keyMomentResult.resultType === 'defense_fail' && 'Fallo defensivo'}
                {keyMomentResult.resultType === 'miss' && 'Fallaste'}
              </div>

              <p className="text-white text-lg font-medium mb-4">{keyMomentResult.resultText}</p>

              <div className="flex justify-center gap-4 text-sm">
                <div className="bg-black/30 px-3 py-1 rounded-full">
                  <span className="text-slate-400">XP:</span>
                  <span className={`font-bold ml-1 ${keyMomentResult.xpBonus > 20 ? 'text-emerald-400' : 'text-white'}`}>+{keyMomentResult.xpBonus}</span>
                </div>
                <div className="bg-black/30 px-3 py-1 rounded-full">
                  <span className="text-slate-400">Rating:</span>
                  <span className={`font-bold ml-1 ${keyMomentResult.ratingBonus > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {keyMomentResult.ratingBonus > 0 ? '+' : ''}{keyMomentResult.ratingBonus.toFixed(1)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (view === 'creation') {
    return (
      <div className="flex flex-col h-screen bg-slate-950 text-white font-sans overflow-hidden select-none antialiased items-center justify-center p-6 relative">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-950 to-black z-0"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-teal-600/10 rounded-full blur-3xl z-0"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl z-0"></div>
        
        <div className="w-full max-w-md bg-slate-900/80 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-8 shadow-2xl relative z-10 animate-in zoom-in-95 duration-500">
          <div className="text-center mb-8">
            <div className="inline-block p-4 bg-slate-800 rounded-full mb-4 border border-slate-700 shadow-inner">
              <User size={32} className="text-teal-400" />
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight uppercase">Crear Jugador</h1>
            <p className="text-sm text-slate-400 mt-1">Temporada {`${season}`}</p>
          </div>

          <div className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Nombre</label>
              <input 
                type="text" 
                placeholder="Ej: Leo Messi"
                value={creationData.name}
                onChange={(e) => setCreationData({...creationData, name: e.target.value})}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white placeholder-slate-600 focus:outline-none focus:border-teal-500 transition-colors"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Posición</label>
              <div className="grid grid-cols-3 gap-2">
                {POSITIONS.map(pos => (
                  <button 
                    key={pos}
                    onClick={() => setCreationData({...creationData, position: pos})}
                    className={`p-2.5 rounded-lg text-xs font-medium transition-all border
                      ${creationData.position === pos 
                        ? 'bg-teal-600 border-teal-500 text-white shadow-lg shadow-teal-900/50' 
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-750'}
                    `}
                  >
                    {pos}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Nacionalidad</label>
              <div className="relative">
                <select 
                  value={creationData.nationality}
                  onChange={(e) => setCreationData({...creationData, nationality: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white appearance-none focus:outline-none focus:border-teal-500 transition-colors"
                >
                  {nationalTeams.sort((a,b) => a.name.localeCompare(b.name)).map(team => (
                    <option key={team.name} value={team.name}>{team.name}</option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                  <ChevronDown size={16} />
                </div>
              </div>
            </div>

            <button 
              onClick={handleStartGame}
              disabled={!creationData.name.trim()}
              className={`w-full py-4 rounded-xl font-bold uppercase tracking-widest flex items-center justify-center gap-2 mt-4 shadow-lg transition-all
                ${!creationData.name.trim() 
                  ? 'bg-slate-800 text-slate-600 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-400 hover:to-teal-500 text-white shadow-teal-900/30 hover:scale-[1.02]'}
              `}
            >
              <span>Comenzar Carrera</span>
              <Play size={18} fill="currentColor" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-slate-950 text-white font-sans overflow-hidden select-none antialiased">
      {/* HEADER */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-3 shadow-md border-b border-slate-700/50 flex justify-between items-center z-20 shrink-0">
        <div className="flex items-center gap-2 text-teal-400">
          <Calendar size={18} className="drop-shadow-sm" />
          <span className="font-bold text-sm tracking-wide text-slate-100 uppercase">
             {currentTournament ? currentTournament : `TEMPORADA ${season}`}
          </span>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-medium text-slate-400 bg-slate-900/50 px-2 py-1 rounded-full border border-slate-700/50 uppercase">
          <Clock size={12} />
          <span>{currentDate.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }).toUpperCase()}</span>
        </div>
      </div>

      {/* CALENDAR STRIP */}
      <div className="relative bg-slate-950 border-b border-slate-800 shadow-xl z-10 shrink-0 h-24">
        <div className="absolute top-1 left-3 text-[9px] text-teal-600 font-extrabold uppercase tracking-widest z-0 opacity-80">
          Agenda
        </div>
        <div 
          ref={scrollContainerRef}
          className="flex h-full items-center overflow-x-auto px-4 gap-3 no-scrollbar touch-pan-x"
        >
          {visibleDays.map((date, index) => {
            const isToday = isSameDate(date, currentDate);
            const isPast = date < currentDate && !isToday;
            const match = leagueSchedule.find(r => isSameDate(r.date, date))?.matches.find(m => m.home === player.team || m.away === player.team);
            const isMatchDayOnCal = !!match;

            let dotColor = 'bg-slate-500';
            if (match) {
               if (match.score) dotColor = 'bg-slate-500';
               else if (match.type === 'UCL') dotColor = 'bg-blue-600';
               else if (match.type === 'CUP') dotColor = 'bg-purple-600';
               else if (match.type && match.type.includes('INTL')) dotColor = 'bg-orange-500';
               else dotColor = 'bg-red-500';
            }

            return (
              <div 
                key={index}
                id={isToday ? 'day-current' : `day-${index}`}
                className={`
                  flex-shrink-0 flex flex-col items-center justify-center relative
                  w-14 h-16 rounded-xl border transition-all duration-300
                  ${isToday 
                    ? 'bg-gradient-to-b from-teal-600 to-teal-700 border-teal-400 text-white shadow-lg shadow-teal-900/40 scale-105' 
                    : isPast 
                      ? 'bg-slate-900/50 border-slate-800 text-slate-600' 
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
                  }
                `}
              >
                {isMatchDayOnCal && (
                  <div className={`absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full flex items-center justify-center shadow-sm border border-slate-900 z-10 ${dotColor}`}>
                    {match.score ? (
                      <div className="text-[8px] font-bold text-white">{match.score.split('-')[0]}</div>
                    ) : (
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    )}
                  </div>
                )}
                <span className={`text-[9px] font-bold uppercase ${isToday ? 'text-teal-100' : 'opacity-70'}`}>{getDayName(date)}</span>
                <span className={`text-xl font-bold leading-none ${isToday ? 'text-white' : ''}`}>{getDayNumber(date)}</span>
                <div className={`mt-1.5 w-1 h-1 rounded-full ${isToday ? 'bg-white' : 'bg-transparent'}`}></div>
              </div>
            );
          })}
        </div>
        <div className="absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-slate-950 to-transparent pointer-events-none"></div>
        <div className="absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-slate-950 to-transparent pointer-events-none"></div>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col overflow-hidden bg-gradient-to-b from-slate-900 to-slate-950 relative">
        <div className="absolute inset-0 opacity-5 pointer-events-none bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]"></div>

        {view === 'home' && (
          <div className="flex-1 overflow-y-auto p-5 animate-in fade-in zoom-in-95 duration-300">
            {/* PLAYER HEADER CARD */}
            <div className="flex items-center gap-3 mb-6">
            <div 
                className="h-12 px-4 rounded-xl border-2 border-slate-700 flex items-center justify-center text-white shadow-lg shrink-0" 
                style={{ backgroundColor: player.teamColor, textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}
              >
                {player.team !== 'Agente Libre' ? (
                  <span className="font-bold text-xs uppercase tracking-tight leading-none text-center max-w-[120px]">
                    {player.team}
                  </span>
                ) : (
                  <User size={24} className="text-slate-400" />
                )}
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-white leading-tight">Hola, {player.name}</h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-slate-400">{player.position}</span>
                  <span className="text-slate-600 text-[10px]">|</span>
                  <span className="font-black text-white text-sm">{player.ovr} OVR</span>
                  {getRoleBadge(player.role)}
                  {player.injury.isInjured && (
                    <div className="bg-red-900/30 px-2 py-0.5 rounded border border-red-500/50 flex items-center gap-1">
                      <HeartPulse size={12} className="text-red-400" />
                      <span className="text-[10px] font-bold text-red-400 uppercase">
                        {player.injury.weeksRemaining}sem
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <div className="bg-emerald-900/30 px-3 py-1.5 rounded-lg border border-emerald-700/50 flex flex-col items-end mr-2">
                <span className="text-[9px] text-emerald-400 uppercase font-bold flex items-center gap-1">
                  <Coins size={10} />
                  Ahorros
                </span>
                <span className="text-xs font-black text-emerald-300">
                  {formatMoney(playerMoney)}
                </span>
              </div>
              <div className="bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700 flex flex-col items-end">
                <span className="text-[9px] text-slate-400 uppercase font-bold">Contrato</span>
                <span className={`text-xs font-bold ${player.contract.years <= 1 ? 'text-red-400' : 'text-white'}`}>
                  {player.contract.years} Años
                </span>
              </div>
            </div>

            {/* NEXT MATCH CARD */}
            {nextMatchInfo ? (
              <div className="mb-6 group">
                <div className="text-xs font-bold text-slate-500 uppercase mb-2 ml-1 tracking-wider flex justify-between">
                  <span>Próximo Partido</span>
                  <span>{currentTournament ? nextMatchInfo.round : nextMatchInfo.round.toString().includes('Jornada') ? nextMatchInfo.round : `Jornada ${nextMatchInfo.round}`}</span>
                </div>
                <div className={`bg-slate-800/80 border ${nextMatchInfo.match.type === 'UCL' ? 'border-blue-500/50' : nextMatchInfo.match.type === 'CUP' ? 
                  'border-purple-500/50' : (nextMatchInfo.match.type && nextMatchInfo.match.type.includes('INTL')) ? 'border-orange-500/50' : 'border-slate-700'} rounded-xl p-4 shadow-lg flex items-center justify-between relative overflow-hidden`}>
                  <div className="absolute right-0 top-0 w-24 h-24 bg-white/5 rounded-full blur-2xl -mr-8 -mt-8"></div>
                  
                  <div className="flex items-center gap-4 z-10">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-white leading-none mb-1">
                        {nextMatchInfo.date.getDate()}
                      </div>
                      <div className="text-[10px] uppercase font-bold text-slate-400">
                        {nextMatchInfo.date.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '')}
                      </div>
                    </div>
                    <div className="h-8 w-px bg-slate-700"></div>
                    <div className="flex flex-col">
                      <span className={`text-xs font-bold uppercase mb-0.5 ${nextMatchInfo.match.type === 'UCL' ? 'text-blue-400' : nextMatchInfo.match.type === 'CUP' ? 'text-purple-400' : (nextMatchInfo.match.type && nextMatchInfo.match.type.includes('INTL')) ? 'text-orange-400' : 'text-emerald-400'}`}>
                        {nextMatchInfo.match.type === 'UCL' ? 'Champions League' : nextMatchInfo.match.type === 'CUP' ? 'Copa' : (nextMatchInfo.match.type && nextMatchInfo.match.type.includes('INTL')) ? 'Internacional' : 'Liga'}
                      </span>
                      <span className="text-lg font-bold text-slate-100 truncate max-w-[150px]">
                        {nextMatchInfo.match.home === player.team ? nextMatchInfo.match.away : nextMatchInfo.match.home}
                      </span>
                      <span className="text-[10px] text-slate-500 flex items-center gap-1">
                        <MapPin size={10} />
                        {nextMatchInfo.match.home === player.team ? 'Local (Casa)' : 'Visitante (Fuera)'}
                      </span>
                    </div>
                  </div>
                  <div className={`w-10 h-10 rounded-full ${nextMatchInfo.match.type === 'UCL' ? 'bg-blue-900 text-blue-300' : nextMatchInfo.match.type === 'CUP' ? 
                    'bg-purple-900 text-purple-300' : (nextMatchInfo.match.type && nextMatchInfo.match.type.includes('INTL')) ? 'bg-orange-900 text-orange-300' : 'bg-slate-700 text-slate-400'} flex items-center justify-center border border-white/10 shadow-inner z-10`}>
                    <Trophy size={18} />
                  </div>
                </div>
              </div>
            ) : (
              <div className="mb-6 bg-slate-800/80 border border-indigo-500/30 rounded-xl p-4 text-center">
                <Trophy className="mx-auto text-indigo-400 mb-2" size={32} />
                <h3 className="font-bold text-white">
                  {currentTournament
                    ? (tournamentStage === 'winner' ? '¡CAMPEÓN!' : hasTournamentMatchesPending ? 'Eliminado del Torneo' : 'Eliminado')
                    : 'Temporada Finalizada'}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  {currentTournament
                    ? (hasTournamentMatchesPending ? 'Continúa viendo el resto del torneo hasta el final.' : 'Torneo internacional concluido.')
                    : 'Has completado todos los partidos.'}
                </p>
              </div>
            )}

            {player.team !== 'Agente Libre' && !currentTournament && (
              <div className="mb-6">
                <div className="text-xs font-bold text-slate-500 uppercase mb-2 ml-1 tracking-wider">Entrenador del Equipo</div>
                <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-4 flex items-center gap-4">
                  <div className={`p-3 rounded-lg ${
                    getTeamCoachStyle(player.team) === 'Ofensivo' ? 'bg-red-900/30 text-red-400' :
                    getTeamCoachStyle(player.team) === 'Defensivo' ? 'bg-blue-900/30 text-blue-400' :
                    'bg-slate-700 text-slate-300'
                  }`}>
                    <Briefcase size={24} />
                  </div>
                  <div className="flex-1">
                    <div className="font-bold text-white text-sm">Estilo: {getTeamCoachStyle(player.team)}</div>
                    <div className="text-[10px] text-slate-400 mt-1">
                      {getTeamCoachStyle(player.team) === 'Ofensivo' && 'Más tiros y goles, pero menos solidez defensiva'}
                      {getTeamCoachStyle(player.team) === 'Defensivo' && 'Mayor solidez defensiva, menos ocasiones de gol'}
                      {getTeamCoachStyle(player.team) === 'Balanceado' && 'Enfoque equilibrado entre ataque y defensa'}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* DASHBOARD GRID */}
            <h3 className="text-xs font-bold text-slate-500 uppercase mb-3 ml-1 tracking-wider">Gestión de Carrera</h3>
            <div className="grid grid-cols-1 gap-3">
              <button onClick={() => {
                setView('competitions_combined');
                if(currentTournament) setCombinedTab('intl'); 
                else setCombinedTab('standings');
              }} className="group relative bg-slate-800 hover:bg-slate-750 border border-slate-700 p-4 rounded-xl shadow-lg transition-all overflow-hidden">
                 <div className="flex items-center gap-4 relative z-10">
                   <div className={`p-3 bg-slate-900 rounded-lg ${currentTournament ? 'text-orange-400' : 'text-yellow-500'}`}>
                     {currentTournament ? <Globe size={24} /> : <Trophy size={24} />}
                   </div>
                   <div className="text-left flex-1">
                     <div className="font-bold text-slate-100 text-lg">{currentTournament ? currentTournament : 'Competiciones'}</div>
                     <div className="text-xs text-slate-500">{currentTournament ? 'Ver Cuadro del Torneo' : 'Liga, Copa y Champions'}</div>
                   </div>
                   <ChevronRight size={20} className="text-slate-600" />
                 </div>
              </button>

              <button onClick={() => setView('calendar')} className="group relative bg-slate-800 hover:bg-slate-750 border border-slate-700 p-4 rounded-xl shadow-lg transition-all overflow-hidden">
                 <div className="flex items-center gap-4 relative z-10">
                   <div className="p-3 bg-slate-900 rounded-lg text-indigo-400"><Calendar size={24} /></div>
                   <div className="text-left flex-1">
                     <div className="font-bold text-slate-100 text-lg">Calendario</div>
                     <div className="text-xs text-slate-500">{currentTournament ? 'Partidos del Torneo' : `Temporada ${season}`}</div>
                   </div>
                   <ChevronRight size={20} className="text-slate-600" />
                 </div>
              </button>

              <button onClick={() => setView('player_profile')} className="group relative bg-slate-800 hover:bg-slate-750 border border-slate-700 p-4 rounded-xl shadow-lg transition-all overflow-hidden">
                 <div className="flex items-center gap-4 relative z-10">
                   <div className="p-3 bg-slate-900 rounded-lg text-emerald-400"><User size={24} /></div>
                   <div className="text-left flex-1">
                     <div className="font-bold text-slate-100 text-lg">Mi Jugador</div>
                     <div className="text-xs text-slate-500">Contrato, Valor y Atributos</div>
                   </div>
                   <ChevronRight size={20} className="text-slate-600" />
                 </div>
              </button>
              <button onClick={() => setView('history')} className="group relative bg-slate-800 hover:bg-slate-750 border border-slate-700 p-4 rounded-xl shadow-lg transition-all overflow-hidden">
                 <div className="flex items-center gap-4 relative z-10">
                   <div className="p-3 bg-slate-900 rounded-lg text-orange-400"><List size={24} /></div>
                   <div className="text-left flex-1">
                     <div className="font-bold text-slate-100 text-lg">Historial</div>
                     <div className="text-xs text-slate-500">Trayectoria y Palmarés</div>
                   </div>
                   <ChevronRight size={20} className="text-slate-600" />
                 </div>
              </button>

              <button onClick={() => setView('badges')} className="group relative bg-slate-800 hover:bg-slate-750 border border-slate-700 p-4 rounded-xl shadow-lg transition-all overflow-hidden">
                 <div className="flex items-center gap-4 relative z-10">
                   <div className="p-3 bg-slate-900 rounded-lg text-amber-400"><Medal size={24} /></div>
                   <div className="text-left flex-1">
                     <div className="font-bold text-slate-100 text-lg">Badges</div>
                     <div className="text-xs text-slate-500">Rasgos Especiales</div>
                   </div>
                   <ChevronRight size={20} className="text-slate-600" />
                 </div>
              </button>

              <button onClick={() => setShowProperties(true)} className="group relative bg-slate-800 hover:bg-slate-750 border border-slate-700 p-4 rounded-xl shadow-lg transition-all overflow-hidden">
                 <div className="flex items-center gap-4 relative z-10">
                   <div className="p-3 bg-slate-900 rounded-lg text-cyan-400"><Building2 size={24} /></div>
                   <div className="text-left flex-1">
                     <div className="font-bold text-slate-100 text-lg">Propiedades</div>
                     <div className="text-xs text-slate-500">Coches, Casas y Más</div>
                   </div>
                   <ChevronRight size={20} className="text-slate-600" />
                 </div>
              </button>

              <button onClick={() => setView('database_global')} className="group relative bg-slate-800 hover:bg-slate-750 border border-slate-700 p-4 rounded-xl shadow-lg transition-all overflow-hidden">
                 <div className="flex items-center gap-4 relative z-10">
                   <div className="p-3 bg-slate-900 rounded-lg text-teal-400"><Globe size={24} /></div>
                   <div className="text-left flex-1">
                     <div className="font-bold text-slate-100 text-lg">Explorador Global</div>
                     <div className="text-xs text-slate-500">Base de Datos de Clubes y Selecciones</div>
                   </div>
                   <ChevronRight size={20} className="text-slate-600" />
                 </div>
              </button>
            </div>
          </div>
        )}

        {/* COMPETITIONS VIEW */}
        {view === 'competitions_combined' && (
          <div className="flex flex-col h-full animate-in slide-in-from-right">
            <div className="flex items-center gap-3 p-3 bg-slate-900/80 border-b border-slate-800 z-30 sticky top-0">
              <button onClick={() => setView('home')} className="p-2 hover:bg-slate-800 rounded-full text-slate-400"><ArrowLeft size={20} /></button>
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">Competiciones</h2>
            </div>
            
            <div className="flex border-b border-slate-800 bg-slate-900/50">
              <button 
                onClick={() => setCombinedTab('standings')}
                className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-widest transition-all ${combinedTab === 'standings' ? 'text-teal-400 border-b-2 border-teal-500 bg-teal-500/5' : 'text-slate-500 hover:text-slate-300'}`}
              >
                Liga
              </button>
              <button 
                onClick={() => setCombinedTab('cup')}
                className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-widest transition-all ${combinedTab === 'cup' ? 'text-purple-400 border-b-2 border-purple-500 bg-purple-500/5' : 'text-slate-500 hover:text-slate-300'}`}
              >
                Copa
              </button>
              <button 
                onClick={() => setCombinedTab('ucl')}
                className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-widest transition-all ${combinedTab === 'ucl' ? 'text-blue-400 border-b-2 border-blue-500 bg-blue-500/5' : 'text-slate-500 hover:text-slate-300'}`}
              >
                Champions
              </button>
              {currentTournament && (
                <button 
                  onClick={() => setCombinedTab('intl')}
                  className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-widest transition-all ${combinedTab === 'intl' ? 'text-orange-400 border-b-2 border-orange-500 bg-orange-500/5' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  {currentTournament}
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto">
              
              {combinedTab === 'standings' && (
                <div className="overflow-x-auto pb-20">
                  <table className="w-full text-xs text-left text-slate-300">
                    <thead className="text-[10px] uppercase bg-slate-900 text-slate-500 border-b border-slate-800 sticky top-0 z-10">
                      <tr>
                        <th className="px-3 py-3 text-center">#</th>
                        <th className="px-3 py-3">Equipo</th>
                        <th className="px-2 py-3 text-center">PJ</th>
                        <th className="px-2 py-3 text-center">PG</th>
                        <th className="px-2 py-3 text-center">PE</th>
                        <th className="px-2 py-3 text-center">PP</th>
                        <th className="px-2 py-3 text-center">GF</th>
                        <th className="px-2 py-3 text-center">GC</th>
                        <th className="px-2 py-3 text-center">DIF</th>
                        <th className="px-2 py-3 text-center font-bold text-white">PTS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(standings)
                        .sort((a, b) => b[1].pts - a[1].pts || (b[1].gf - b[1].gc) - (a[1].gf - a[1].gc))
                        .map(([name, data], idx) => {
                          const diff = data.gf - data.gc;
                          return (
                            <tr key={name} className={`border-b border-slate-800/50 ${name === player.team ? 'bg-teal-900/20' : ''}`}>
                              <td className={`px-3 py-4 text-center font-bold ${idx < 4 ? 'text-blue-400' : idx >= 17 ? 'text-red-400' : 'text-slate-500'}`}>{idx + 1}</td>
                              <td className="px-3 py-4 font-bold text-slate-100 truncate max-w-[150px]">{name}</td>
                              <td className="px-2 py-4 text-center">{data.pj}</td>
                              <td className="px-2 py-4 text-center">{data.pg}</td>
                              <td className="px-2 py-4 text-center">{data.pe}</td>
                              <td className="px-2 py-4 text-center">{data.pp}</td>
                              <td className="px-2 py-4 text-center">{data.gf}</td>
                              <td className="px-2 py-4 text-center">{data.gc}</td>
                              <td className={`px-2 py-4 text-center font-medium ${diff > 0 ? 'text-emerald-400' : diff < 0 ? 'text-red-400' : 'text-slate-400'}`}>{diff > 0 ? '+' : ''}{diff}</td>
                              <td className="px-2 py-4 text-center font-black text-white text-sm">{data.pts}</td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              )}

              {combinedTab === 'cup' && (
                <div className="p-4 space-y-4 pb-20">
                    <div className="flex items-center gap-2 mb-3 text-purple-400 font-bold uppercase text-xs tracking-widest"><Trophy size={14}/> Copa de la Liga</div>
                    {competitionsData.cup ? (
                      <div className="space-y-4">
                        {competitionsData.cup.map((roundData, idx) => (
                          <div key={idx} className="bg-slate-800 rounded-xl p-4 border border-slate-700 animate-in slide-in-from-bottom duration-500">
                            <div className="text-xs font-bold text-purple-400 mb-3 uppercase tracking-wider border-b border-slate-700 pb-2">{roundData.round}</div>
                            {roundData.matches.map((m, i) => (
                              <div key={i} className="flex justify-between items-center text-[10px] py-1.5 border-b border-slate-700/50 last:border-0">
                                <span className={`w-5/12 text-right truncate font-medium ${m.home === player.team ? 'text-purple-300 font-bold' : 'text-slate-300'}`}>{m.home}</span>
                                <span className="w-2/12 text-center font-bold text-white bg-slate-900 rounded py-0.5 border border-slate-700">{m.score || "vs"}</span>
                                <span className={`w-5/12 text-left truncate font-medium ${m.away === player.team ? 'text-purple-300 font-bold' : 'text-slate-300'}`}>{m.away}</span>
                              </div>
                            ))}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center p-10 text-slate-500 text-sm">No hay datos de Copa disponibles.</div>
                    )}
                </div>
              )}

              {combinedTab === 'ucl' && (
                <div className="p-4 space-y-6 pb-20">
                  <div className="flex items-center gap-2 mb-3 text-blue-400 font-bold uppercase text-xs tracking-widest"><Globe size={14}/> UEFA Champions League</div>
                  
                  {competitionsData.ucl ? (
                    <>
                      {competitionsData.ucl.groups && (
                        <div className="grid grid-cols-1 gap-4 animate-in slide-in-from-bottom duration-500">
                          {['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map(g => (
                            <div key={g} className="bg-slate-800 rounded-xl p-3 border border-slate-700">
                              <div className="text-xs font-bold text-slate-500 mb-2 flex justify-between"><span>GRUPO {g}</span></div>
                              <table className="w-full text-[10px] text-left text-slate-300">
                                <thead><tr><th>Equipo</th><th className="text-center">PJ</th><th className="text-center">GF</th><th className="text-center">GC</th><th className="text-center">DIF</th><th className="text-center font-bold text-white">PTS</th></tr></thead>
                                <tbody>
                                  {competitionsData.ucl.standings && Object.entries(competitionsData.ucl.standings)
                                    .filter(([_, d]) => d.group === g)
                                    .sort((a,b) => b[1].pts - a[1].pts || (b[1].gf - b[1].gc) - (a[1].gf - a[1].gc))
                                    .map(([name, data], i) => {
                                      const diff = data.gf - data.gc;
                                      return (
                                        <tr key={name} className={`${i < 2 ? 'text-white font-bold' : 'text-slate-400'} ${name === player.team ? 'bg-blue-900/30' : ''}`}>
                                          <td className="py-1 truncate max-w-[120px]">{name}</td>
                                          <td className="text-center">{data.pj}</td>
                                          <td className="text-center">{data.gf}</td>
                                          <td className="text-center">{data.gc}</td>
                                          <td className={`text-center ${diff > 0 ? 'text-emerald-400' : diff < 0 ? 'text-red-400' : 'text-slate-400'}`}>{diff > 0 ? '+' : ''}{diff}</td>
                                          <td className="text-center font-bold">{data.pts}</td>
                                        </tr>
                                      );
                                    })
                                  }
                                </tbody>
                              </table>
                            </div>
                          ))}
                        </div>
                      )}

                      {competitionsData.ucl.knockouts && competitionsData.ucl.knockouts.length > 0 && (
                        <div className="mt-8 animate-in slide-in-from-bottom duration-700">
                          <div className="flex items-center gap-2 mb-3 text-blue-300 font-bold uppercase text-xs tracking-widest"><Trophy size={14}/> Fase Eliminatoria</div>
                          <div className="space-y-3">
                            {competitionsData.ucl.knockouts.map((roundData, idx) => (
                              <div key={idx} className="bg-slate-800 rounded-xl p-3 border border-blue-900/50 shadow-lg shadow-blue-900/10">
                                  <div className="text-xs font-bold text-blue-400 mb-2 uppercase border-b border-blue-900/30 pb-1">{roundData.round}</div>
                                  {roundData.matches.map((m, i) => (
                                    <div key={i} className="flex justify-between items-center text-[10px] py-1 border-b border-slate-700/50 last:border-0">
                                      <span className={`w-5/12 text-right truncate ${m.home === player.team ? 'text-blue-300 font-bold' : 'text-slate-300'}`}>{m.home}</span>
                                      <span className="w-2/12 text-center font-bold text-white bg-slate-900 rounded px-1 mx-1 border border-slate-700">{m.score || "vs"}</span>
                                      <span className={`w-5/12 text-left truncate ${m.away === player.team ? 'text-blue-300 font-bold' : 'text-slate-300'}`}>{m.away}</span>
                                    </div>
                                  ))}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-center p-10 text-slate-500 text-sm">No hay datos de Champions disponibles.</div>
                  )}
                </div>
              )}

              {combinedTab === 'intl' && (
                <div className="p-4 space-y-4 pb-20">
                    <div className="flex items-center gap-2 mb-3 text-orange-400 font-bold uppercase text-xs tracking-widest">
                      <Globe size={14}/> {currentTournament} - Cuadro Final
                    </div>
                    {competitionsData.intl ? (
                      <div className="space-y-4">
                        {competitionsData.intl.map((roundData, idx) => (
                          <div key={idx} className="bg-slate-800 rounded-xl p-4 border border-slate-700 animate-in slide-in-from-bottom duration-500 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-20 h-20 bg-orange-500/5 rounded-full blur-2xl -mr-5 -mt-5"></div>
                            
                            <div className="text-xs font-bold text-orange-400 mb-3 uppercase tracking-wider border-b border-slate-700 pb-2 flex justify-between">
                              <span>{roundData.round}</span>
                              <span className="text-[10px] text-slate-500">{(typeof roundData.date === 'string' ? new Date(roundData.date) : roundData.date).toLocaleDateString()}</span>
                            </div>
                            
                            {roundData.matches.map((m, i) => (
                              <div key={i} className={`flex justify-between items-center text-[10px] py-2 border-b border-slate-700/50 last:border-0 ${m.home === player.team || m.away === player.team ? 'bg-white/5 -mx-2 px-2 rounded' : ''}`}>
                                <span className={`w-5/12 text-right truncate font-medium ${m.home === player.team ? 'text-orange-300 font-bold' : 'text-slate-300'}`}>
                                  {m.home}
                                </span>
                                
                                <span className={`w-2/12 text-center font-bold rounded py-0.5 border ${m.score ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-800 border-slate-700 text-slate-500'}`}>
                                  {m.score || "vs"}
                                </span>
                                
                                <span className={`w-5/12 text-left truncate font-medium ${m.away === player.team ? 'text-orange-300 font-bold' : 'text-slate-300'}`}>
                                  {m.away}
                                </span>
                              </div>
                            ))}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center p-10 text-slate-500 text-sm">Cargando cuadro...</div>
                    )}
                </div>
              )}

            </div>
          </div>
        )}

        {/* PLAYER PROFILE VIEW */}
        {view === 'player_profile' && (
          <div className="flex flex-col h-full animate-in slide-in-from-bottom">
            <div className="p-3 z-30 sticky top-0">
              <button onClick={() => setView('home')} className="p-2 bg-black/20 rounded-full text-white"><ArrowLeft size={20} /></button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 pb-20">
               <div className="bg-slate-800 border border-white/10 rounded-3xl p-6 shadow-2xl relative overflow-hidden mb-6">
                 <div className="flex justify-between items-start mb-6">
                   <div className="flex gap-4 items-center">
                     <div className="w-16 h-16 rounded-2xl border-2 border-white/20 flex items-center justify-center text-white bg-slate-700" style={{ backgroundColor: player.teamColor }}>
                       <span className="font-bold text-xl">{player.team.substring(0, 2).toUpperCase()}</span>
                     </div>
                     <div>
                       <h2 className="text-xl font-black text-white leading-tight">{player.name}</h2>
                       <div className="flex items-center gap-2 text-xs text-slate-300 mt-1"><Globe size={12} className="text-emerald-400" /> <span>{player.nationality}</span></div>
                       <div className="mt-2">{getRoleBadge(player.role)}</div>
                     </div>
                   </div>
                   <div className={`w-12 h-12 rounded-xl ${getOvrColor(player.ovr)} flex items-center justify-center`}><span className="text-xl font-black text-slate-900">{player.ovr}</span></div>
                 </div>
                 
                 <div className="grid grid-cols-2 gap-2 mb-6">
                   <div className="bg-black/30 p-3 rounded-xl flex items-center gap-3 border border-white/5">
                     <div className="p-2 bg-emerald-500/20 rounded-lg text-emerald-400"><Banknote size={16}/></div>
                     <div>
                       <div className="text-[9px] uppercase font-bold text-slate-400">Salario Semanal</div>
                       <div className="text-sm font-bold text-white">{formatMoney(player.contract.wage)}</div>
                     </div>
                   </div>
                   <div className="bg-black/30 p-3 rounded-xl flex items-center gap-3 border border-white/5">
                     <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400"><Coins size={16}/></div>
                     <div>
                       <div className="text-[9px] uppercase font-bold text-slate-400">Valor Mercado</div>
                       <div className="text-sm font-bold text-white">{formatMoney(player.contract.value)}</div>
                     </div>
                   </div>
                   <div className="col-span-2 bg-black/30 p-3 rounded-xl flex items-center justify-between border border-white/5">
                     <div className="flex items-center gap-3">
                       <div className="p-2 bg-purple-500/20 rounded-lg text-purple-400"><Briefcase size={16}/></div>
                       <div>
                         <div className="text-[9px] uppercase font-bold text-slate-400">Contrato Restante</div>
                         <div className="text-sm font-bold text-white">{player.contract.years} Temporadas</div>
                       </div>
                     </div>
                     <div className="h-2 w-24 bg-slate-700 rounded-full overflow-hidden">
                       <div className="h-full bg-purple-500" style={{width: `${Math.min(100, (player.contract.years / 5) * 100)}%`}}></div>
                     </div>
                   </div>
                 </div>
               </div>

               <div className="space-y-4">
                 {Object.entries(player.stats).map(([key, value]) => (
                   <div key={key} className="space-y-1">
                     <div className="flex justify-between text-[10px]"><span className="uppercase font-bold text-slate-300">{key}</span><span className={`font-bold ${getOvrTextColor(value)}`}>{value}</span></div>
                     <div className="h-1.5 w-full bg-slate-700/50 rounded-full overflow-hidden"><div className={`h-full rounded-full ${value >= 75 ? 'bg-emerald-500' : 'bg-red-500'}`} style={{ width: `${value}%` }}></div></div>
                   </div>
                 ))}
               </div>

               <div className="mt-6 bg-slate-900/50 rounded-xl p-4 border border-slate-700/50">
                 <div className="flex justify-between items-center mb-2"><span className="text-[10px] uppercase font-bold text-slate-400">Progreso Temporada</span><span className="text-xs font-bold text-emerald-400">{player.xp} XP</span></div>
                 <div className="h-2 w-full bg-slate-700 rounded-full overflow-hidden"><div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400" style={{ width: `${Math.min(100, (player.xp % 300) / 3)}%` }}></div></div>
               </div>
            </div>
          </div>
        )}

        {/* UPGRADES VIEW */}
        {view === 'upgrades' && (
          <div className="flex flex-col h-full animate-in zoom-in-95 duration-500 bg-slate-950">
            <div className="p-6 text-center">
              <div className="inline-block p-4 bg-emerald-500/20 rounded-full mb-4 border border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.3)]"><Dumbbell size={32} className="text-emerald-400" /></div>
              <h1 className="text-2xl font-black text-white tracking-tight uppercase">Entrenamiento</h1>
            </div>
            
            <div className="flex-1 overflow-y-auto px-6 pb-24">
               <div className="bg-slate-900 rounded-2xl p-4 border border-slate-800 mb-4 flex justify-between items-center shadow-lg">
                 <div className="flex items-center gap-3">
                   <div className="p-2 bg-yellow-500/20 rounded-lg text-yellow-400 border border-yellow-500/30"><Zap size={20} /></div>
                   <div><div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Disponibles</div><div className="text-xl font-black text-white">{player.skillPoints} SP</div></div>
                 </div>
                 <div className="text-right"><div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Potencial Máx</div><div className="text-xl font-black text-purple-400">{player.potential} OVR</div></div>
               </div>

               <div className="space-y-3">
                 {Object.entries(player.stats).map(([key, value]) => (
                   <div key={key} className="bg-slate-800 p-3 rounded-xl border border-slate-700 flex items-center justify-between">
                     <div><div className="text-xs uppercase font-bold text-slate-400 mb-1">{key}</div><div className="text-lg font-bold text-white">{value}</div></div>
                     <button onClick={() => upgradeStat(key)} disabled={player.skillPoints <= 0 || value >= 99} className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold transition-all ${player.skillPoints > 0 && value < 99 ? 
                       'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg' : 'bg-slate-700 text-slate-500 cursor-not-allowed'}`}>+</button>
                   </div>
                 ))}
               </div>
            </div>
            <div className="p-4 bg-slate-900 border-t border-slate-800 shrink-0 z-50">
              <button onClick={processSeasonEvolution} className="w-full text-white font-bold py-4 px-6 rounded-xl flex items-center justify-center gap-3 bg-gradient-to-r from-blue-600 to-indigo-600 shadow-blue-900/30 uppercase tracking-widest">
                <span>Siguiente Temporada</span>
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}

        {/* SEASON SUMMARY VIEW */}
        {view === 'season_summary' && (
          <div className="flex flex-col h-full animate-in slide-in-from-bottom duration-500 bg-slate-950">
            <div className="p-6 text-center border-b border-slate-800 bg-slate-900/50">
              <div className="inline-block p-4 bg-blue-500/20 rounded-full mb-4 border border-blue-500/30 shadow-lg">
                <TrendingUp size={32} className="text-blue-400" />
              </div>
              <h1 className="text-2xl font-black text-white tracking-tight uppercase">Evolución de Clubes</h1>
              <p className="text-xs text-slate-400 mt-2">Resumen de cambios de nivel para la Temporada {season + 1}</p>
            </div>
            
            <div className="flex-1 overflow-y-auto px-4 py-4">
              <div className="mb-4">
                <select 
                  className="w-full bg-slate-900 border border-slate-700 text-white p-3 rounded-xl focus:outline-none focus:border-teal-500"
                  onChange={(e) => setSelectedLeagueId(e.target.value)}
                  value={selectedLeagueId}
                >
                  {leagues.map(l => <option key={l.id} value={l.name}>{l.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {seasonChanges
                  .filter(c => c.league === selectedLeagueId || c.league === leagues.find(l => l.id === selectedLeagueId)?.name)
                  .sort((a,b) => b.newOvr - a.newOvr)
                  .map((change, idx) => (
                  <div key={idx} className="bg-slate-800 rounded-xl p-3 flex items-center justify-between border border-slate-700/50">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-[10px] text-white shadow-md" style={{ backgroundColor: change.color }}>
                        {change.team.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-white">{change.team}</h3>
                        <div className="text-[10px] text-slate-400 flex items-center gap-1">
                          Anterior: <span className="text-slate-300">{change.oldOvr}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className={`flex items-center gap-1 font-bold text-xs px-2 py-1 rounded ${change.change > 0 ? 'bg-green-500/20 text-green-400' : change.change < 0 ? 
                        'bg-red-500/20 text-red-400' : 'bg-slate-700 text-slate-400'}`}>
                        {change.change > 0 ? <ArrowUp size={12}/> : change.change < 0 ? <ArrowDown size={12}/> : <Minus size={12}/>}
                        {Math.abs(change.change)}
                      </div>
                      <div className="bg-slate-900 rounded-lg p-2 min-w-[3rem] text-center border border-slate-700">
                        <span className={`text-base font-black ${getOvrTextColor(change.newOvr)}`}>{change.newOvr}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="p-4 bg-slate-900 border-t border-slate-800 shrink-0 z-50">
              <button onClick={handleSeasonTransition} className="w-full text-white font-bold py-4 px-6 rounded-xl flex items-center justify-center gap-3 bg-gradient-to-r from-teal-600 to-emerald-600 shadow-teal-900/30 uppercase tracking-widest hover:scale-[1.02] transition-transform">
                <span>Comenzar Temporada</span>
                <Play size={18} fill="currentColor" />
              </button>
            </div>
          </div>
        )}

        {/* CONTRACT OFFERS VIEW */}
        {view === 'contract_offers' && (
          <div className="flex flex-col h-full animate-in zoom-in-95 duration-500 bg-slate-950">
            <div className="p-6 text-center">
              <div className="inline-block p-4 bg-yellow-500/20 rounded-full mb-4 border border-yellow-500/30 shadow-lg">
                <PenTool size={32} className="text-yellow-400" />
              </div>
              <h1 className="text-2xl font-black text-white tracking-tight uppercase">Negociación</h1>
              <p className="text-xs text-slate-400 mt-2">Tu contrato ha finalizado o eres demasiado bueno para tu equipo.</p>
            </div>
            <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-4">
              {contractOffers.map((offer, index) => (
                <div key={index} className="bg-slate-800 rounded-2xl p-5 border border-slate-700 relative overflow-hidden group hover:border-teal-500 transition-all">
                  {index === 0 && <div className="absolute top-0 right-0 bg-teal-500 text-white text-[10px] font-bold px-2 py-1 rounded-bl-lg">RECOMENDADO</div>}
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm text-white shadow-md border-2 border-slate-600" style={{ backgroundColor: offer.color }}>
                        {offer.team.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="text-[10px] uppercase font-bold text-slate-400">{offer.type}</div>
                        <h3 className="font-bold text-lg text-white">{offer.team}</h3>
                      </div>
                    </div>
                    <div className="bg-slate-900 px-3 py-1 rounded-lg border border-slate-700 text-center">
                      <div className="text-[9px] uppercase font-bold text-slate-500">Media</div>
                      <div className="font-black text-white">{offer.ovr}</div>
                    </div>
                  </div>
                  <p className="text-xs text-slate-300 mb-4 italic">"{offer.desc}"</p>
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-black/20 p-2 rounded-lg">
                      <div className="text-[9px] uppercase font-bold text-slate-500">Salario Semanal</div>
                      <div className="font-bold text-emerald-400">{formatMoney(offer.wage)}</div>
                    </div>
                    <div className="bg-black/20 p-2 rounded-lg">
                      <div className="text-[9px] uppercase font-bold text-slate-500">Duración</div>
                      <div className="font-bold text-blue-400">{offer.years} Años</div>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      setNegotiatingOffer(offer);
                      setNegotiationStatus('idle');
                    }}
                    className="w-full py-3 rounded-xl bg-slate-700 font-bold text-sm uppercase tracking-wider group-hover:bg-teal-600 group-hover:text-white transition-colors flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 shadow-lg">
                    <Handshake size={16}/> Negociar Contrato
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CALENDAR VIEW */}
        {view === 'calendar' && (
          <div className="flex flex-col h-full animate-in slide-in-from-right">
             <div className="flex items-center gap-3 p-3 bg-slate-900/80 border-b border-slate-800 z-30 sticky top-0">
               <button onClick={() => setView('home')} className="p-2 hover:bg-slate-800 rounded-full text-slate-400"><ArrowLeft size={20} /></button>
               <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">{currentTournament ? currentTournament : `Temporada ${season}`}</h2>
             </div>
             <div className="flex-1 overflow-y-auto p-4 pb-20">
               {leagueSchedule.map((round, idx) => {
                 const myMatch = round.matches.find(m => m.home === player.team || m.away === player.team);
                 if (!myMatch) return null;
                 const isPast = round.date < currentDate;
                 const isToday = isSameDate(round.date, currentDate);
                 
                 return (
                   <div key={idx} className={`relative pl-4 mb-4 border-l-2 ${isPast ? 'border-slate-700' : isToday ? 'bg-teal-500' : 'border-slate-600'}`}>
                     <div className={`absolute -left-[5px] top-0 w-2.5 h-2.5 rounded-full ${isPast ? 'bg-slate-700' : isToday ? 'bg-teal-500' : 'bg-slate-600'}`}></div>
                     <div className="text-xs font-bold text-slate-500 uppercase mb-1">{round.round.toString().includes('Jornada') ? round.round : `Jornada ${round.round}`}</div>
                     <div className={`bg-slate-800 rounded-lg p-3 border ${isToday ? 'border-teal-500' : 'border-slate-700'}`}>
                       <div className="flex justify-between items-center">
                         <div className={`flex-1 text-right font-bold text-sm`}>{myMatch.home}</div>
                         <div className="px-3 text-xs font-black text-white min-w-[3rem] text-center">{myMatch.score || "VS"}</div>
                         <div className={`flex-1 text-left font-bold text-sm`}>{myMatch.away}</div>
                       </div>
                     </div>
                   </div>
                 );
               })}
             </div>
          </div>
        )}

        {/* DATABASE VIEW */}
        {view === 'database_global' && (
          <div className="flex flex-col h-full animate-in slide-in-from-right">
             <div className="flex items-center gap-3 p-3 bg-slate-900/80 border-b border-slate-800 z-30 sticky top-0">
               <button onClick={() => setView('home')} className="p-2 hover:bg-slate-800 rounded-full text-slate-400"><ArrowLeft size={20} /></button>
               <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">Base de Datos</h2>
             </div>
             <div className="flex border-b border-slate-800 bg-slate-900/50">
               <button 
                 onClick={() => setDatabaseTab('clubs')}
                 className={`flex-1 py-3 text-xs font-bold uppercase tracking-widest transition-all ${databaseTab === 'clubs' ? 'text-teal-400 border-b-2 border-teal-500 bg-teal-500/5' : 'text-slate-500'}`}
               >
                 Clubes
               </button>
               <button 
                 onClick={() => setDatabaseTab('nations')}
                 className={`flex-1 py-3 text-xs font-bold uppercase tracking-widest transition-all ${databaseTab === 'nations' ? 'text-teal-400 border-b-2 border-teal-500 bg-teal-500/5' : 'text-slate-500'}`}
               >
                 Selecciones
               </button>
             </div>
             <div className="flex-1 overflow-y-auto">
               {databaseTab === 'clubs' ? (
                 <div>
                   <div className="px-4 py-3 bg-slate-900 sticky top-0 z-10 shadow-md">
                     <button onClick={() => setIsLeagueSelectorOpen(!isLeagueSelectorOpen)} className="w-full bg-slate-800 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-between border border-slate-700">
                       <span>{leagues.find(l => l.id === selectedLeagueId)?.name}</span>
                       <ChevronDown size={18} />
                     </button>
                     {isLeagueSelectorOpen && (
                       <div className="absolute top-full left-4 right-4 mt-2 bg-slate-800 border border-slate-600 rounded-xl z-40 max-h-60 overflow-y-auto shadow-2xl">
                         {leagues.map(l => (
                           <button key={l.id} onClick={() => { setSelectedLeagueId(l.id); setIsLeagueSelectorOpen(false); }} className="w-full text-left px-4 py-3 text-sm hover:bg-slate-700 border-b border-slate-700 last:border-0">{l.name}</button>
                         ))}
                       </div>
                     )}
                   </div>
                   <div className="p-4 grid grid-cols-1 gap-2.5 pb-20">
                     {leagues.find(l => l.id === selectedLeagueId)?.teams.sort((a,b)=>b.ovr-a.ovr).map((team, idx) => (
                       <div key={idx} className="bg-slate-800 rounded-xl p-3 flex items-center justify-between border border-slate-700">
                         <div className="flex items-center gap-3">
                           <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-[10px] text-white" style={{ backgroundColor: team.color }}>{team.name.substring(0, 2).toUpperCase()}</div>
                           <div>
                             <h3 className="font-bold text-sm text-slate-100">{team.name}</h3>
                             <div className="flex">{getStatusBadge(team.status)}</div>
                           </div>
                         </div>
                         <div className="bg-slate-900 rounded-lg p-1.5 min-w-[3rem] text-center border border-slate-700">
                           <span className={`text-base font-black ${getOvrTextColor(team.ovr)}`}>{team.ovr}</span>
                         </div>
                       </div>
                     ))}
                   </div>
                 </div>
               ) : (
                 <div className="p-4 grid grid-cols-1 gap-2.5 pb-20">
                   <div className="flex items-center gap-2 text-blue-400 mb-2 px-1"><Globe size={16} /><h2 className="font-bold text-xs uppercase tracking-widest">Ranking FIFA - Top 20</h2></div>
                   {nationalTeams.sort((a, b) => b.ovr - a.ovr).map((team, idx) => (
                      <div key={idx} className="bg-slate-800 rounded-xl p-3 flex items-center justify-between border border-slate-700 relative overflow-hidden">
                        <div className="flex items-center gap-4 z-10">
                          <span className={`text-sm font-bold w-6 text-center ${idx < 3 ? 'text-yellow-400' : 'text-slate-500'}`}>#{idx + 1}</span>
                          <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-[10px] text-white shadow-md border-2 border-slate-700/50" style={{ backgroundColor: team.color, textShadow: '0 1px 2px rgba(0,0,0,0.6)' }}>
                             {team.name.substring(0, 3).toUpperCase()}
                          </div>
                          <h3 className="font-bold text-sm text-slate-200">{team.name}</h3>
                        </div>
                        <div className="flex flex-col items-center justify-center bg-slate-900/50 rounded-lg p-1.5 min-w-[3.5rem] border border-slate-700/30 z-10">
                          <span className={`text-lg font-black leading-none ${getOvrTextColor(team.ovr)}`}>{team.ovr}</span>
                          <span className="text-[8px] font-bold text-slate-500 uppercase">OVR</span>
                        </div>
                      </div>
                   ))}
                 </div>
               )}
             </div>
          </div>
        )}
        
        {/* VISTA: HISTORIAL */}
        {view === 'history' && (
          <div className="flex flex-col h-full animate-in slide-in-from-right">
             <div className="flex items-center gap-3 p-3 bg-slate-900/80 border-b border-slate-800 z-30 sticky top-0">
               <button onClick={() => setView('home')} className="p-2 hover:bg-slate-800 rounded-full text-slate-400"><ArrowLeft size={20} /></button>
               <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">Historial de Carrera</h2>
             </div>
             <div className="flex-1 overflow-y-auto p-4 pb-20">
               {player.history.length === 0 ? (
                 <div className="text-center text-slate-500 mt-20 flex flex-col items-center">
                   <List size={48} className="mb-4 opacity-20" />
                   <p>Aún no has completado ninguna temporada.</p>
                 </div>
               ) : (
                 <div className="space-y-4">
                   {player.history.map((seasonData, idx) => (
                     <div key={idx} className="bg-slate-800 rounded-xl p-4 border border-slate-700 relative overflow-hidden">
                       {seasonData.champion && (
                         <div className="absolute top-0 right-0 bg-yellow-500 text-black text-[10px] font-bold px-2 py-1 rounded-bl-lg flex items-center gap-1">
                           <Trophy size={10} /> CAMPEÓN
                         </div>
                       )}
                       <div className="flex items-center gap-4 mb-3">
                         <div className="text-2xl font-black text-slate-600">{seasonData.year}</div>
                         <div className="w-px h-8 bg-slate-700"></div>
                         <div className="flex items-center gap-2">
                           <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-[10px] text-white" style={{ backgroundColor: seasonData.teamColor }}>
                             {seasonData.team.substring(0, 2).toUpperCase()}
                           </div>
                           <div className="font-bold text-white">{seasonData.team}</div>
                         </div>
                       </div>
                       <div className="grid grid-cols-4 gap-2 bg-slate-900/50 p-3 rounded-lg border border-slate-700/50">
                         <div className="text-center">
                           <div className="text-[9px] uppercase text-slate-500 font-bold">Partidos</div>
                           <div className="text-white font-bold">{seasonData.matches}</div>
                         </div>
                         <div className="text-center">
                           <div className="text-[9px] uppercase text-slate-500 font-bold">Goles</div>
                           <div className="text-emerald-400 font-bold">{seasonData.goals}</div>
                         </div>
                         <div className="text-center">
                           <div className="text-[9px] uppercase text-slate-500 font-bold">Asist.</div>
                           <div className="text-blue-400 font-bold">{seasonData.assists}</div>
                         </div>
                         <div className="text-center">
                           <div className="text-[9px] uppercase text-slate-500 font-bold">Val. Med</div>
                           <div className="text-yellow-400 font-bold">{seasonData.avgRating}</div>
                         </div>
                       </div>
                     </div>
                   ))}
                 </div>
               )}
             </div>
          </div>
        )}

        {/* VISTA: BADGES */}
        {view === 'badges' && (
          <div className="flex flex-col h-full animate-in slide-in-from-right">
             <div className="flex items-center gap-3 p-3 bg-slate-900/80 border-b border-slate-800 z-30 sticky top-0">
               <button onClick={() => setView('home')} className="p-2 hover:bg-slate-800 rounded-full text-slate-400"><ArrowLeft size={20} /></button>
               <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">Badges</h2>
             </div>
             <div className="flex-1 overflow-y-auto p-4 pb-20">
               {!player.badges || player.badges.length === 0 ? (
                 <div className="text-center text-slate-500 mt-20 flex flex-col items-center">
                   <Medal size={64} className="mb-4 opacity-20" />
                   <p className="text-lg font-bold mb-2">Sin Badges</p>
                   <p className="text-sm text-slate-600">Tu jugador no tiene rasgos especiales.</p>
                 </div>
               ) : (
                 <div className="space-y-4">
                   {player.badges.map((badge, idx) => {
                     const badgeConfig = {
                       'De Cristal': {
                         icon: <AlertCircle size={32} />,
                         color: 'from-red-500 to-red-700',
                         borderColor: 'border-red-500/50',
                         iconBg: 'bg-red-900/50',
                         iconColor: 'text-red-400',
                         effect: '+75% Probabilidad de Lesión',
                         description: 'Este jugador es propenso a lesionarse con frecuencia. Debe ser cuidado.'
                       },
                       'Fuerte': {
                         icon: <ShieldCheck size={32} />,
                         color: 'from-emerald-500 to-emerald-700',
                         borderColor: 'border-emerald-500/50',
                         iconBg: 'bg-emerald-900/50',
                         iconColor: 'text-emerald-400',
                         effect: '-50% Probabilidad de Lesión',
                         description: 'Este jugador tiene un físico resistente y raramente se lesiona.'
                       }
                     }[badge] || {};

                     return (
                       <div
                         key={idx}
                         className={`bg-gradient-to-r ${badgeConfig.color} rounded-xl p-5 border-2 ${badgeConfig.borderColor} relative overflow-hidden shadow-lg`}
                       >
                         <div className="absolute top-0 right-0 w-32 h-32 opacity-10">
                           <Medal size={128} />
                         </div>
                         <div className="flex items-start gap-4 relative z-10">
                           <div className={`${badgeConfig.iconBg} p-4 rounded-xl ${badgeConfig.iconColor}`}>
                             {badgeConfig.icon}
                           </div>
                           <div className="flex-1">
                             <h3 className="text-2xl font-black text-white mb-1">{badge}</h3>
                             <div className="bg-black/30 inline-block px-3 py-1 rounded-full mb-3">
                               <span className="text-sm font-bold text-white">{badgeConfig.effect}</span>
                             </div>
                             <p className="text-sm text-white/90 leading-relaxed">{badgeConfig.description}</p>
                           </div>
                         </div>
                       </div>
                     );
                   })}
                 </div>
               )}
             </div>
          </div>
        )}
      </div>

      {/* MATCH RESULT MODAL */}
      {matchResult && (
        <div className="fixed inset-0 z-[60] bg-black/80 flex items-center justify-center p-6 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-slate-900 border border-slate-700 rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95">
            <div className="p-6 text-center border-b border-slate-800">
              <h2 className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-4">Resultado Final</h2>
              <div className="flex justify-between items-center">
                <div className="text-base font-bold text-white w-1/3 truncate">{matchResult.home.substring(0, 3).toUpperCase()}</div>
                <div className="text-4xl font-black text-white">{matchResult.homeScore} - {matchResult.awayScore}</div>
                <div className="text-base font-bold text-white w-1/3 truncate">{matchResult.away.substring(0, 3).toUpperCase()}</div>
              </div>
            </div>
            <div className="p-6">
              <div className="bg-slate-800 rounded-xl p-4 text-center">
                {matchResult.didPlay ? (
                  <>
                    <div className="grid grid-cols-4 gap-2 mb-4 bg-slate-900/50 p-2 rounded-lg border border-slate-700">
                       <div className="flex flex-col">
                         <span className="text-[9px] uppercase font-bold text-slate-500">Val</span>
                         <span className={`text-lg font-black ${matchResult.matchRating >= 8.0 ? 'text-green-400' : matchResult.matchRating >= 6.0 ? 'text-white' : 'text-red-400'}`}>{matchResult.matchRating.toFixed(1)}</span>
                       </div>
                       <div className="flex flex-col">
                         <span className="text-[9px] uppercase font-bold text-slate-500">Min</span>
                         <span className="text-lg font-bold text-white">{matchResult.minutesPlayed}'</span>
                       </div>
                       <div className="flex flex-col">
                         <span className="text-[9px] uppercase font-bold text-slate-500">Goles</span>
                         <span className="text-lg font-bold text-white">{matchResult.playerGoals}</span>
                       </div>
                       <div className="flex flex-col">
                         <span className="text-[9px] uppercase font-bold text-slate-500">Asist</span>
                         <span className="text-lg font-bold text-white">{matchResult.playerAssists}</span>
                       </div>
                    </div>
                    {matchResult.playerGoals > 0 ? (
                      <div className="text-yellow-400 text-sm font-bold mb-2">¡GOLAZO! ⚽</div>
                    ) : (
                      <div className="text-slate-500 text-xs mb-2">Buen esfuerzo.</div>
                    )}
                    <div className="inline-flex items-center gap-1 px-3 py-1 bg-purple-900/50 border border-purple-500/30 rounded-full text-purple-300 text-xs font-bold">
                      <Zap size={12} /> +{matchResult.xpGained} XP
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-red-400 text-sm font-bold mb-2">No jugaste este partido</div>
                    <div className="text-slate-500 text-xs mb-2">Entrenaste con los suplentes.</div>
                    <div className="inline-flex items-center gap-1 px-3 py-1 bg-slate-700/50 border border-slate-600 rounded-full text-slate-400 text-xs font-bold">
                      <Zap size={12} /> +{matchResult.xpGained} XP
                    </div>
                  </>
                )}

                {matchResult.injury && (
                  <div className="mt-4 bg-red-900/30 border border-red-500/50 rounded-lg p-3 animate-in fade-in duration-500">
                    <div className="flex items-center gap-2 justify-center mb-2">
                      <AlertCircle size={16} className="text-red-400" />
                      <span className="text-xs font-bold text-red-400 uppercase">Lesion</span>
                    </div>
                    <div className="text-white text-sm font-medium text-center mb-1">{matchResult.injury.type}</div>
                    <div className="text-slate-400 text-xs text-center">
                      Recuperacion: {matchResult.injury.weeks} {matchResult.injury.weeks === 1 ? 'semana' : 'semanas'}
                    </div>
                  </div>
                )}

                <div className="mt-4">
                  <button onClick={closeMatchResult} className="w-full bg-emerald-600 text-white font-bold py-3 rounded-lg text-sm hover:bg-emerald-500 transition-all shadow-lg shadow-emerald-900/40">Continuar</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER ACTION BUTTON */}
      {view !== 'creation' && view !== 'upgrades' && view !== 'season_summary' && view !== 'contract_offers' && view !== 'live_match' && !matchResult && (
        <div className="p-4 bg-slate-900 border-t border-slate-800 shrink-0 z-50">
          <button 
            onClick={handleMainAction}
            disabled={isSimulating}
            className={`w-full text-white font-bold py-4 px-6 rounded-xl flex items-center justify-center gap-3 transition-all uppercase tracking-widest shadow-xl
              ${isSimulating ? 'bg-slate-700 opacity-80 cursor-wait' : isSeasonFinished ? 'bg-indigo-600' : isMatchDay ? 'bg-emerald-600 shadow-emerald-900/30' : 'bg-red-700 shadow-red-900/30'}
            `}
          >
            <span className="text-sm">
              {isSimulating ? 'Simulando...' : isSeasonFinished ? (currentTournament ? (hasTournamentMatchesPending ? 'Ver Torneo' : 'Fin de Temporada') : 'Fin de Temporada') : isMatchDay ?
              'Jugar Partido' : 'Avanzar'}
            </span>
            <div className="bg-black/20 rounded-full p-1">
              {isSimulating ? <Loader2 size={18} className="animate-spin" /> : isSeasonFinished ? <Trophy size={18} /> : isMatchDay ? 
              <Play size={18} fill="currentColor" /> : <ChevronRight size={18} />}
            </div>
          </button>
        </div>
      )}

      {/* MODAL DE NEGOCIACIÓN */}
      {negotiatingOffer && (
        <div className="fixed inset-0 z-[70] bg-black/90 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-slate-900 border border-slate-600 rounded-2xl overflow-hidden shadow-2xl">
            
            <div className="p-6 text-center border-b border-slate-700 bg-slate-800 relative">
               <button onClick={() => closeNegotiation('cancel')} className="absolute top-4 right-4 text-slate-500 hover:text-white"><X size={20}/></button>
               <div className="w-16 h-16 rounded-full mx-auto mb-3 flex items-center justify-center font-bold text-xl text-white border-4 border-slate-700 shadow-xl" style={{ backgroundColor: negotiatingOffer.color }}>
                 {negotiatingOffer.team.substring(0, 2).toUpperCase()}
               </div>
               <h2 className="text-xl font-black text-white">{negotiatingOffer.team}</h2>
               <p className="text-xs text-slate-400 mt-1 italic">"{negotiatingOffer.desc}"</p>
            </div>

            <div className="p-6">
              {negotiationStatus === 'withdrawn' ? (
                <div className="text-center py-4">
                  <div className="text-red-500 font-black text-xl mb-2">¡OFERTA RETIRADA! 😡</div>
                  <p className="text-slate-400 text-sm mb-6">"Tu avaricia ha roto las negociaciones. Adiós."</p>
                  <button onClick={() => closeNegotiation('withdrawn')} className="w-full py-3 bg-slate-700 text-white rounded-xl font-bold">Entendido</button>
                </div>
              ) : (
                <>
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-700 mb-6 flex justify-between items-center">
                    <span className="text-slate-400 text-xs font-bold uppercase">Salario Actual</span>
                    <span className={`text-xl font-black ${negotiationStatus === 'success' ? 'text-green-400' : negotiationStatus === 'fail' ? 'text-red-400' : 'text-white'}`}>
                      {formatMoney(negotiatingOffer.wage)}
                    </span>
                  </div>

                  {negotiationStatus === 'idle' && (
                    <div className="grid grid-cols-1 gap-3">
                      <button 
                        onClick={() => closeNegotiation('accept')}
                        className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/20">
                        <Handshake size={18}/> Firmar Ahora
                      </button>
                      
                      <div className="grid grid-cols-2 gap-3 mt-2">
                        <button
                          onClick={() => handleNegotiation('low')}
                          className="p-3 bg-blue-900/50 border border-blue-500/30 hover:bg-blue-900/80 text-blue-200 rounded-xl flex flex-col items-center gap-1 transition-all">
                          <span className="font-bold text-sm">Pedir +8%</span>
                          <span className="text-[9px] uppercase font-bold bg-black/30 px-2 rounded text-emerald-400">70% Éxito</span>
                        </button>

                        <button
                          onClick={() => handleNegotiation('high')}
                          className="p-3 bg-red-900/50 border border-red-500/30 hover:bg-red-900/80 text-red-200 rounded-xl flex flex-col items-center gap-1 transition-all">
                          <span className="font-bold text-sm">Exigir +30%</span>
                          <span className="text-[9px] uppercase font-bold bg-black/30 px-2 rounded text-red-400">40% Éxito</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {(negotiationStatus === 'success' || negotiationStatus === 'fail') && (
                    <div className="animate-in zoom-in-95">
                      <div className={`text-center text-sm font-bold mb-4 ${negotiationStatus === 'success' ? 'text-green-400' : 'text-red-400'}`}>
                        {negotiationStatus === 'success' ? '¡PROPUESTA ACEPTADA!' : '¡PROPUESTA RECHAZADA!'}
                      </div>
                      <button 
                        onClick={() => closeNegotiation('accept')}
                        className="w-full py-4 bg-white text-black rounded-xl font-bold hover:scale-[1.02] transition-transform">
                        Firmar Nuevo Acuerdo
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
      {showProperties && <PropertiesMenu onClose={() => setShowProperties(false)} />}
    </div>
  );
}