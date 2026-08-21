export type Pillar = "ai" | "three" | "audio";
export type NodeShape = "octa" | "icosa" | "tetra" | "box" | "torus" | "dodeca";
export type Text = { en: string; ru: string };

export type Project = {
  id: string;
  name: string;
  title: string;
  description: Text;
  hook: Text;
  role: Text;
  year: number;
  shape: NodeShape;
  pillar: Pillar;
  language: string | null;
  tags: string[];
  github: string;
  live?: string;
  image: string;
};

export const PROFILE = {
  handle: "ALEVOLDON",
  name: "Vladimir Rybalsky",
  company: "GTWY",
  role: "Creative Technologist & Software Engineer",
  github: "https://github.com/ALEVOLDON",
  site: "https://alevoldon.com/",
  avatar: "/avatar.jpg",
  hireable: true,
  followers: 29,
  following: 226,
  publicRepos: 103,
  since: 2017,
} as const;

export const PILLARS: { id: Pillar; kicker: string }[] = [
  { id: "ai", kicker: "01" },
  { id: "three", kicker: "02" },
  { id: "audio", kicker: "03" },
];

function og(repo: string) {
  return `https://opengraph.githubassets.com/1/ALEVOLDON/${repo}`;
}

export const PROJECTS: Project[] = [
  {
    id: "jmf-radio",
    name: "jmf-radio",
    title: "JMF Radio",
    hook: {
      en: "A nightclub that never closes — 3D room, live DJ, audio-reactive light.",
      ru: "Ночной клуб, который не закрывается: 3D-зал, живой диджей, свет от звука.",
    },
    description: {
      en: "Interactive WebGL nightclub and 24/7 DJ station. The room is a playable space: shaders listen to the mix and the crowd is the camera.",
      ru: "Интерактивный WebGL-клуб и круглосуточная DJ-станция. Комната — игровое пространство: шейдеры слушают микс, камера — это зритель.",
    },
    role: {
      en: "Direction, 3D environment, audio-reactive shading",
      ru: "Режиссура, 3D-среда, аудиореактивные шейдеры",
    },
    year: 2024,
    shape: "torus",
    pillar: "three",
    language: "JavaScript",
    tags: ["Three.js", "WebGL", "Web Audio", "Blender"],
    github: "https://github.com/ALEVOLDON/jmf-radio",
    image: og("jmf-radio"),
  },
  {
    id: "web-hero-modular",
    name: "web-hero-modular",
    title: "Web Hero Modular",
    hook: {
      en: "A Eurorack hero you can patch in the browser.",
      ru: "Eurorack-герой, которого можно патчить в браузере.",
    },
    description: {
      en: "Realtime 3D modular instrument: draggable cables, parametric knobs, and a patchable audio graph inside a character-scale rack.",
      ru: "Реалтайм 3D-модульный инструмент: кабели, ручки и патч-граф внутри стойки в масштабе персонажа.",
    },
    role: {
      en: "3D systems, interaction, Web Audio",
      ru: "3D-системы, взаимодействие, Web Audio",
    },
    year: 2025,
    shape: "box",
    pillar: "audio",
    language: "Python",
    tags: ["Three.js", "GSAP", "Web Audio", "Draco"],
    github: "https://github.com/ALEVOLDON/web-hero-modular",
    live: "https://alevoldon.github.io/web-hero-modular/",
    image: og("web-hero-modular"),
  },
  {
    id: "zero-gravity",
    name: "ZERO-GRAVITY",
    title: "Zero Gravity",
    hook: {
      en: "A developer guide that feels like drifting through a station.",
      ru: "Гайд для разработчика, больше похожий на дрейф по станции.",
    },
    description: {
      en: "Immersive 3D resource portal and gamified learning space with an ambient audio bed — orientation without a static landing page.",
      ru: "Иммерсивный 3D-портал ресурсов и игровой гайд с эмбиентом — ориентация без статичного лендинга.",
    },
    role: {
      en: "World design, WebGL, sound bed",
      ru: "Дизайн мира, WebGL, звуковая подушка",
    },
    year: 2024,
    shape: "icosa",
    pillar: "three",
    language: "TypeScript",
    tags: ["Three.js", "TypeScript", "WebGL"],
    github: "https://github.com/ALEVOLDON/ZERO-GRAVITY",
    live: "https://zer0gravity.netlify.app/",
    image: og("ZERO-GRAVITY"),
  },
  {
    id: "point-cloud-surface",
    name: "point-cloud-surface",
    title: "Point Cloud Surface",
    hook: {
      en: "Surfaces that exist only as light, density, and code.",
      ru: "Поверхности, которые существуют только как свет, плотность и код.",
    },
    description: {
      en: "Procedural glowing point-cloud volumes authored with Blender Geometry Nodes and Python, then brought to the web as living dust.",
      ru: "Процедурные светящиеся облака точек: Geometry Nodes и Python, затем живая пыль в браузере.",
    },
    role: {
      en: "Procedural 3D, tooling, look-dev",
      ru: "Процедурный 3D, тулинг, look-dev",
    },
    year: 2024,
    shape: "dodeca",
    pillar: "three",
    language: "Python",
    tags: ["Blender", "Python", "Procedural 3D"],
    github: "https://github.com/ALEVOLDON/point-cloud-surface",
    live: "https://alevoldon.github.io/point-cloud-surface/",
    image: og("point-cloud-surface"),
  },
  {
    id: "roadmap",
    name: "full_roadmap_ai_enthusiast_2026",
    title: "AI Roadmap 2026",
    hook: {
      en: "A privacy-first map of agents, MCP, and the work that actually ships.",
      ru: "Карта агентов, MCP и практик, которые реально доезжают до продакшена.",
    },
    description: {
      en: "Interactive developer portal covering autonomous agents, MCP servers, and modern AI workflows — local-first, no account wall.",
      ru: "Интерактивный портал: автономные агенты, MCP-серверы и современные AI-процессы. Сначала локально, без обязательного аккаунта.",
    },
    role: {
      en: "Product, AI systems, writing",
      ru: "Продукт, AI-системы, текст",
    },
    year: 2026,
    shape: "octa",
    pillar: "ai",
    language: "JavaScript",
    tags: ["Next.js", "Agents", "MCP", "PydanticAI"],
    github: "https://github.com/ALEVOLDON/full_roadmap_ai_enthusiast_2026",
    live: "https://alevoldon.github.io/full_roadmap_ai_enthusiast_2026/",
    image: og("full_roadmap_ai_enthusiast_2026"),
  },
  {
    id: "modular-genesis",
    name: "Modular-Genesis",
    title: "Modular Genesis",
    hook: {
      en: "A public bench for VCV, Ableton, and generative sound.",
      ru: "Открытый стол для VCV, Ableton и генеративного звука.",
    },
    description: {
      en: "Knowledge hub and generative audio lab for modular synthesis — patches, methods, and a place to think in signals.",
      ru: "База знаний и генеративная аудиолаборатория для модульного синтеза: патчи, методы, мышление сигналами.",
    },
    role: {
      en: "Editorial, sound design, web",
      ru: "Редакция, саунд-дизайн, веб",
    },
    year: 2024,
    shape: "tetra",
    pillar: "audio",
    language: "Astro",
    tags: ["Astro", "VCV Rack", "Ableton", "Sound"],
    github: "https://github.com/ALEVOLDON/Modular-Genesis",
    live: "https://modular-genesis.netlify.app/",
    image: og("Modular-Genesis"),
  },
  {
    id: "dump-bot",
    name: "Dump-Assistant-Bot",
    title: "Dump Assistant",
    hook: {
      en: "A Telegram reader that turns links into conversation.",
      ru: "Telegram-читатель, который превращает ссылки в разговор.",
    },
    description: {
      en: "Community assistant that reads posts, analyzes links, and replies via local Ollama with an OpenAI fallback.",
      ru: "Ассистент сообщества: читает посты, разбирает ссылки и отвечает через локальный Ollama с запасным OpenAI.",
    },
    role: {
      en: "Agent design, Node.js, local LLM",
      ru: "Дизайн агента, Node.js, локальная LLM",
    },
    year: 2024,
    shape: "octa",
    pillar: "ai",
    language: "JavaScript",
    tags: ["Node.js", "Ollama", "Telegram", "LLM"],
    github: "https://github.com/ALEVOLDON/Dump-Assistant-Bot",
    live: "https://alevoldon.github.io/Dump-Assistant-Bot/",
    image: og("Dump-Assistant-Bot"),
  },
  {
    id: "signal-lattice",
    name: "Signal-Lattice",
    title: "Signal Lattice",
    hook: {
      en: "An instrument made of states, not keys.",
      ru: "Инструмент из состояний, а не из клавиш.",
    },
    description: {
      en: "Browser instrument and signal-state control surface — play by changing the lattice, not by chasing notes.",
      ru: "Браузерный инструмент и панель состояний сигнала: игра через решётку, а не через ноты.",
    },
    role: {
      en: "DSP, interaction, instrument design",
      ru: "DSP, взаимодействие, дизайн инструмента",
    },
    year: 2024,
    shape: "octa",
    pillar: "audio",
    language: "JavaScript",
    tags: ["Web Audio", "Instrument", "DSP"],
    github: "https://github.com/ALEVOLDON/Signal-Lattice",
    live: "https://signal-lattice.netlify.app/",
    image: og("Signal-Lattice"),
  },
  {
    id: "bot-manager",
    name: "bot-manager-dashboard",
    title: "Bot Manager",
    hook: {
      en: "One panel to wake bots, scripts, and tunnels.",
      ru: "Одна панель, чтобы будить ботов, скрипты и туннели.",
    },
    description: {
      en: "Windows process launcher and live control surface for Telegram/Discord bots, scripts, and ngrok tunnels.",
      ru: "Лаунчер процессов Windows и живая панель для Telegram/Discord-ботов, скриптов и ngrok.",
    },
    role: {
      en: "Systems, WebSockets, ops UI",
      ru: "Системы, WebSockets, ops-интерфейс",
    },
    year: 2023,
    shape: "box",
    pillar: "ai",
    language: "JavaScript",
    tags: ["Node.js", "WebSockets", "Dashboard"],
    github: "https://github.com/ALEVOLDON/bot-manager-dashboard",
    image: og("bot-manager-dashboard"),
  },
  {
    id: "acid-synth",
    name: "acid-synth",
    title: "Acid Synth",
    hook: {
      en: "A bassline machine with the envelope left open.",
      ru: "Басовая машина с открытым конвертом.",
    },
    description: {
      en: "Interactive acid bassline synthesizer: realtime DSP, ADSR, and an oscilloscope you can actually read.",
      ru: "Интерактивный acid-синтезатор: realtime DSP, ADSR и осциллограф, который можно читать.",
    },
    role: {
      en: "DSP, UI, synthesis",
      ru: "DSP, интерфейс, синтез",
    },
    year: 2023,
    shape: "tetra",
    pillar: "audio",
    language: "Python",
    tags: ["Python", "DSP", "Synthesizer"],
    github: "https://github.com/ALEVOLDON/acid-synth",
    image: og("acid-synth"),
  },
  {
    id: "solar-roof",
    name: "solar-roof",
    title: "Solar Roof",
    hook: {
      en: "A roof as a lighting study, not a brochure.",
      ru: "Крыша как исследование света, а не брошюра.",
    },
    description: {
      en: "3D solar-roof visualization authored in Blender Python and rendered with Cycles GPU — form, falloff, and panel logic.",
      ru: "3D-визуализация солнечной крыши на Blender Python и Cycles GPU: форма, затухание, логика панелей.",
    },
    role: {
      en: "Visualization, Blender, Python",
      ru: "Визуализация, Blender, Python",
    },
    year: 2023,
    shape: "icosa",
    pillar: "three",
    language: "Python",
    tags: ["Blender", "Python", "Visualization"],
    github: "https://github.com/ALEVOLDON/solar-roof",
    live: "https://alevoldon.github.io/solar-roof/",
    image: og("solar-roof"),
  },
  {
    id: "eurorack-guide",
    name: "SPA-Eurorack-Market-Guide",
    title: "Eurorack Market",
    hook: {
      en: "A safety console for the second-hand rack hunt.",
      ru: "Консоль безопасности для охоты за б/у стойкой.",
    },
    description: {
      en: "Interactive second-hand Eurorack market guide for European musicians — what to trust, what to skip, how not to get burned.",
      ru: "Интерактивный гид по б/у Eurorack для европейских музыкантов: чему верить, что пропускать, как не обжечься.",
    },
    role: {
      en: "Research, product, front-end",
      ru: "Исследование, продукт, фронтенд",
    },
    year: 2023,
    shape: "torus",
    pillar: "audio",
    language: "HTML",
    tags: ["Eurorack", "Vite", "Guide"],
    github: "https://github.com/ALEVOLDON/SPA-Eurorack-Market-Guide",
    live: "https://alevoldon.github.io/SPA-Eurorack-Market-Guide/",
    image: og("SPA-Eurorack-Market-Guide"),
  },
];

const GOLDEN = Math.PI * (3 - Math.sqrt(5));

export function nodePosition(index: number, count = PROJECTS.length, radius = 3.35): [number, number, number] {
  const n = Math.max(count, 2);
  const y = 1 - (index / (n - 1)) * 2;
  const r = Math.sqrt(Math.max(0, 1 - y * y));
  const theta = GOLDEN * index + 0.35;
  return [Math.cos(theta) * r * radius, y * radius * 0.92, Math.sin(theta) * r * radius];
}

export function projectById(id: string | null): Project | undefined {
  if (!id) return undefined;
  return PROJECTS.find((p) => p.id === id);
}

export function nodeIndex(id: string | null) {
  if (!id) return -1;
  return PROJECTS.findIndex((p) => p.id === id);
}
