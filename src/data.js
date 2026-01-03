// --- BASE DE DATOS DE LIGAS Y EQUIPOS ---

export const INITIAL_LEAGUES = [
  {
    id: 'eng_1',
    name: 'Premier League',
    country: 'Inglaterra',
    teams: [
      { name: 'Manchester City', ovr: 91, color: '#6CABDD', status: 'Ultra Rico', coachStyle: 'Ofensivo' },
      { name: 'Arsenal', ovr: 88, color: '#EF0107', status: 'Rico', coachStyle: 'Balanceado' },
      { name: 'Liverpool', ovr: 87, color: '#C8102E', status: 'Rico', coachStyle: 'Ofensivo' },
      { name: 'Chelsea', ovr: 84, color: '#034694', status: 'Ultra Rico', coachStyle: 'Balanceado' },
      { name: 'Manchester United', ovr: 83, color: '#DA291C', status: 'Ultra Rico', coachStyle: 'Ofensivo' },
      { name: 'Tottenham', ovr: 83, color: '#132257', status: 'Rico', coachStyle: 'Ofensivo' },
      { name: 'Newcastle United', ovr: 82, color: '#241F20', status: 'Ultra Rico', coachStyle: 'Balanceado' },
      { name: 'Aston Villa', ovr: 81, color: '#95BWE5', status: 'Rico', coachStyle: 'Ofensivo' },
      { name: 'West Ham', ovr: 79, color: '#7A263A', status: 'Estándar', coachStyle: 'Balanceado' },
      { name: 'Brighton', ovr: 79, color: '#0057B8', status: 'Estándar', coachStyle: 'Ofensivo' },
      { name: 'Crystal Palace', ovr: 77, color: '#1B458F', status: 'Estándar', coachStyle: 'Defensivo' },
      { name: 'Fulham', ovr: 77, color: '#000000', status: 'Estándar', coachStyle: 'Balanceado' },
      { name: 'Wolves', ovr: 76, color: '#FDB913', status: 'Estándar', coachStyle: 'Defensivo' },
      { name: 'Everton', ovr: 76, color: '#003399', status: 'Estándar', coachStyle: 'Defensivo' },
      { name: 'Bournemouth', ovr: 76, color: '#DA291C', status: 'Estándar', coachStyle: 'Balanceado' },
      { name: 'Brentford', ovr: 75, color: '#E30613', status: 'Estándar', coachStyle: 'Ofensivo' },
      { name: 'Nottingham Forest', ovr: 75, color: '#DD0000', status: 'Estándar', coachStyle: 'Defensivo' },
      { name: 'Leicester City', ovr: 74, color: '#0053A0', status: 'Humilde', coachStyle: 'Balanceado' },
      { name: 'Southampton', ovr: 73, color: '#D71920', status: 'Humilde', coachStyle: 'Defensivo' },
      { name: 'Ipswich Town', ovr: 72, color: '#3A64A3', status: 'Humilde', coachStyle: 'Defensivo' },
    ]
  },
  {
    id: 'esp_1',
    name: 'La Liga',
    country: 'España',
    teams: [
      { name: 'Real Madrid', ovr: 90, color: '#FEBE10', status: 'Ultra Rico', coachStyle: 'Ofensivo' },
      { name: 'FC Barcelona', ovr: 88, color: '#004D98', status: 'Rico', coachStyle: 'Ofensivo' },
      { name: 'Atlético de Madrid', ovr: 86, color: '#CB3524', status: 'Rico', coachStyle: 'Defensivo' },
      { name: 'Athletic Club', ovr: 82, color: '#EE2523', status: 'Estándar', coachStyle: 'Balanceado' },
      { name: 'Real Sociedad', ovr: 82, color: '#0067B1', status: 'Estándar', coachStyle: 'Ofensivo' },
      { name: 'Girona', ovr: 81, color: '#CE1126', status: 'Estándar', coachStyle: 'Ofensivo' },
      { name: 'Real Betis', ovr: 80, color: '#0BB363', status: 'Estándar', coachStyle: 'Ofensivo' },
      { name: 'Villarreal', ovr: 80, color: '#FBE10F', status: 'Estándar', coachStyle: 'Balanceado' },
      { name: 'Sevilla', ovr: 79, color: '#D4001F', status: 'Estándar', coachStyle: 'Balanceado' },
      { name: 'Valencia', ovr: 78, color: '#FFDF1C', status: 'Humilde', coachStyle: 'Balanceado' },
      { name: 'Osasuna', ovr: 77, color: '#0A346F', status: 'Humilde', coachStyle: 'Defensivo' },
      { name: 'Celta de Vigo', ovr: 77, color: '#8AC3EE', status: 'Humilde', coachStyle: 'Balanceado' },
      { name: 'Mallorca', ovr: 76, color: '#E20613', status: 'Humilde', coachStyle: 'Defensivo' },
      { name: 'Rayo Vallecano', ovr: 76, color: '#CE1126', status: 'Humilde', coachStyle: 'Ofensivo' },
      { name: 'Getafe', ovr: 76, color: '#005999', status: 'Humilde', coachStyle: 'Defensivo' },
      { name: 'Alavés', ovr: 75, color: '#0057A4', status: 'Humilde', coachStyle: 'Defensivo' },
      { name: 'Las Palmas', ovr: 74, color: '#F5D30F', status: 'Humilde', coachStyle: 'Balanceado' },
      { name: 'Real Valladolid', ovr: 73, color: '#5E278E', status: 'Humilde', coachStyle: 'Defensivo' },
      { name: 'Espanyol', ovr: 73, color: '#338ECB', status: 'Humilde', coachStyle: 'Defensivo' },
      { name: 'Leganés', ovr: 72, color: '#00559F', status: 'Humilde', coachStyle: 'Defensivo' },
    ]
  },
  {
    id: 'ita_1',
    name: 'Serie A',
    country: 'Italia',
    teams: [
      { name: 'Inter Milan', ovr: 87, color: '#010E80', status: 'Rico', coachStyle: 'Balanceado' },
      { name: 'AC Milan', ovr: 85, color: '#FB090B', status: 'Rico', coachStyle: 'Balanceado' },
      { name: 'Juventus', ovr: 85, color: '#000000', status: 'Rico', coachStyle: 'Defensivo' },
      { name: 'Napoli', ovr: 84, color: '#008DCD', status: 'Rico', coachStyle: 'Ofensivo' },
      { name: 'Atalanta', ovr: 83, color: '#1F6BB5', status: 'Estándar', coachStyle: 'Ofensivo' },
      { name: 'AS Roma', ovr: 82, color: '#8E1F2F', status: 'Rico', coachStyle: 'Balanceado' },
      { name: 'Lazio', ovr: 81, color: '#87D8F7', status: 'Estándar', coachStyle: 'Ofensivo' },
      { name: 'Fiorentina', ovr: 80, color: '#4F2E7F', status: 'Estándar', coachStyle: 'Balanceado' },
      { name: 'Bologna', ovr: 79, color: '#1A2F48', status: 'Estándar', coachStyle: 'Balanceado' },
      { name: 'Torino', ovr: 78, color: '#8A1E03', status: 'Estándar', coachStyle: 'Defensivo' },
      { name: 'Genoa', ovr: 76, color: '#BA0C2F', status: 'Estándar', coachStyle: 'Defensivo' },
      { name: 'Monza', ovr: 76, color: '#E30613', status: 'Estándar', coachStyle: 'Balanceado' },
      { name: 'Udinese', ovr: 75, color: '#000000', status: 'Estándar', coachStyle: 'Defensivo' },
      { name: 'Lecce', ovr: 74, color: '#DC1E26', status: 'Humilde', coachStyle: 'Defensivo' },
      { name: 'Empoli', ovr: 74, color: '#00579C', status: 'Humilde', coachStyle: 'Defensivo' },
      { name: 'Verona', ovr: 74, color: '#005395', status: 'Humilde', coachStyle: 'Defensivo' },
      { name: 'Cagliari', ovr: 74, color: '#002350', status: 'Humilde', coachStyle: 'Defensivo' },
      { name: 'Parma', ovr: 73, color: '#FFD100', status: 'Estándar', coachStyle: 'Balanceado' },
      { name: 'Como', ovr: 73, color: '#0072CE', status: 'Estándar', coachStyle: 'Balanceado' },
      { name: 'Venezia', ovr: 72, color: '#E45E25', status: 'Humilde', coachStyle: 'Defensivo' },
    ]
  },
  {
    id: 'ger_1',
    name: 'Bundesliga',
    country: 'Alemania',
    teams: [
      { name: 'Bayern Munich', ovr: 89, color: '#DC052D', status: 'Ultra Rico', coachStyle: 'Ofensivo' },
      { name: 'Bayer Leverkusen', ovr: 87, color: '#E32219', status: 'Rico', coachStyle: 'Ofensivo' },
      { name: 'Borussia Dortmund', ovr: 85, color: '#FDE100', status: 'Rico', coachStyle: 'Ofensivo' },
      { name: 'RB Leipzig', ovr: 84, color: '#DD0741', status: 'Rico', coachStyle: 'Ofensivo' },
      { name: 'Stuttgart', ovr: 82, color: '#E32219', status: 'Estándar', coachStyle: 'Balanceado' },
      { name: 'Eintracht Frankfurt', ovr: 80, color: '#E1000F', status: 'Estándar', coachStyle: 'Ofensivo' },
      { name: 'Hoffenheim', ovr: 78, color: '#005CA9', status: 'Estándar', coachStyle: 'Balanceado' },
      { name: 'Freiburg', ovr: 78, color: '#000000', status: 'Estándar', coachStyle: 'Balanceado' },
      { name: 'Wolfsburg', ovr: 78, color: '#65B32E', status: 'Rico', coachStyle: 'Balanceado' },
      { name: 'Mönchengladbach', ovr: 77, color: '#000000', status: 'Estándar', coachStyle: 'Ofensivo' },
      { name: 'Werder Bremen', ovr: 76, color: '#1D9053', status: 'Estándar', coachStyle: 'Balanceado' },
      { name: 'Augsburg', ovr: 75, color: '#BA3733', status: 'Estándar', coachStyle: 'Defensivo' },
      { name: 'Union Berlin', ovr: 75, color: '#D4011D', status: 'Humilde', coachStyle: 'Defensivo' },
      { name: 'Mainz 05', ovr: 75, color: '#C3141E', status: 'Humilde', coachStyle: 'Balanceado' },
      { name: 'Heidenheim', ovr: 74, color: '#E2001A', status: 'Humilde', coachStyle: 'Defensivo' },
      { name: 'Bochum', ovr: 73, color: '#005CA9', status: 'Humilde', coachStyle: 'Defensivo' },
      { name: 'St. Pauli', ovr: 72, color: '#523129', status: 'Humilde', coachStyle: 'Defensivo' },
      { name: 'Holstein Kiel', ovr: 71, color: '#005CA9', status: 'Humilde', coachStyle: 'Defensivo' },
    ]
  },
  {
    id: 'fra_1',
    name: 'Ligue 1',
    country: 'Francia',
    teams: [
      { name: 'PSG', ovr: 88, color: '#004170', status: 'Ultra Rico', coachStyle: 'Ofensivo' },
      { name: 'Monaco', ovr: 82, color: '#E51B22', status: 'Rico', coachStyle: 'Ofensivo' },
      { name: 'Marseille', ovr: 81, color: '#2FAEE0', status: 'Rico', coachStyle: 'Ofensivo' },
      { name: 'Lille', ovr: 81, color: '#E01E13', status: 'Estándar', coachStyle: 'Balanceado' },
      { name: 'Lyon', ovr: 80, color: '#1B3176', status: 'Rico', coachStyle: 'Ofensivo' },
      { name: 'Lens', ovr: 79, color: '#EC1C24', status: 'Estándar', coachStyle: 'Balanceado' },
      { name: 'Rennes', ovr: 79, color: '#E51B22', status: 'Rico', coachStyle: 'Balanceado' },
      { name: 'Nice', ovr: 79, color: '#D61016', status: 'Rico', coachStyle: 'Balanceado' },
      { name: 'Brest', ovr: 77, color: '#E40520', status: 'Humilde', coachStyle: 'Balanceado' },
      { name: 'Reims', ovr: 76, color: '#D71920', status: 'Estándar', coachStyle: 'Defensivo' },
      { name: 'Montpellier', ovr: 76, color: '#E45B0A', status: 'Estándar', coachStyle: 'Balanceado' },
      { name: 'Toulouse', ovr: 75, color: '#683693', status: 'Estándar', coachStyle: 'Defensivo' },
      { name: 'Strasbourg', ovr: 75, color: '#0094D2', status: 'Estándar', coachStyle: 'Balanceado' },
      { name: 'Nantes', ovr: 75, color: '#FFEC00', status: 'Estándar', coachStyle: 'Balanceado' },
      { name: 'Saint-Étienne', ovr: 74, color: '#009055', status: 'Estándar', coachStyle: 'Defensivo' },
      { name: 'Le Havre', ovr: 73, color: '#8AC6EB', status: 'Humilde', coachStyle: 'Defensivo' },
      { name: 'Auxerre', ovr: 73, color: '#0055A4', status: 'Humilde', coachStyle: 'Defensivo' },
      { name: 'Angers', ovr: 72, color: '#000000', status: 'Humilde', coachStyle: 'Defensivo' },
    ]
  }
];

export const INITIAL_NATIONAL_TEAMS = [
  { name: 'Argentina', ovr: 91, color: '#75AADB' },
  { name: 'Francia', ovr: 90, color: '#002395' },
  { name: 'España', ovr: 91, color: '#AA151B' },
  { name: 'Inglaterra', ovr: 88, color: '#CF081F' },
  { name: 'Brasil', ovr: 87, color: '#FFDC02' },
  { name: 'Alemania', ovr: 86, color: '#000000' },
  { name: 'Portugal', ovr: 86, color: '#E42518' },
  { name: 'Países Bajos', ovr: 84, color: '#F36C21' },
  { name: 'Italia', ovr: 84, color: '#0064AA' },
  { name: 'Colombia', ovr: 83, color: '#FCD116' },
  { name: 'Bélgica', ovr: 83, color: '#E30613' },
  { name: 'Uruguay', ovr: 82, color: '#5BA4D6' },
  { name: 'Croacia', ovr: 81, color: '#E2011A' },
  { name: 'Marruecos', ovr: 81, color: '#C1272D' },
  { name: 'Japón', ovr: 80, color: '#000555' },
  { name: 'Estados Unidos', ovr: 79, color: '#3C3B6E' },
  { name: 'Senegal', ovr: 79, color: '#00853F' },
  { name: 'Corea del Sur', ovr: 79, color: '#EC0F52' }, // NUEVO
  { name: 'Suiza', ovr: 78, color: '#D52B1E' },
  { name: 'México', ovr: 78, color: '#006847' },
  { name: 'Dinamarca', ovr: 78, color: '#C60C30' },
  { name: 'Austria', ovr: 78, color: '#ED2939' }, // NUEVO
  { name: 'Turquía', ovr: 78, color: '#E30A17' }, // NUEVO
  { name: 'Ecuador', ovr: 78, color: '#FFD100' }, // NUEVO
  { name: 'Polonia', ovr: 78, color: '#DC143C' }, // NUEVO
  { name: 'Egipto', ovr: 77, color: '#CE1126' }, // NUEVO
  { name: 'Nigeria', ovr: 77, color: '#008751' }, // NUEVO
  { name: 'Ucrania', ovr: 77, color: '#FFD700' }, // NUEVO
  { name: 'Serbia', ovr: 77, color: '#C6363C' }, // NUEVO
  { name: 'Argelia', ovr: 77, color: '#006233' }, // NUEVO
  { name: 'Chile', ovr: 76, color: '#DA291C' }, // NUEVO
  { name: 'Suecia', ovr: 76, color: '#FECC00' }, // NUEVO
  { name: 'Rep. Checa', ovr: 76, color: '#D7141A' }, // NUEVO
  { name: 'Costa de Marfil', ovr: 76, color: '#F77F00' }, // NUEVO
  { name: 'Escocia', ovr: 76, color: '#00285E' }, // NUEVO
  { name: 'Canadá', ovr: 76, color: '#C5281C' }, // NUEVO
  { name: 'Camerún', ovr: 75, color: '#007A5E' }, // NUEVO
  { name: 'Ghana', ovr: 75, color: '#D40023' }, // NUEVO
  { name: 'Perú', ovr: 75, color: '#D91023' }, // NUEVO
  { name: 'Irán', ovr: 75, color: '#DA0000' }, // NUEVO
  { name: 'Australia', ovr: 74, color: '#FFCD00' }, // NUEVO
  { name: 'Arabia Saudita', ovr: 74, color: '#006C35' }, // NUEVO
  { name: 'Paraguay', ovr: 74, color: '#D52B1E' }, // NUEVO
  { name: 'Rumanía', ovr: 73, color: '#FCD116' }, // NUEVO
  { name: 'Venezuela', ovr: 73, color: '#800000' }, // NUEVO
];

export const POSITIONS = ['Defensa', 'Centrocampista', 'Delantero'];

export const INITIAL_PLAYER = {
  name: 'Desconocido',
  age: 17,
  nationality: 'España',
  position: 'Centrocampista',
  team: 'Agente Libre',
  teamColor: '#475569',
  leagueId: '',
  height: 178,
  weight: 74,
  ovr: 68,
  potential: 90,
  role: 'Promesa',
  xp: 0,
  skillPoints: 0,
  badges: [],
  // --- NUEVO: ESTADÍSTICAS E HISTORIAL ---
  seasonStats: {
    goals: 0,
    assists: 0,
    matches: 0,
    ratingSum: 0
  },
  history: [],
  // ---------------------------------------
  injury: {
    isInjured: false,
    type: '',
    weeksRemaining: 0
  },
  contract: {
    years: 0,
    wage: 0,
    value: 0
  },
  stats: {
    ritmo: 60,
    tiro: 60,
    pase: 60,
    regate: 60,
    defensa: 60,
    fisico: 60
  }
};