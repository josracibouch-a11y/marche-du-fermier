import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Leaf, Sparkles, Droplets, Sun, Camera, Volume2, VolumeX, Play, Pause, 
  ChevronRight, ChevronLeft, Search, Clock, Eye, Settings, CloudSun, 
  Wind, CloudRain, CloudFog, X, RotateCcw, Calendar, ExternalLink,
  Coins, BadgePercent, CheckCircle2, Bookmark, Star, QrCode, Compass, Flame, Tag, Pin, Trash2
} from "lucide-react";
import { Product, AdminSettings } from "../types";
import { Code39Barcode, QRCodeSVG } from "../utils/code39";

interface TVProps {
  products: Product[];
  settings: AdminSettings;
}

interface AmbientSetting {
  id: string;
  name: string;
  english: string;
  temp: string;
  gradient: string;
  videoUrl: string;
  photoUrl: string;
  effect: "sunbeam" | "rain" | "leaves" | "twilight";
  icon: any;
}

// 1. Ambient Weather / Environment Presets
const AMBIENT_PRESETS: AmbientSetting[] = [
  {
    id: "napa-sun",
    name: "Le Marché Intérieur Solaire",
    english: "Sun-drenched Inside Farm Stand",
    temp: "22°C / 72°F",
    gradient: "from-amber-950/90 via-black/45 to-orange-950/90",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-sunlight-shining-through-tree-branches-31853-large.mp4",
    photoUrl: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=1200",
    effect: "sunbeam",
    icon: Sun,
  },
  {
    id: "alpine-mist",
    name: "Champs Hivernaux de Bleuets",
    english: "Snowy Wild Blueberry Fields",
    temp: "-2°C / 28°F",
    gradient: "from-slate-950/90 via-transparent to-zinc-950/90",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-foggy-pine-tree-forest-in-a-mountain-42991-large.mp4",
    photoUrl: "https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&q=80&w=1200",
    effect: "leaves",
    icon: CloudFog,
  },
  {
    id: "fresh-shower",
    name: "Rosée Matinale sur les Étagères",
    english: "Fresh Shelf Mist",
    temp: "15°C / 59°F",
    gradient: "from-teal-950/90 via-blue-950/40 to-slate-900/90",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-raindrops-on-green-leaves-close-up-11986-large.mp4",
    photoUrl: "https://images.unsplash.com/photo-1597362925123-77861d3fbac7?auto=format&fit=crop&q=80&w=1200",
    effect: "rain",
    icon: CloudRain,
  },
  {
    id: "harvest-eve",
    name: "Le Crépuscule d'Or au Marché",
    english: "Magical Twilight Farm Store",
    temp: "-1°C / 30°F",
    gradient: "from-red-950/85 via-black/40 to-amber-950/90",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-ripe-organic-spelt-growing-on-the-field-39828-large.mp4",
    photoUrl: "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&q=80&w=1200",
    effect: "twilight",
    icon: CloudSun,
  }
];

// 2. Nutrition Radar Stats Fallback Database Map
const NUTRITION_CHART_DATA: Record<string, { subject: string; val: number; dailyAvg: number }[]> = {
  "1": [
    { subject: "Vitamins", val: 85, dailyAvg: 60 },
    { subject: "Antioxidants", val: 100, dailyAvg: 50 },
    { subject: "Minerals", val: 75, dailyAvg: 60 },
    { subject: "Dietary Fiber", val: 55, dailyAvg: 50 },
    { subject: "Energy Density", val: 25, dailyAvg: 40 },
    { subject: "Hydration Factor", val: 85, dailyAvg: 70 },
  ],
  "2": [
    { subject: "Vitamins", val: 95, dailyAvg: 60 },
    { subject: "Antioxidants", val: 98, dailyAvg: 50 },
    { subject: "Minerals", val: 80, dailyAvg: 60 },
    { subject: "Dietary Fiber", val: 40, dailyAvg: 50 },
    { subject: "Energy Density", val: 20, dailyAvg: 40 },
    { subject: "Hydration Factor", val: 92, dailyAvg: 70 },
  ],
  "3": [
    { subject: "Vitamins", val: 20, dailyAvg: 60 },
    { subject: "Antioxidants", val: 85, dailyAvg: 50 },
    { subject: "Minerals", val: 45, dailyAvg: 60 },
    { subject: "Dietary Fiber", val: 5, dailyAvg: 50 },
    { subject: "Energy Density", val: 95, dailyAvg: 40 },
    { subject: "Hydration Factor", val: 15, dailyAvg: 70 },
  ],
  "4": [
    { subject: "Vitamins", val: 90, dailyAvg: 60 },
    { subject: "Antioxidants", val: 80, dailyAvg: 50 },
    { subject: "Minerals", val: 85, dailyAvg: 60 },
    { subject: "Dietary Fiber", val: 70, dailyAvg: 50 },
    { subject: "Energy Density", val: 15, dailyAvg: 40 },
    { subject: "Hydration Factor", val: 95, dailyAvg: 70 },
  ]
};

// 3. Nature Sound Synthesizer Class (Web Audio API)
class NatureSoundSynthesizer {
  private ctx: AudioContext | null = null;
  private isRunning = false;
  private activePresetId = "";
  
  private windNoise: AudioBufferSourceNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private windGain: GainNode | null = null;
  
  private rainNoise: AudioBufferSourceNode | null = null;
  private rainFilter: BiquadFilterNode | null = null;
  private rainGain: GainNode | null = null;
  
  private cricketOsc: OscillatorNode | null = null;
  private cricketGain: GainNode | null = null;
  
  private birdTimer: any = null;
  private rainClickTimer: any = null;
  private windModTimer: any = null;

  public start(presetId: string) {
    if (this.isRunning && this.activePresetId === presetId) return;
    this.stop();
    
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      this.ctx = new AudioContextClass();
      this.isRunning = true;
      this.activePresetId = presetId;

      const ctx = this.ctx;
      
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      // Wind Chain
      const windSource = ctx.createBufferSource();
      windSource.buffer = noiseBuffer;
      windSource.loop = true;
      
      this.windFilter = ctx.createBiquadFilter();
      this.windFilter.type = "bandpass";
      this.windFilter.Q.value = 1.8;
      this.windFilter.frequency.value = 350;
      
      this.windGain = ctx.createGain();
      this.windGain.gain.setValueAtTime(0, ctx.currentTime);
      
      windSource.connect(this.windFilter);
      this.windFilter.connect(this.windGain);
      this.windGain.connect(ctx.destination);
      windSource.start();
      this.windNoise = windSource;

      // Rain Chain
      const rainSource = ctx.createBufferSource();
      rainSource.buffer = noiseBuffer;
      rainSource.loop = true;
      
      this.rainFilter = ctx.createBiquadFilter();
      this.rainFilter.type = "highpass";
      this.rainFilter.frequency.value = 1800;
      
      this.rainGain = ctx.createGain();
      this.rainGain.gain.setValueAtTime(0, ctx.currentTime);
      
      rainSource.connect(this.rainFilter);
      this.rainFilter.connect(this.rainGain);
      this.rainGain.connect(ctx.destination);
      rainSource.start();
      this.rainNoise = rainSource;

      // Cricket setup
      this.cricketOsc = ctx.createOscillator();
      this.cricketOsc.type = "sine";
      this.cricketOsc.frequency.setValueAtTime(4200, ctx.currentTime);
      
      this.cricketGain = ctx.createGain();
      this.cricketGain.gain.setValueAtTime(0, ctx.currentTime);
      
      this.cricketOsc.connect(this.cricketGain);
      this.cricketGain.connect(ctx.destination);
      this.cricketOsc.start();

      if (presetId === "napa-sun") {
        this.windGain.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 2);
        this.startWindModulation(350, 550, 0.03, 0.07);
        this.startBirdsChirpLoop();
      } else if (presetId === "alpine-mist") {
        this.windFilter.frequency.setValueAtTime(220, ctx.currentTime);
        this.windFilter.Q.value = 1.0;
        this.windGain.gain.linearRampToValueAtTime(0.09, ctx.currentTime + 3);
        this.startWindModulation(180, 290, 0.04, 0.12);
      } else if (presetId === "fresh-shower") {
        this.windGain.gain.linearRampToValueAtTime(0.02, ctx.currentTime + 2);
        this.startWindModulation(300, 450, 0.01, 0.04);
        this.rainGain.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 2.5);
        this.startRainClicksLoop();
      } else if (presetId === "harvest-eve") {
        this.windGain.gain.linearRampToValueAtTime(0.04, ctx.currentTime + 2);
        this.startWindModulation(250, 380, 0.02, 0.06);
        this.startCricketsLoop();
      }

    } catch (e) {
      console.warn("Nature soundscape initialize failed:", e);
    }
  }

  private startWindModulation(minFreq: number, maxFreq: number, minGain: number, maxGain: number) {
    const mod = () => {
      if (!this.ctx || !this.windFilter || !this.windGain || !this.isRunning) return;
      const targetFreq = minFreq + Math.random() * (maxFreq - minFreq);
      const targetGain = minGain + Math.random() * (maxGain - minGain);
      const speed = 2 + Math.random() * 4;
      
      try {
        this.windFilter.frequency.exponentialRampToValueAtTime(targetFreq, this.ctx.currentTime + speed);
        this.windGain.gain.linearRampToValueAtTime(targetGain, this.ctx.currentTime + speed);
      } catch (_) {}
      
      this.windModTimer = setTimeout(mod, speed * 1000);
    };
    mod();
  }

  private startBirdsChirpLoop() {
    const chirp = () => {
      if (!this.ctx || !this.isRunning) return;
      
      const ctx = this.ctx;
      const startTime = ctx.currentTime;
      const birdOsc = ctx.createOscillator();
      const birdGain = ctx.createGain();
      
      birdOsc.connect(birdGain);
      birdGain.connect(ctx.destination);
      birdOsc.type = "sine";
      
      const chirpType = Math.floor(Math.random() * 3);
      if (chirpType === 0) {
        birdOsc.frequency.setValueAtTime(3200, startTime);
        birdOsc.frequency.exponentialRampToValueAtTime(4500, startTime + 0.12);
        birdOsc.frequency.exponentialRampToValueAtTime(3600, startTime + 0.2);
        
        birdGain.gain.setValueAtTime(0, startTime);
        birdGain.gain.linearRampToValueAtTime(0.012, startTime + 0.04);
        birdGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.22);
        
        birdOsc.start(startTime);
        birdOsc.stop(startTime + 0.23);
      } else if (chirpType === 1) {
        birdOsc.frequency.setValueAtTime(2800, startTime);
        birdOsc.frequency.exponentialRampToValueAtTime(4900, startTime + 0.15);
        
        birdGain.gain.setValueAtTime(0, startTime);
        birdGain.gain.linearRampToValueAtTime(0.009, startTime + 0.05);
        birdGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.16);
        
        birdOsc.start(startTime);
        birdOsc.stop(startTime + 0.17);
      } else {
        birdOsc.frequency.setValueAtTime(4000, startTime);
        birdOsc.frequency.exponentialRampToValueAtTime(5200, startTime + 0.08);
        birdOsc.frequency.exponentialRampToValueAtTime(4100, startTime + 0.14);
        
        birdGain.gain.setValueAtTime(0, startTime);
        birdGain.gain.linearRampToValueAtTime(0.006, startTime + 0.02);
        birdGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.15);
        
        birdOsc.start(startTime);
        birdOsc.stop(startTime + 0.15);
      }

      this.birdTimer = setTimeout(chirp, 4000 + Math.random() * 6000);
    };
    this.birdTimer = setTimeout(chirp, 1500);
  }

  private startRainClicksLoop() {
    const click = () => {
      if (!this.ctx || !this.isRunning) return;
      
      const ctx = this.ctx;
      const startTime = ctx.currentTime;
      const raindropOsc = ctx.createOscillator();
      const raindropGain = ctx.createGain();
      
      raindropOsc.connect(raindropGain);
      raindropGain.connect(ctx.destination);
      
      raindropOsc.type = "sine";
      raindropOsc.frequency.setValueAtTime(1000 + Math.random() * 2000, startTime);
      
      raindropGain.gain.setValueAtTime(0, startTime);
      raindropGain.gain.linearRampToValueAtTime(0.008 + Math.random() * 0.012, startTime + 0.005);
      raindropGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.03 + Math.random() * 0.05);
      
      raindropOsc.start(startTime);
      raindropOsc.stop(startTime + 0.09);
      
      this.rainClickTimer = setTimeout(click, 150 + Math.random() * 300);
    };
    click();
  }

  private startCricketsLoop() {
    const chirp = () => {
      if (!this.ctx || !this.cricketGain || !this.isRunning) return;
      
      const ctx = this.ctx;
      const startTime = ctx.currentTime;
      
      const pulses = 3 + Math.floor(Math.random() * 3);
      for (let i = 0; i < pulses; i++) {
        const pulseTime = startTime + i * 0.06;
        try {
          this.cricketGain.gain.setValueAtTime(0, pulseTime);
          this.cricketGain.gain.linearRampToValueAtTime(0.015, pulseTime + 0.01);
          this.cricketGain.gain.exponentialRampToValueAtTime(0.001, pulseTime + 0.055);
        } catch (_) {}
      }
      
      this.birdTimer = setTimeout(chirp, 600 + Math.random() * 1200);
    };
    this.birdTimer = setTimeout(chirp, 1000);
  }

  public stop() {
    this.isRunning = false;
    if (this.birdTimer) clearTimeout(this.birdTimer);
    if (this.rainClickTimer) clearTimeout(this.rainClickTimer);
    if (this.windModTimer) clearTimeout(this.windModTimer);
    
    try {
      if (this.windNoise) { this.windNoise.stop(); }
      if (this.rainNoise) { this.rainNoise.stop(); }
      if (this.cricketOsc) { this.cricketOsc.stop(); }
      
      if (this.ctx) {
        this.ctx.close();
      }
    } catch (_) {}

    this.ctx = null;
    this.windNoise = null;
    this.rainNoise = null;
    this.cricketOsc = null;
  }
}

// 4. Custom SVG Radar Chart component (No dependency on recharts)
function ProductRadarChart({ productId, productName }: { productId: string; productName: string }) {
  const chartData = useMemo(() => {
    if (NUTRITION_CHART_DATA[productId]) {
      return NUTRITION_CHART_DATA[productId];
    }
    const hash = productName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return [
      { subject: "Vitamins", val: 65 + (hash % 31), dailyAvg: 60 },
      { subject: "Antioxidants", val: 60 + ((hash * 2) % 36), dailyAvg: 50 },
      { subject: "Minerals", val: 55 + ((hash * 3) % 41), dailyAvg: 60 },
      { subject: "Dietary Fiber", val: 40 + ((hash * 4) % 46), dailyAvg: 50 },
      { subject: "Energy Density", val: 15 + ((hash * 5) % 31), dailyAvg: 40 },
      { subject: "Hydration Factor", val: 70 + ((hash * 6) % 26), dailyAvg: 70 },
    ];
  }, [productId, productName]);

  const cx = 130;
  const cy = 100;
  const r = 60;

  const points = useMemo(() => {
    return chartData.map((d, i) => {
      const angle = (i * 2 * Math.PI) / chartData.length - Math.PI / 2;
      return {
        subject: d.subject,
        val: d.val,
        dailyAvg: d.dailyAvg,
        angle,
        xVal: cx + r * (d.val / 100) * Math.cos(angle),
        yVal: cy + r * (d.val / 100) * Math.sin(angle),
        xAvg: cx + r * (d.dailyAvg / 100) * Math.cos(angle),
        yAvg: cy + r * (d.dailyAvg / 100) * Math.sin(angle),
        xOuter: cx + r * Math.cos(angle),
        yOuter: cy + r * Math.sin(angle),
        xLabel: cx + (r + 14) * Math.cos(angle),
        yLabel: cy + (r + 14) * Math.sin(angle),
      };
    });
  }, [chartData]);

  const valPolygonPoints = points.map(p => `${p.xVal},${p.yVal}`).join(' ');
  const avgPolygonPoints = points.map(p => `${p.xAvg},${p.yAvg}`).join(' ');

  return (
    <svg width="260" height="200" className="mx-auto">
      {/* Grid Levels */}
      {[0.2, 0.4, 0.6, 0.8, 1.0].map((level, lIdx) => {
        const levelPoints = points.map(p => {
          const x = cx + r * level * Math.cos(p.angle);
          const y = cy + r * level * Math.sin(p.angle);
          return `${x},${y}`;
        }).join(' ');
        return (
          <polygon
            key={lIdx}
            points={levelPoints}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="1"
          />
        );
      })}

      {/* Grid Axes Lines */}
      {points.map((p, i) => (
        <line
          key={i}
          x1={cx}
          y1={cy}
          x2={p.xOuter}
          y2={p.yOuter}
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="1"
        />
      ))}

      {/* Daily Average Area */}
      <polygon
        points={avgPolygonPoints}
        fill="none"
        stroke="rgba(59,130,246,0.3)"
        strokeWidth="1.2"
        strokeDasharray="2,2"
      />

      {/* Actual Product Values Area */}
      <polygon
        points={valPolygonPoints}
        fill="rgba(245,158,11,0.22)"
        stroke="#f59e0b"
        strokeWidth="2"
      />

      {/* Value dots */}
      {points.map((p, i) => (
        <circle
          key={i}
          cx={p.xVal}
          cy={p.yVal}
          r="3"
          fill="#f59e0b"
          stroke="#fff"
          strokeWidth="0.8"
        />
      ))}

      {/* Labels */}
      {points.map((p, i) => {
        const cos = Math.cos(p.angle);
        const textAnchor = Math.abs(cos) < 0.1 ? 'middle' : cos > 0 ? 'start' : 'end';
        return (
          <text
            key={i}
            x={p.xLabel}
            y={p.yLabel + 3}
            textAnchor={textAnchor}
            fill="rgba(245, 245, 240, 0.75)"
            fontSize="8"
            className="font-chalk text-[8px]"
          >
            {p.subject}
          </text>
        );
      })}
    </svg>
  );
}

// 5. MAIN Dynamic TV Component
export default function TV({ products = [], settings }: TVProps) {
  const [activeSlide, setActiveSlide] = useState<number>(0);
  const [introCycle, setIntroCycle] = useState<number>(0);

  const discountMultiplier = settings?.discountMultiplier ?? 1.0;
  const isDiscounted = discountMultiplier < 1.0;
  const getAdjustedPrice = (price: number) => price * discountMultiplier;
  
  const getChalkColorClass = (category: string) => {
    if (category === 'Fruit') return 'chalk-yellow';
    if (category === 'Vegetable') return 'chalk-green';
    return 'chalk-blue'; // Local Product or Herbs
  };
  
  // Custom Controls Setups
  const [autoplay, setAutoplay] = useState<boolean>(true);
  const [slideDuration, setSlideDuration] = useState<number>(12); // seconds per slide
  const [isAudioFeedbackEnabled, setIsAudioFeedbackEnabled] = useState<boolean>(true);
  const [isKioskMode, setIsKioskMode] = useState<boolean>(false);

  // New features states
  const [isAmbientSoundscapeEnabled, setIsAmbientSoundscapeEnabled] = useState<boolean>(false);
  const [isSmartReorganizerEnabled, setIsSmartReorganizerEnabled] = useState<boolean>(true);
  const [sequencePointer, setSequencePointer] = useState<number>(0);
  
  // Weather/Color Mood setup
  const [activeMoodIndex, setActiveMoodIndex] = useState<number>(0);
  const activeMood = AMBIENT_PRESETS[activeMoodIndex];

  // Interactive details modal overlay
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [savedItems, setSavedItems] = useState<string[]>([]);
  
  // Progress Bar tracking
  const [progress, setProgress] = useState<number>(0);

  // Time Tracker
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [timeStr, setTimeStr] = useState<string>('');
  const [dateStr, setDateStr] = useState<string>('');

  // Refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const synthRef = useRef<NatureSoundSynthesizer | null>(null);

  // Update clock
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);
      setTimeStr(now.toLocaleTimeString('fr-CA', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setDateStr(now.toLocaleDateString('fr-CA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Ambient Soundscape loop trigger
  useEffect(() => {
    if (!synthRef.current) {
      synthRef.current = new NatureSoundSynthesizer();
    }
    if (isAmbientSoundscapeEnabled) {
      synthRef.current.start(activeMood.id);
    } else {
      synthRef.current.stop();
    }
  }, [isAmbientSoundscapeEnabled, activeMoodIndex]);

  useEffect(() => {
    return () => {
      if (synthRef.current) {
        synthRef.current.stop();
      }
    };
  }, []);

  // Sync ambient video source changes
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.load();
    }
  }, [activeMoodIndex]);

  // Compute slide sequence dynamically based on time of day if reorganizer is active
  const slideSequence = useMemo(() => {
    if (!isSmartReorganizerEnabled) {
      return [0, 1, 2, 3, 4];
    }
    const hr = currentTime.getHours();
    // Morning: 5:00 AM - 12:00 PM (Prioritize Slide 0 & 1)
    if (hr >= 5 && hr < 12) {
      return [0, 1, 0, 2, 3, 4];
    } 
    // Late Afternoon / Closing: 4:00 PM - 5:00 AM (Prioritize Slide 4: Vedette)
    else if (hr >= 16 || hr < 5) {
      return [4, 1, 4, 2, 0, 3];
    } 
    // Standard afternoon: 12:00 PM - 4:00 PM
    else {
      return [0, 1, 2, 3, 4];
    }
  }, [isSmartReorganizerEnabled, currentTime]);

  // Main slide autoplay manager using sequence pointers
  useEffect(() => {
    if (!autoplay) return;
    
    const interval = setInterval(() => {
      setSequencePointer((prevPointer) => {
        const nextPointer = (prevPointer + 1) % slideSequence.length;
        const nextSlide = slideSequence[nextPointer];
        setActiveSlide(nextSlide);
        return nextPointer;
      });
      playTransitionSound();
    }, slideDuration * 1000);

    return () => clearInterval(interval);
  }, [autoplay, slideDuration, slideSequence]);

  // Cycle internal sub-spotlights on Slide 0 every 4 seconds
  useEffect(() => {
    if (activeSlide !== 0) return;
    const interval = setInterval(() => {
      setIntroCycle((prev) => (prev + 1) % 3);
    }, 4000);
    return () => clearInterval(interval);
  }, [activeSlide]);

  // Slide progress bar indicator
  useEffect(() => {
    setProgress(0);
    if (!autoplay) return;
    
    const intervalTime = (slideDuration * 1000) / 100; // 100 steps
    const progressInterval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) return 0;
        return p + 1;
      });
    }, intervalTime);
    
    return () => clearInterval(progressInterval);
  }, [activeSlide, autoplay, slideDuration]);

  // Key bindings support: Esc to close modal, Arrow keys to cycle, K for Kiosk mode
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === "k") {
        setIsKioskMode((prev) => !prev);
        playTransitionSound();
      } else if (e.key === "ArrowRight") {
        setActiveSlide((prev) => (prev + 1) % 5);
        playTransitionSound();
      } else if (e.key === "ArrowLeft") {
        setActiveSlide((prev) => (prev - 1 + 5) % 5);
        playTransitionSound();
      } else if (e.key === "Escape") {
        setSelectedProduct(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Web Audio arpeggio tactile chime generator
  const playTransitionSound = () => {
    if (!isAudioFeedbackEnabled) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      
      const playFreq = (freq: number, delay: number, duration: number, vol: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
        gain.gain.setValueAtTime(vol, ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
        
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + duration);
      };

      playFreq(659.25, 0, 0.8, 0.03); // E5
      playFreq(880.00, 0.1, 0.6, 0.02); // A5
      playFreq(1046.50, 0.2, 0.5, 0.015); // C6
    } catch (_) {}
  };

  const handleManualSlideSelect = (slideNum: number) => {
    setActiveSlide(slideNum);
    playTransitionSound();
  };

  const toggleSaveItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSavedItems((prev) => 
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
    
    if (isAudioFeedbackEnabled) {
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioContextClass();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = "triangle";
        osc.frequency.setValueAtTime(987.77, ctx.currentTime); // B5
        gain.gain.setValueAtTime(0.03, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      } catch (_) {}
    }
  };

  // Filter products dynamically from the props
  const fruits = useMemo(() => products.filter(p => p.category === 'Fruit' && p.stock > 0), [products]);
  const vegetables = useMemo(() => products.filter(p => p.category === 'Vegetable' && p.stock > 0), [products]);
  const localAndHerbs = useMemo(() => products.filter(
    p => (p.category === 'Local Product' || p.category === 'Herbs') && p.stock > 0
  ), [products]);

  // Specific products for intro highlights
  const introStrawberry = useMemo(() => products.find(p => p.nameFr.toLowerCase().includes('fraise') || p.id === '2'), [products]);
  const introBlueberry = useMemo(() => products.find(p => p.nameFr.toLowerCase().includes('bleuet') || p.id === '1'), [products]);
  const introCarrot = useMemo(() => products.find(p => p.nameFr.toLowerCase().includes('carotte') || p.id === '6'), [products]);

  // Spotlight Product (vedette)
  const spotlightProduct = useMemo(() => products.find(p => p.featured && p.stock > 0) || products[0], [products]);

  // Helper image selectors
  const getProductPresetImage = (category: string, name: string): string => {
    const nameLower = name.toLowerCase();
    if (nameLower.includes('panier')) {
      return 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=600';
    }
    if (category === 'Fruit') {
      return 'https://images.unsplash.com/photo-1619546813926-a78fa6372cd2?auto=format&fit=crop&q=80&w=600';
    } else if (category === 'Vegetable') {
      return 'https://images.unsplash.com/photo-1597362925123-77861d3fbac7?auto=format&fit=crop&q=80&w=600';
    } else if (category === 'Herbs') {
      return 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&q=80&w=600';
    } else {
      return 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&q=80&w=600';
    }
  };

  const getProductName = (p: Product) => (language === 'fr' ? p.nameFr : p.nameEn);
  const getProductUnit = (p: Product) => (language === 'fr' ? p.unitFr : p.unitEn);
  const language = 'fr';

  return (
    <div className="relative w-full h-screen overflow-hidden bg-zinc-950 text-white font-sans select-none wood-frame chalkboard-bg">
      {/* Background Loop Video */}
      <div className="absolute inset-0 w-full h-full z-0 pointer-events-none">
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover transition-all duration-2000 opacity-60 scale-100"
          style={{ filter: "brightness(0.3) contrast(1.15)", opacity: activeSlide === 0 ? 0.35 : 0.12 }}
          poster={activeMood.photoUrl}
        >
          <source src={activeMood.videoUrl} type="video/mp4" />
        </video>

        {/* Dynamic Static Backdrop Overlay crossfades */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeMood.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.35 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2.2 }}
            className="absolute inset-0 bg-cover bg-center pointer-events-none"
            style={{ backgroundImage: `url('${activeMood.photoUrl}')`, opacity: activeSlide === 0 ? 0.35 : 0.12 }}
          />
        </AnimatePresence>

        <div className={`absolute inset-0 bg-gradient-to-r ${activeMood.gradient} transition-colors duration-2000`} />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/80" />
      </div>

      {/* Dynamic weather particles system */}
      <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
        {/* Provencal Warm Sunbeam Flares */}
        {activeMood.effect === "sunbeam" && (
          <div className="absolute top-0 right-0 w-full h-full opacity-35 mix-blend-screen">
            <div className="absolute -top-30 -right-20 w-[900px] h-[900px] rounded-full bg-radial from-amber-500/20 via-orange-850/5 to-transparent blur-3xl" />
          </div>
        )}

        {/* Falling Leaves */}
        {activeMood.effect === "leaves" && (
          <div className="absolute inset-0 opacity-40">
            {Array.from({ length: 15 }).map((_, i) => (
              <svg
                key={i}
                className="absolute text-amber-500"
                viewBox="0 0 24 24"
                width={12 + (i % 3) * 6}
                height={12 + (i % 3) * 6}
                style={{
                  top: `${-10 + Math.random() * 20}%`,
                  left: `${Math.random() * 100}%`,
                  opacity: 0.2 + (i % 5) * 0.15,
                  transform: `scale(${0.5 + Math.random() * 0.8})`,
                  animation: `fallLeaves ${12 + (i % 4) * 5}s linear infinite`,
                  animationDelay: `${i * 1.5}s`,
                }}
              >
                <path fill="currentColor" d="M17 8C14.7 8.3 12 10.6 11.2 12.5C11.5 13.5 12.3 14.5 13.5 14.8C15.4 14.2 17.7 11.5 18 9.2C17.7 8.7 17.4 8.3 17 8ZM11 11.2C9.5 9.7 7.7 8.7 5.8 8.1C5.4 8.6 5.1 9.2 5 9.8C5.8 11.7 7.7 13.5 9.8 14.3C10.4 14.2 11 13.9 11.5 13.5C11.3 12.7 11.1 11.9 11 11.2M2 22C4 20 6.2 18 9.2 17.8C8.7 17.3 8.3 16.7 8.1 16C5 16.2 2.8 18.5 1 20.5V22H2Z" />
              </svg>
            ))}
            <style dangerouslySetInnerHTML={{ __html: `
              @keyframes fallLeaves {
                0% { transform: translateY(-50px) translateX(0px) rotate(0deg); opacity: 0; }
                10% { opacity: 0.7; }
                90% { opacity: 0.5; }
                100% { transform: translateY(110vh) translateX(120px) rotate(420deg); opacity: 0; }
              }
            ` }} />
          </div>
        )}

        {/* Rain particles */}
        {activeMood.effect === "rain" && (
          <div className="absolute inset-0 opacity-50">
            {Array.from({ length: 30 }).map((_, i) => (
              <div
                key={i}
                className="absolute bg-gradient-to-b from-teal-200 to-transparent w-[1px] rounded"
                style={{
                  top: `${-10 + Math.random() * 30}%`,
                  left: `${Math.random() * 100}%`,
                  height: `${40 + Math.random() * 80}px`,
                  opacity: 0.15 + (i % 4) * 0.2,
                  animation: `dropFall ${3 + Math.random() * 4}s linear infinite`,
                  animationDelay: `${Math.random() * 6}s`,
                }}
              />
            ))}
            <style dangerouslySetInnerHTML={{ __html: `
              @keyframes dropFall {
                0% { transform: translateY(0); opacity: 0; }
                10% { opacity: 0.6; }
                90% { opacity: 0.3; }
                100% { transform: translateY(110vh); opacity: 0; }
              }
            ` }} />
          </div>
        )}

        {/* Twilight Fireflies */}
        {activeMood.effect === "twilight" && (
          <div className="absolute inset-0 opacity-45">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className="absolute rounded-full bg-amber-400 animate-pulse-glow"
                style={{
                  top: `${20 + Math.random() * 70}%`,
                  left: `${5 + Math.random() * 90}%`,
                  width: `${6 + (i % 2) * 5}px`,
                  height: `${6 + (i % 2) * 5}px`,
                  filter: "blur(2px) drop-shadow(0 0 10px rgba(212,175,55,0.7))",
                  animationDuration: `${3 + Math.random() * 4}s`,
                  animationDelay: `${i * 0.8}s`,
                  animationIterationCount: "infinite"
                }}
              />
            ))}
            <style dangerouslySetInnerHTML={{ __html: `
              @keyframes pulse-glow {
                0%, 100% { opacity: 0.2; transform: scale(0.8); }
                50% { opacity: 0.9; transform: scale(1.2); }
              }
              .animate-pulse-glow {
                animation: pulse-glow 4s ease-in-out infinite;
              }
            ` }} />
          </div>
        )}
      </div>

      {/* Main layout UI */}
      <div className={`relative w-full h-full flex flex-col ${isKioskMode ? "p-4 pb-2" : "p-6 md:p-8"} box-border z-20 transition-all duration-1000`}>
        {/* Header */}
        {!isKioskMode && (
          <header className="flex flex-col md:flex-row md:justify-between md:items-end border-b border-stone-800 pb-4 mb-4 shrink-0 z-10 gap-3">
            <div>
              <div className="flex items-center gap-1.5 mb-1">
                <span className="text-amber-500 tracking-[0.25em] text-[10px] font-black uppercase flex items-center gap-1.5 font-mono">
                  <Leaf size={12} className="text-amber-500 fill-amber-500/10" /> Artisanal & Organique
                </span>
                <span className="px-1.5 py-0.5 rounded text-[8px] font-mono tracking-wider uppercase border border-white/10 bg-white/5 text-white/40">
                  Marché Local
                </span>
              </div>
              <h1 className="font-chalk-sketch text-3xl md:text-4xl font-bold tracking-tight text-stone-200 flex items-baseline gap-3">
                Marché du Fermier
                <span className="hidden sm:inline font-sans text-xs font-light tracking-[0.3em] text-white/30 uppercase">
                  / Tableau d'Étalage
                </span>
              </h1>
            </div>

            {/* Right clock & environment */}
            <div className="flex items-center gap-4 justify-between md:justify-end">
              <button
                onClick={() => setActiveMoodIndex((prev) => (prev + 1) % AMBIENT_PRESETS.length)}
                className="flex items-center gap-2 p-2 rounded-xl bg-stone-900/50 hover:bg-stone-900 border border-white/5 text-left transition-all cursor-pointer"
                title="Changer d'ambiance"
              >
                <activeMood.icon size={18} className="text-amber-400 animate-spin-slow" style={{ animationDuration: '8s' }} />
                <div className="hidden lg:block text-left">
                  <span className="block text-[8px] font-mono text-stone-500 uppercase leading-none">Ambiance active</span>
                  <span className="block text-[10px] font-bold text-stone-300 mt-0.5">{activeMood.name}</span>
                </div>
              </button>

              <button
                onClick={() => setIsAmbientSoundscapeEnabled(!isAmbientSoundscapeEnabled)}
                className={`p-2 rounded-xl border transition-all cursor-pointer ${
                  isAmbientSoundscapeEnabled 
                    ? 'bg-amber-500/15 border-amber-500/40 text-amber-400' 
                    : 'bg-stone-900/50 border-white/5 text-stone-400 hover:text-stone-200'
                }`}
                title={isAmbientSoundscapeEnabled ? "Désactiver le son d'ambiance" : "Activer le son d'ambiance"}
              >
                {isAmbientSoundscapeEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
              </button>

              <div className="h-8 w-[1px] bg-stone-900 hidden sm:block" />

              <div className="text-right font-mono">
                <div className="text-xl font-bold tracking-wider text-white leading-none flex items-center justify-end">
                  <Clock size={14} className="text-amber-500 mr-1.5" />
                  {timeStr}
                </div>
                <div className="text-[8px] tracking-widest text-stone-500 uppercase leading-none mt-1">
                  {dateStr} • {activeMood.temp}
                </div>
              </div>
            </div>
          </header>
        )}

        {/* Progress Bar */}
        <div className="w-full h-1 bg-stone-900/70 rounded-full overflow-hidden z-10 mb-4 relative">
          <div 
            className="h-full bg-amber-500 transition-all duration-100 ease-linear" 
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Main Content Area */}
        <main className="flex-1 relative w-full h-full min-h-0 overflow-hidden">
          <AnimatePresence mode="wait">
            
            {/* SLIDE 0: Cinematic Trailer / Showcase Intro */}
            {activeSlide === 0 && (
              <motion.div
                key="teaser-slide"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                transition={{ duration: 0.8 }}
                className="absolute inset-0 flex flex-col justify-between py-2 text-center z-10 h-full w-full"
              >
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] font-black tracking-widest font-mono uppercase">
                    <Sparkles className="w-3 h-3 animate-pulse" />
                    <span>Récoltes Fraîches & Arrivages Directs</span>
                  </div>
                  
                  <h2 className="font-chalk-sketch text-4xl lg:text-5xl text-stone-100 tracking-wider font-extrabold uppercase leading-tight drop-shadow-md">
                    Aujourd'hui au <span className="text-amber-400">Marché de Susie</span>
                  </h2>
                  <p className="text-sm text-stone-300 font-chalk tracking-wide max-w-2xl mx-auto">
                    Découvrez nos cultures de saison récoltées localement et affichées en direct de nos comptoirs.
                  </p>
                </div>

                {/* Grid highlights */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto w-full px-4 my-auto">
                  {/* Strawberry Card */}
                  {introStrawberry && (
                    <motion.div 
                      onClick={() => setSelectedProduct(introStrawberry)}
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.1 }}
                      className="bg-stone-900/60 border border-stone-850 p-4.5 rounded-3xl flex flex-col justify-between gap-4 shadow-xl backdrop-blur-md relative overflow-hidden group hover:border-amber-500/40 transition-all cursor-pointer hover:scale-[1.01]"
                    >
                      <div className="absolute top-3 right-3 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-[8px] font-black tracking-widest uppercase px-2 py-0.5 rounded font-mono">
                        🍓 Frais
                      </div>
                      <div className="w-full h-32 rounded-2xl overflow-hidden bg-stone-950 border border-stone-900">
                        <img 
                          src={introStrawberry.imageUrl || getProductPresetImage(introStrawberry.category, introStrawberry.nameFr)} 
                          alt={introStrawberry.nameFr} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-750" 
                        />
                      </div>
                      <div className="text-left space-y-1">
                        <h4 className="font-chalk text-xl text-stone-100 font-bold leading-tight">
                          {introStrawberry.nameFr}
                        </h4>
                        <p className="text-[10px] text-stone-400 line-clamp-2 leading-snug">
                          {introStrawberry.descriptionFr}
                        </p>
                      </div>
                      <div className="flex justify-between items-center pt-2 border-t border-stone-800/60 font-mono">
                        <span className="text-[10px] text-stone-500 uppercase font-bold">Tarif Coop</span>
                        <span className={`text-2xl font-black ${getChalkColorClass(introStrawberry.category)}`}>
                          {isDiscounted && (
                            <span className="line-through text-stone-500 text-sm mr-2 font-normal">
                              ${introStrawberry.price.toFixed(2)}
                            </span>
                          )}
                          ${getAdjustedPrice(introStrawberry.price).toFixed(2)}
                          <span className="text-xs text-stone-450 font-normal"> / {introStrawberry.unitFr}</span>
                        </span>
                      </div>
                    </motion.div>
                  )}

                  {/* Blueberry Card */}
                  {introBlueberry && (
                    <motion.div 
                      onClick={() => setSelectedProduct(introBlueberry)}
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.2 }}
                      className="bg-stone-900/60 border border-stone-850 p-4.5 rounded-3xl flex flex-col justify-between gap-4 shadow-xl backdrop-blur-md relative overflow-hidden group hover:border-sky-500/40 transition-all cursor-pointer hover:scale-[1.01]"
                    >
                      <div className="absolute top-3 right-3 bg-sky-500/10 border border-sky-500/30 text-sky-400 text-[8px] font-black tracking-widest uppercase px-2 py-0.5 rounded font-mono">
                        🫐 Sauvage
                      </div>
                      <div className="w-full h-32 rounded-2xl overflow-hidden bg-stone-950 border border-stone-900">
                        <img 
                          src={introBlueberry.imageUrl || getProductPresetImage(introBlueberry.category, introBlueberry.nameFr)} 
                          alt={introBlueberry.nameFr} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-750" 
                        />
                      </div>
                      <div className="text-left space-y-1">
                        <h4 className="font-chalk text-xl text-stone-100 font-bold leading-tight">
                          {introBlueberry.nameFr}
                        </h4>
                        <p className="text-[10px] text-stone-400 line-clamp-2 leading-snug">
                          {introBlueberry.descriptionFr}
                        </p>
                      </div>
                      <div className="flex justify-between items-center pt-2 border-t border-stone-800/60 font-mono">
                        <span className="text-[10px] text-stone-500 uppercase font-bold">Tarif Coop</span>
                        <span className={`text-2xl font-black ${getChalkColorClass(introBlueberry.category)}`}>
                          {isDiscounted && (
                            <span className="line-through text-stone-500 text-sm mr-2 font-normal">
                              ${introBlueberry.price.toFixed(2)}
                            </span>
                          )}
                          ${getAdjustedPrice(introBlueberry.price).toFixed(2)}
                          <span className="text-xs text-stone-450 font-normal"> / {introBlueberry.unitFr}</span>
                        </span>
                      </div>
                    </motion.div>
                  )}

                  {/* Carrot Card */}
                  {introCarrot && (
                    <motion.div 
                      onClick={() => setSelectedProduct(introCarrot)}
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.3 }}
                      className="bg-stone-900/60 border border-stone-850 p-4.5 rounded-3xl flex flex-col justify-between gap-4 shadow-xl backdrop-blur-md relative overflow-hidden group hover:border-emerald-500/40 transition-all cursor-pointer hover:scale-[1.01]"
                    >
                      <div className="absolute top-3 right-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[8px] font-black tracking-widest uppercase px-2 py-0.5 rounded font-mono">
                        🥕 Récolte
                      </div>
                      <div className="w-full h-32 rounded-2xl overflow-hidden bg-stone-950 border border-stone-900">
                        <img 
                          src={introCarrot.imageUrl || getProductPresetImage(introCarrot.category, introCarrot.nameFr)} 
                          alt={introCarrot.nameFr} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-750" 
                        />
                      </div>
                      <div className="text-left space-y-1">
                        <h4 className="font-chalk text-xl text-stone-100 font-bold leading-tight">
                          {introCarrot.nameFr}
                        </h4>
                        <p className="text-[10px] text-stone-400 line-clamp-2 leading-snug">
                          {introCarrot.descriptionFr}
                        </p>
                      </div>
                      <div className="flex justify-between items-center pt-2 border-t border-stone-800/60 font-mono">
                        <span className="text-[10px] text-stone-500 uppercase font-bold">Tarif Coop</span>
                        <span className={`text-2xl font-black ${getChalkColorClass(introCarrot.category)}`}>
                          {isDiscounted && (
                            <span className="line-through text-stone-500 text-sm mr-2 font-normal">
                              ${introCarrot.price.toFixed(2)}
                            </span>
                          )}
                          ${getAdjustedPrice(introCarrot.price).toFixed(2)}
                          <span className="text-xs text-stone-450 font-normal"> / {introCarrot.unitFr}</span>
                        </span>
                      </div>
                    </motion.div>
                  )}
                </div>

                <div className="text-[9px] text-stone-500 font-mono mt-1">
                  * Les prix affichés sont synchronisés en temps réel avec la base de données de l'administration.
                </div>
              </motion.div>
            )}

            {/* SLIDE 1: Fruits chalkboard list */}
            {activeSlide === 1 && (
              <motion.div
                key="fruits-slide"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.5 }}
                className="absolute inset-0 w-full h-full flex flex-col justify-between"
              >
                <div className="space-y-4 flex-grow flex flex-col h-full">
                  <div className="border-b border-dashed border-stone-800 pb-2 text-left">
                    <h2 className="font-chalk-sketch text-2xl text-amber-400 tracking-wide font-black uppercase flex items-center gap-2">
                      <span>🍎 TABLEAU DE LA CUEILLETTE : FRUITS</span>
                    </h2>
                    <p className="text-[10px] text-stone-500 font-mono uppercase">Fresh Fruits & Orchard Harvests • Rouyn-Noranda</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 overflow-y-auto pr-1 flex-grow scrollbar-none pb-6">
                    {fruits.map((p) => (
                      <div 
                        key={p.id} 
                        onClick={() => setSelectedProduct(p)}
                        className="bg-stone-900/30 border border-stone-900 hover:border-stone-800 p-4 rounded-3xl flex items-center gap-4 transition-all backdrop-blur-sm cursor-pointer group hover:scale-[1.01]"
                      >
                        <div className="w-16 h-16 rounded-2xl overflow-hidden bg-stone-950 border border-stone-850 flex-shrink-0">
                          <img src={p.imageUrl || getProductPresetImage(p.category, p.nameFr)} alt={p.nameFr} className="w-full h-full object-cover grayscale opacity-80 group-hover:scale-105 transition-transform duration-500" />
                        </div>
                        <div className="flex-grow text-left space-y-1 min-w-0">
                          <h4 className="font-chalk text-lg text-stone-200 leading-tight font-bold tracking-wide truncate">
                            {getProductName(p)}
                          </h4>
                          <div className="text-[9px] text-stone-500 font-mono leading-none truncate">
                            Format: {getProductUnit(p)}
                          </div>
                          <div className="flex justify-between items-center pt-1.5 border-t border-stone-900 mt-1.5">
                            {isDiscounted ? (
                              <span className="flex items-center gap-1.5 font-mono">
                                <span className="line-through text-stone-500 text-xs font-normal">${p.price.toFixed(2)}</span>
                                <span className="text-lg font-black chalk-yellow">${getAdjustedPrice(p.price).toFixed(2)}</span>
                              </span>
                            ) : (
                              <span className="font-mono text-lg font-black chalk-yellow">${p.price.toFixed(2)}</span>
                            )}
                            <span className="text-[8px] bg-stone-950 border border-stone-850 text-stone-400 px-1.5 py-0.5 rounded font-mono uppercase">
                              Stock: {p.stock}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                    {fruits.length === 0 && (
                      <div className="col-span-3 py-24 text-center text-stone-600 font-chalk italic text-base">
                        Aucun fruit disponible pour le moment.
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* SLIDE 2: Vegetables chalkboard list */}
            {activeSlide === 2 && (
              <motion.div
                key="vegetables-slide"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.5 }}
                className="absolute inset-0 w-full h-full flex flex-col justify-between"
              >
                <div className="space-y-4 flex-grow flex flex-col h-full">
                  <div className="border-b border-dashed border-stone-800 pb-2 text-left">
                    <h2 className="font-chalk-sketch text-2xl text-emerald-400 tracking-wide font-black uppercase flex items-center gap-2">
                      <span>🥬 TABLEAU DES AMENDEMENTS : LÉGUMES DU POTAGER</span>
                    </h2>
                    <p className="text-[10px] text-stone-500 font-mono uppercase">Fresh Local Crops & Greens • Organic Quality</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 overflow-y-auto pr-1 flex-grow scrollbar-none pb-6">
                    {vegetables.map((p) => (
                      <div 
                        key={p.id} 
                        onClick={() => setSelectedProduct(p)}
                        className="bg-stone-900/30 border border-stone-900 hover:border-stone-800 p-4 rounded-3xl flex items-center gap-4 transition-all backdrop-blur-sm cursor-pointer group hover:scale-[1.01]"
                      >
                        <div className="w-16 h-16 rounded-2xl overflow-hidden bg-stone-950 border border-stone-850 flex-shrink-0">
                          <img src={p.imageUrl || getProductPresetImage(p.category, p.nameFr)} alt={p.nameFr} className="w-full h-full object-cover grayscale opacity-80 group-hover:scale-105 transition-transform duration-500" />
                        </div>
                        <div className="flex-grow text-left space-y-1 min-w-0">
                          <h4 className="font-chalk text-lg text-stone-200 leading-tight font-bold tracking-wide truncate">
                            {getProductName(p)}
                          </h4>
                          <div className="text-[9px] text-stone-500 font-mono leading-none truncate">
                            Format: {getProductUnit(p)}
                          </div>
                          <div className="flex justify-between items-center pt-1.5 border-t border-stone-900 mt-1.5">
                            {isDiscounted ? (
                              <span className="flex items-center gap-1.5 font-mono">
                                <span className="line-through text-stone-500 text-xs font-normal">${p.price.toFixed(2)}</span>
                                <span className="text-lg font-black chalk-green">${getAdjustedPrice(p.price).toFixed(2)}</span>
                              </span>
                            ) : (
                              <span className="font-mono text-lg font-black chalk-green">${p.price.toFixed(2)}</span>
                            )}
                            <span className={`text-[8px] px-1.5 py-0.5 rounded font-mono uppercase border ${
                              p.stock <= 10 
                                ? 'bg-rose-950/20 border-rose-900/40 text-rose-450 animate-pulse'
                                : 'bg-stone-950 border border-stone-850 text-stone-400'
                            }`}>
                              {p.stock <= 10 ? 'LIVRAISON URGENTE' : 'Stock'}: {p.stock}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                    {vegetables.length === 0 && (
                      <div className="col-span-3 py-24 text-center text-stone-600 font-chalk italic text-base">
                        Aucun légume disponible pour le moment.
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* SLIDE 3: Terroir & Herbs menu board */}
            {activeSlide === 3 && (
              <motion.div
                key="local-slide"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.5 }}
                className="absolute inset-0 w-full h-full flex flex-col justify-between"
              >
                <div className="space-y-4 flex-grow flex flex-col h-full">
                  <div className="border-b border-dashed border-stone-800 pb-2 text-left">
                    <h2 className="font-chalk-sketch text-2xl text-sky-400 tracking-wide font-black uppercase flex items-center gap-2">
                      <span>🍯 TABLEAU DES SPÉCIALITÉS : TERROIR & AROMATES</span>
                    </h2>
                    <p className="text-[10px] text-stone-500 font-mono uppercase">Artisanal Honey, Sourdough, Maple & Herbs</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 overflow-y-auto pr-1 flex-grow scrollbar-none pb-6">
                    {localAndHerbs.map((p) => (
                      <div 
                        key={p.id} 
                        onClick={() => setSelectedProduct(p)}
                        className="bg-stone-900/30 border border-stone-900 hover:border-stone-800 p-4 rounded-3xl flex items-center gap-4 transition-all backdrop-blur-sm cursor-pointer group hover:scale-[1.01]"
                      >
                        <div className="w-16 h-16 rounded-2xl overflow-hidden bg-stone-950 border border-stone-850 flex-shrink-0">
                          <img src={p.imageUrl || getProductPresetImage(p.category, p.nameFr)} alt={p.nameFr} className="w-full h-full object-cover grayscale opacity-80 group-hover:scale-105 transition-transform duration-500" />
                        </div>
                        <div className="flex-grow text-left space-y-1 min-w-0">
                          <h4 className="font-chalk text-lg text-stone-200 leading-tight font-bold tracking-wide truncate">
                            {getProductName(p)}
                          </h4>
                          <div className="text-[9px] text-stone-500 font-mono leading-none truncate">
                            Format: {getProductUnit(p)}
                          </div>
                          <div className="flex justify-between items-center pt-1.5 border-t border-stone-900 mt-1.5">
                            {isDiscounted ? (
                              <span className="flex items-center gap-1.5 font-mono">
                                <span className="line-through text-stone-500 text-xs font-normal">${p.price.toFixed(2)}</span>
                                <span className="text-lg font-black chalk-blue">${getAdjustedPrice(p.price).toFixed(2)}</span>
                              </span>
                            ) : (
                              <span className="font-mono text-lg font-black chalk-blue">${p.price.toFixed(2)}</span>
                            )}
                            <span className="text-[8px] bg-stone-950 border border-stone-850 text-stone-400 px-1.5 py-0.5 rounded font-mono uppercase">
                              Stock: {p.stock}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                    {localAndHerbs.length === 0 && (
                      <div className="col-span-3 py-24 text-center text-stone-600 font-chalk italic text-base">
                        Aucun produit du terroir disponible pour le moment.
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* SLIDE 4: Vedette Spotlight Focus */}
            {activeSlide === 4 && (
              <motion.div
                key="spotlight-slide"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                transition={{ duration: 0.5 }}
                className="absolute inset-0 w-full h-full flex flex-col justify-between"
              >
                <div className="border-b border-dashed border-stone-800 pb-2 text-left">
                  <h2 className="font-chalk-sketch text-2xl text-amber-500 tracking-wide font-black uppercase flex items-center gap-2">
                    <span className="animate-bounce">⭐</span>
                    <span>PRODUIT COMMANDE VEDETTE DE LA SEMAINE</span>
                  </h2>
                  <p className="text-[10px] text-stone-500 font-mono uppercase">Featured Local Cooperative Harvest Highlight</p>
                </div>

                {spotlightProduct ? (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center flex-grow py-3 h-full">
                    {/* Left details */}
                    <div className="lg:col-span-5 flex flex-col gap-4">
                      <div 
                        onClick={() => setSelectedProduct(spotlightProduct)}
                        className="w-full h-60 lg:h-76 rounded-3xl overflow-hidden bg-stone-950 border-2 border-stone-850 shadow-2xl relative group cursor-pointer"
                      >
                        <div className="absolute inset-0 bg-gradient-to-t from-stone-950/70 via-transparent to-transparent z-10" />
                        <img 
                          src={spotlightProduct.imageUrl || getProductPresetImage(spotlightProduct.category, spotlightProduct.nameFr)} 
                          alt={spotlightProduct.nameFr} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" 
                        />
                        <div className="absolute bottom-4 left-4 z-20">
                          <span className="bg-amber-500 text-stone-950 font-mono text-[9px] font-black tracking-widest uppercase px-2 py-0.5 rounded-md">
                            {spotlightProduct.category}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right details */}
                    <div className="lg:col-span-7 text-left space-y-4">
                      <div>
                        <h3 className="font-chalk text-3xl lg:text-4xl text-white font-extrabold tracking-wide leading-none">
                          {getProductName(spotlightProduct)}
                        </h3>
                        <p className="text-xs text-stone-400 font-mono mt-1">
                          Unité standard de vente : {getProductUnit(spotlightProduct)}
                        </p>
                      </div>

                      <div className="bg-stone-900/40 border border-stone-900 p-4.5 rounded-3xl space-y-3 backdrop-blur-sm">
                        <p className="text-stone-300 text-xs font-chalk leading-relaxed line-clamp-3">
                          {spotlightProduct.descriptionFr || "Produit fraîchement sélectionné pour notre étalage quotidien d'Abitibi-Témiscamingue."}
                        </p>

                        <div className="grid grid-cols-2 gap-4 pt-3 border-t border-stone-800/80 text-[11px]">
                          <div className="space-y-1">
                            <span className="block text-[8px] uppercase font-mono font-bold text-stone-500">Conservation idéale</span>
                            <span className="block font-sans text-stone-300 font-bold">{spotlightProduct.shelfLife || 'Fraîcheur 2-3 semaines'}</span>
                          </div>
                          <div className="space-y-1">
                            <span className="block text-[8px] uppercase font-mono font-bold text-stone-500">Température de stockage</span>
                            <span className="block font-sans text-stone-300 font-bold">{spotlightProduct.storageTemp || '15°C - 20°C'}</span>
                          </div>
                        </div>
                      </div>

                       <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-stone-900/60 border border-stone-850 p-4 rounded-3xl">
                        <div className="text-left font-mono">
                          <span className="block text-[9px] font-bold text-stone-550 uppercase">TARIF COOP DE LA SEMAINE</span>
                          <span className={`text-2xl font-black ${getChalkColorClass(spotlightProduct.category)}`}>
                            {isDiscounted && (
                              <span className="line-through text-stone-550 text-sm mr-2 font-normal">
                                ${spotlightProduct.price.toFixed(2)}
                              </span>
                            )}
                            ${getAdjustedPrice(spotlightProduct.price).toFixed(2)}
                            <span className="text-xs text-stone-450 font-normal"> CAD</span>
                          </span>
                        </div>

                        <div className="text-right font-mono flex items-center gap-3 bg-stone-950/80 px-4 py-2 border border-stone-900 rounded-2xl">
                          <div className="text-left">
                            <span className="block text-[8px] font-bold text-stone-500 uppercase">COMPTOIR EN DIRECT</span>
                            <span className={`block text-xs font-extrabold ${spotlightProduct.stock <= 5 ? 'text-rose-500 animate-pulse' : 'text-emerald-400'}`}>
                              {spotlightProduct.stock} {language === 'fr' ? 'en stock' : 'in stock'}
                            </span>
                          </div>
                          <div className={`w-2.5 h-2.5 rounded-full ${spotlightProduct.stock <= 5 ? 'bg-rose-500 animate-ping' : 'bg-emerald-400'}`} />
                        </div>

                        <div className="flex items-center gap-2 bg-stone-900/40 p-2 border border-stone-800 rounded-2xl">
                          <QrCode className="w-8 h-8 text-stone-300" />
                          <div className="text-left font-mono">
                            <span className="block text-[7px] font-bold text-stone-500 uppercase">CODE DE LA FICHE</span>
                            <span className="block text-[8px] text-stone-400 font-bold mt-0.5">ID: {spotlightProduct.id}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="py-24 text-center text-stone-600 font-chalk italic text-base">
                    Aucune vedette disponible actuellement.
                  </div>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        </main>

        {/* Cinematic bottom slide switcher pagination */}
        {!isKioskMode && (
          <div className="flex justify-between items-center shrink-0 border-t border-stone-900 pt-3 mt-3 z-10 relative">
            <div className="flex items-center gap-1">
              {[0, 1, 2, 3, 4].map((slideNum) => (
                <button
                  key={slideNum}
                  onClick={() => handleManualSlideSelect(slideNum)}
                  className={`w-6 h-6 rounded-lg text-[10px] font-mono font-bold transition-all cursor-pointer ${
                    activeSlide === slideNum
                      ? 'bg-amber-500 text-stone-950 shadow shadow-amber-500/20'
                      : 'bg-stone-900 text-stone-400 hover:bg-stone-850'
                  }`}
                >
                  {slideNum}
                </button>
              ))}
            </div>

            {/* Live Playback indicator controls */}
            <div className="flex items-center gap-4 text-xs text-stone-400">
              <button 
                onClick={() => setAutoplay(!autoplay)}
                className="flex items-center gap-1.5 bg-stone-900/50 hover:bg-stone-900 border border-white/5 px-3 py-1.5 rounded-xl cursor-pointer text-[10px] font-mono uppercase font-bold"
              >
                {autoplay ? <Pause size={10} className="text-amber-500" /> : <Play size={10} className="text-emerald-500" />}
                <span>{autoplay ? (language === 'fr' ? 'Lecture auto' : 'Autoplay On') : (language === 'fr' ? 'Pause' : 'Paused')}</span>
              </button>

              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-stone-550 uppercase">Cycle</span>
                <select
                  value={slideDuration}
                  onChange={(e) => setSlideDuration(Number(e.target.value))}
                  className="bg-stone-900 border border-stone-800 text-[10px] font-mono rounded px-1.5 py-0.5 focus:outline-none"
                >
                  <option value="6">6s</option>
                  <option value="12">12s</option>
                  <option value="18">18s</option>
                  <option value="25">25s</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="smart-reorganizer-chk"
                  checked={isSmartReorganizerEnabled}
                  onChange={(e) => setIsSmartReorganizerEnabled(e.target.checked)}
                  className="w-3.5 h-3.5 rounded text-amber-500 focus:ring-amber-500 bg-stone-900 border-stone-800 cursor-pointer"
                />
                <label htmlFor="smart-reorganizer-chk" className="text-[10px] font-mono text-stone-550 uppercase cursor-pointer select-none">
                  {language === 'fr' ? 'Organiseur intelligent' : 'Smart Reorganizer'}
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Ticker footer */}
        <footer className="h-10 bg-stone-900/40 border-t border-stone-900 flex items-center overflow-hidden z-10 -mx-6 -mb-8 px-6 relative shrink-0">
          <div className="absolute left-0 top-0 bottom-0 bg-stone-950 px-4 flex items-center gap-1.5 z-20 border-r border-stone-900">
            <Flame className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
            <span className="text-[9px] font-black uppercase text-amber-500 tracking-wider font-mono">
              {language === 'fr' ? 'DIFFUSION COOP :' : 'BROADCAST :'}
            </span>
          </div>
          
          <div className="flex-grow overflow-hidden flex items-center relative h-full pl-36">
            <div className="animate-marquee whitespace-nowrap flex gap-16 font-chalk text-base text-stone-300 font-bold uppercase select-text">
              <span>{settings.featuredMessage || "Bienvenue au Marché de Susie ! Produits sains, locaux et authentiques de notre région."}</span>
              <span className="text-amber-500/50">•</span>
              <span>{language === 'fr' ? "MERCI DE SOUTENIR NOTRE COOPÉRATIVE DE CUEILLETTE LOCALE ET AGRICOLE !" : "THANK YOU FOR SUPPORTING COOP AGRICULTURE!"}</span>
              <span className="text-amber-500/50">•</span>
              <span>{settings.featuredMessage || "Bienvenue au Marché de Susie ! Produits sains, locaux et authentiques de notre région."}</span>
            </div>
          </div>

          <style dangerouslySetInnerHTML={{__html: `
            @keyframes marquee {
              0% { transform: translateX(0%); }
              100% { transform: translateX(-50%); }
            }
            .animate-marquee {
              display: inline-block;
              animation: marquee 25s linear infinite;
            }
          `}} />
        </footer>
      </div>

      {/* Interactive Details Modal Pop-up Overlay (Holographic Modal Popup) */}
      <AnimatePresence>
        {selectedProduct && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/85 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-stone-900 border border-stone-850 rounded-3xl p-6 max-w-2xl w-full shadow-2xl relative space-y-5 flex flex-col justify-between"
            >
              {/* Close Button */}
              <button 
                onClick={() => setSelectedProduct(null)}
                className="absolute top-4 right-4 p-1.5 bg-stone-950 text-stone-400 hover:text-stone-100 border border-stone-850 rounded-full transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>

              {/* Modal Content */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                
                {/* Column 1: Image & Basic properties */}
                <div className="space-y-4">
                  <div className="w-full h-44 rounded-2xl overflow-hidden bg-stone-950 border border-stone-900 relative">
                    <img 
                      src={selectedProduct.imageUrl || getProductPresetImage(selectedProduct.category, selectedProduct.nameFr)} 
                      alt={selectedProduct.nameFr} 
                      className="w-full h-full object-cover" 
                    />
                    <span className="absolute top-2 left-2 bg-stone-900/80 backdrop-blur-sm text-amber-400 text-[8px] font-black px-2 py-0.5 rounded font-mono uppercase">
                      {selectedProduct.category}
                    </span>
                  </div>

                  <div className="text-left space-y-1">
                    <h4 className="font-chalk text-2xl text-stone-100 font-bold">
                      {getProductName(selectedProduct)}
                    </h4>
                    <p className="text-[10px] text-stone-400 font-mono italic">
                      {language === 'fr' ? 'Format standard : ' : 'Standard unit: '}
                      {getProductUnit(selectedProduct)}
                    </p>
                    <p className="text-xs text-stone-300 font-chalk leading-relaxed pt-1">
                      {selectedProduct.descriptionFr || "Produit de qualité supérieure cueilli ou préparé avec soin."}
                    </p>
                  </div>
                </div>

                {/* Column 2: Nutrition SVG Radar Chart & Cash Register Stats */}
                <div className="space-y-4">
                  {/* Part A: Fiche Nutritionnelle */}
                  <div className="space-y-3 bg-stone-950/45 p-4 border border-stone-850 rounded-2xl text-center">
                    <h5 className="font-display font-extrabold text-[10px] text-stone-400 uppercase tracking-widest flex items-center justify-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-500/10" strokeWidth={2.5} />
                      <span>FICHE NUTRITIONNELLE DYNAMIQUE</span>
                    </h5>
                    
                    {/* Render our custom SVG radar chart */}
                    <ProductRadarChart productId={selectedProduct.id} productName={selectedProduct.nameFr} />

                    <div className="flex items-center justify-center gap-4 text-[8px] font-mono uppercase text-stone-500">
                      <div className="flex items-center gap-1">
                        <div className="w-2.5 h-1 bg-amber-500" />
                        <span>Produit</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-1 border-t border-blue-500 border-dashed" />
                        <span>Besoin Quotidien</span>
                      </div>
                    </div>
                  </div>

                  {/* Part B: Secret Cash Register Stats (Performance Caisse) */}
                  {(() => {
                    const idNum = parseInt(selectedProduct.id) || 1;
                    const popularityScore = 75 + (idNum * 7) % 23;
                    const unitsSold = 100 + (idNum * 24) % 150;
                    const wasteRate = (1.5 + (idNum * 0.7) % 3.5).toFixed(1);
                    const popularityLabel = popularityScore > 90 ? 'Très Élevée' : popularityScore > 80 ? 'Élevée' : 'Modérée';
                    
                    return (
                      <div className="bg-stone-950/60 p-4 border border-stone-850 rounded-2xl space-y-3 text-[10px] font-mono text-stone-400 text-left">
                        <h5 className="font-display font-extrabold text-[9px] text-amber-500 uppercase tracking-widest flex items-center gap-1.5 border-b border-stone-850 pb-1.5">
                          <Coins className="w-3.5 h-3.5 text-amber-500" />
                          <span>PERFORMANCE CAISSE & COOP (SECRET)</span>
                        </h5>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-0.5">
                            <span className="block text-[8px] text-stone-400 uppercase font-black">Popularité</span>
                            <span className="block text-stone-200 font-bold font-sans">
                              {popularityScore}% ({popularityLabel})
                            </span>
                            <span className="block text-[8px] text-stone-500">{unitsSold} vendus / sem</span>
                          </div>

                          <div className="space-y-0.5">
                            <span className="block text-[8px] text-stone-400 uppercase font-black">Pertes de l'étal</span>
                            <span className="block text-rose-400 font-bold font-sans">
                              {wasteRate}% de perte
                            </span>
                            <span className="block text-[8px] text-stone-500">Moyenne de tri</span>
                          </div>
                        </div>

                        {/* Cost / Overhead visual bar */}
                        <div className="space-y-1.5 pt-2 border-t border-stone-850/60">
                          <div className="flex justify-between text-[8px] text-stone-500">
                            <span>COÛT DE REVIENT: 65%</span>
                            <span>MARGE NETTE: 35%</span>
                          </div>
                          <div className="w-full h-1.5 bg-stone-900 rounded-full overflow-hidden flex">
                            <div className="h-full bg-stone-700" style={{ width: '65%' }} />
                            <div className="h-full bg-emerald-600" style={{ width: '35%' }} />
                          </div>
                        </div>

                        {/* Scanner Target (Barcode + QR Code) */}
                        <div className="flex items-center gap-3 pt-2.5 border-t border-stone-850/60 bg-stone-950/40 p-2 rounded-xl border border-stone-900">
                          <div className="flex-shrink-0 bg-white p-0.5 rounded">
                            <QRCodeSVG 
                              value={`${typeof window !== 'undefined' ? window.location.origin : ''}/pos?barcode=PROD-${selectedProduct.id}`} 
                              size={36} 
                            />
                          </div>
                          <div className="flex-grow flex flex-col justify-center items-center scale-95 overflow-hidden">
                            <Code39Barcode value={`PROD-${selectedProduct.id}`} height={22} width={0.7} showText={true} />
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* Product Specifications details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 border-t border-stone-850 text-left text-xs font-mono">
                <div className="space-y-0.5">
                  <span className="block text-[8px] text-stone-550 uppercase">Provenance</span>
                  <span className="block font-sans text-stone-300 font-bold">Abitibi-Témiscamingue</span>
                </div>
                <div className="space-y-0.5">
                  <span className="block text-[8px] text-stone-550 uppercase">Régulateur</span>
                  <span className="block font-sans text-stone-300 font-bold">{selectedProduct.storageTemp || '15°C - 20°C'}</span>
                </div>
                <div className="space-y-0.5">
                  <span className="block text-[8px] text-stone-550 uppercase">Cycle de vie</span>
                  <span className="block font-sans text-stone-300 font-bold">{selectedProduct.shelfLife || '2-3 semaines'}</span>
                </div>
              </div>

              {/* Footer pricing & save */}
              <div className="flex items-center justify-between pt-3 border-t border-stone-800/80">
                <div className="text-left font-mono">
                  <span className="block text-[8px] font-bold text-stone-550 uppercase leading-none">PRIX COOP RÉAJUSTÉ</span>
                  <span className={`text-3xl font-black ${getChalkColorClass(selectedProduct.category)} mt-1 block`}>
                    {isDiscounted && (
                      <span className="line-through text-stone-550 text-sm mr-2 font-normal">
                        ${selectedProduct.price.toFixed(2)}
                      </span>
                    )}
                    ${getAdjustedPrice(selectedProduct.price).toFixed(2)}
                    <span className="text-xs text-stone-450 font-normal"> CAD</span>
                  </span>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={(e) => toggleSaveItem(selectedProduct.id, e)}
                    className={`flex items-center gap-1 px-4 py-2 border rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      savedItems.includes(selectedProduct.id)
                        ? 'bg-amber-500/10 border-amber-500/40 text-amber-400 font-black'
                        : 'bg-stone-950 border-stone-850 hover:bg-stone-900 text-stone-300'
                    }`}
                  >
                    <Bookmark size={14} className={savedItems.includes(selectedProduct.id) ? 'fill-current' : ''} />
                    <span>{savedItems.includes(selectedProduct.id) ? 'Favori' : 'Ajouter favori'}</span>
                  </button>
                  <button 
                    onClick={() => setSelectedProduct(null)}
                    className="px-5 py-2 bg-stone-950 hover:bg-stone-900 border border-stone-850 rounded-xl text-xs font-bold transition-colors cursor-pointer text-stone-300"
                  >
                    {language === 'fr' ? 'Fermer' : 'Close'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
