import { useEffect, useRef, useState } from 'react';
import type { HeroDef } from '../types';

interface Props {
  hero: HeroDef;
  onExit: (result: { score: number; coins: number; pops: number }) => void;
  onRetry?: () => void;
}

interface Bubble {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  hp: number;
  maxHp: number;
  color: string;
  isCoin?: boolean;
  isBomb?: boolean;
}

interface Bullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  power: number;
  pierce: boolean;
  hits: Set<Bubble>;
  color: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface CoinPickup {
  x: number;
  y: number;
  vy: number;
  life: number;
}

const GAME_W = 400;
const GAME_H = 640;
const PLAYER_Y = GAME_H - 80;
const PLAYER_R = 28;

const BUBBLE_COLORS = ['#FF8A80', '#FFD66B', '#A5E6B8', '#A8DCFF', '#C9B6FF', '#FFB4D8'];

export function GameScreen({ hero, onExit, onRetry }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [combo, setCombo] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [finalStats, setFinalStats] = useState<{ score: number; coins: number; pops: number } | null>(null);
  const [paused, setPaused] = useState(false);

  // mutable refs for game state (avoid re-render on every frame)
  const stateRef = useRef({
    playerX: GAME_W / 2,
    targetX: GAME_W / 2,
    bubbles: [] as Bubble[],
    bullets: [] as Bullet[],
    particles: [] as Particle[],
    coinPickups: [] as CoinPickup[],
    lastFire: 0,
    lastSpawn: 0,
    spawnInterval: 1200,
    elapsed: 0,
    score: 0,
    coins: 0,
    pops: 0,
    combo: 0,
    comboTimer: 0,
    lives: 3,
    running: true,
    paused: false,
  });

  // ハイDPI対応
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = GAME_W * dpr;
    canvas.height = GAME_H * dpr;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.scale(dpr, dpr);
  }, []);

  // 入力 (タッチ/マウス)
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const onPointer = (clientX: number) => {
      const rect = container.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * GAME_W;
      stateRef.current.targetX = Math.max(PLAYER_R, Math.min(GAME_W - PLAYER_R, x));
    };

    const onMouseMove = (e: MouseEvent) => onPointer(e.clientX);
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        onPointer(e.touches[0].clientX);
        e.preventDefault();
      }
    };
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) onPointer(e.touches[0].clientX);
    };

    container.addEventListener('mousemove', onMouseMove);
    container.addEventListener('touchmove', onTouchMove, { passive: false });
    container.addEventListener('touchstart', onTouchStart, { passive: true });
    return () => {
      container.removeEventListener('mousemove', onMouseMove);
      container.removeEventListener('touchmove', onTouchMove);
      container.removeEventListener('touchstart', onTouchStart);
    };
  }, []);

  // メインゲームループ
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();

    const spawnBubble = () => {
      const s = stateRef.current;
      const isCoin = Math.random() < 0.08;
      const isBomb = !isCoin && Math.random() < 0.05;
      const r = isCoin ? 16 : isBomb ? 22 : 18 + Math.random() * 14;
      const baseSpeed = 0.8 + Math.min(s.elapsed / 30000, 1.5);
      const hp = isCoin ? 1 : isBomb ? 1 : Math.max(1, Math.floor(r / 12));
      s.bubbles.push({
        x: r + Math.random() * (GAME_W - r * 2),
        y: -r,
        r,
        vy: baseSpeed + Math.random() * 0.6,
        vx: (Math.random() - 0.5) * 0.6,
        hp,
        maxHp: hp,
        color: isCoin ? '#FFD66B' : isBomb ? '#374151' : BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)],
        isCoin,
        isBomb,
      });
    };

    const fire = () => {
      const s = stateRef.current;
      const multi = hero.multiShot ?? 1;
      const spread = hero.spread ?? 0;
      const baseAngle = -Math.PI / 2; // 上向き
      for (let i = 0; i < multi; i++) {
        const offset = multi === 1 ? 0 : ((i - (multi - 1) / 2) * spread * Math.PI) / 180;
        const angle = baseAngle + offset;
        s.bullets.push({
          x: s.playerX,
          y: PLAYER_Y - PLAYER_R,
          vx: Math.cos(angle) * hero.bulletSpeed,
          vy: Math.sin(angle) * hero.bulletSpeed,
          power: hero.power,
          pierce: !!hero.pierce,
          hits: new Set(),
          color: hero.bulletColor,
        });
      }
    };

    const emitParticles = (x: number, y: number, color: string, count = 8) => {
      const s = stateRef.current;
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 1 + Math.random() * 3;
        s.particles.push({
          x, y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 30,
          maxLife: 30,
          color,
          size: 2 + Math.random() * 3,
        });
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(50, now - lastTime);
      lastTime = now;
      const s = stateRef.current;

      if (!s.running) return;
      if (s.paused) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      s.elapsed += dt;

      // プレイヤー位置を補間
      s.playerX += (s.targetX - s.playerX) * 0.25;

      // スポーン
      s.lastSpawn += dt;
      const dynamicInterval = Math.max(380, s.spawnInterval - s.elapsed / 80);
      if (s.lastSpawn > dynamicInterval) {
        s.lastSpawn = 0;
        spawnBubble();
      }

      // 発射
      s.lastFire += dt;
      const fireInterval = 1000 / hero.fireRate;
      if (s.lastFire > fireInterval) {
        s.lastFire = 0;
        fire();
      }

      // コンボタイマー
      if (s.comboTimer > 0) {
        s.comboTimer -= dt;
        if (s.comboTimer <= 0) {
          s.combo = 0;
          setCombo(0);
        }
      }

      // 更新: 弾
      for (const b of s.bullets) {
        b.x += b.vx;
        b.y += b.vy;
      }
      s.bullets = s.bullets.filter(b => b.y > -10 && b.y < GAME_H + 10 && b.x > -10 && b.x < GAME_W + 10);

      // 更新: バブル
      for (const bub of s.bubbles) {
        bub.y += bub.vy;
        bub.x += bub.vx;
        if (bub.x < bub.r || bub.x > GAME_W - bub.r) bub.vx *= -1;
      }

      // 衝突判定: 弾 x バブル
      for (const bul of s.bullets) {
        for (const bub of s.bubbles) {
          if (bub.hp <= 0) continue;
          if (!bul.pierce && bul.hits.size > 0) continue;
          if (bul.hits.has(bub)) continue;
          const dx = bul.x - bub.x;
          const dy = bul.y - bub.y;
          const dr = bub.r + 4;
          if (dx * dx + dy * dy < dr * dr) {
            bub.hp -= bul.power;
            bul.hits.add(bub);
            emitParticles(bul.x, bul.y, bub.color, 4);
            if (!bul.pierce) {
              bul.y = -100; // 消す
            }
            if (bub.hp <= 0) {
              // 撃破
              if (bub.isBomb) {
                // 爆弾は周囲爆破
                emitParticles(bub.x, bub.y, '#FF6F00', 24);
                for (const other of s.bubbles) {
                  if (other === bub || other.hp <= 0) continue;
                  const ddx = other.x - bub.x;
                  const ddy = other.y - bub.y;
                  if (ddx * ddx + ddy * ddy < 80 * 80) {
                    other.hp = 0;
                    emitParticles(other.x, other.y, other.color, 8);
                    s.score += 5;
                    s.pops += 1;
                  }
                }
                s.score += 10;
              } else if (bub.isCoin) {
                s.coinPickups.push({ x: bub.x, y: bub.y, vy: -1, life: 60 });
                s.coins += 5;
                s.score += 3;
              } else {
                emitParticles(bub.x, bub.y, bub.color, 10);
                s.combo += 1;
                s.comboTimer = 1500;
                const base = bub.maxHp * 2;
                s.score += base + Math.floor(s.combo / 3);
                s.coins += 1;
                s.pops += 1;
                setCombo(s.combo);
              }
              setScore(s.score);
            }
          }
        }
      }

      // バブル整理 (hp<=0 か 画面下到達)
      const reachedBottom: Bubble[] = [];
      s.bubbles = s.bubbles.filter(b => {
        if (b.hp <= 0) return false;
        if (b.y - b.r > GAME_H) {
          if (!b.isBomb && !b.isCoin) reachedBottom.push(b);
          return false;
        }
        return true;
      });

      if (reachedBottom.length > 0) {
        s.lives -= reachedBottom.length;
        s.combo = 0;
        s.comboTimer = 0;
        setCombo(0);
        setLives(s.lives);
        if (s.lives <= 0) {
          s.running = false;
          const final = { score: s.score, coins: s.coins, pops: s.pops };
          setFinalStats(final);
          setIsGameOver(true);
        }
      }

      // パーティクル
      for (const p of s.particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.1;
        p.life -= 1;
      }
      s.particles = s.particles.filter(p => p.life > 0);

      // コインピックアップ
      for (const c of s.coinPickups) {
        c.y += c.vy;
        c.life -= 1;
      }
      s.coinPickups = s.coinPickups.filter(c => c.life > 0);

      // 描画
      draw(ctx, s);

      rafId = requestAnimationFrame(tick);
    };

    const draw = (ctx: CanvasRenderingContext2D, s: typeof stateRef.current) => {
      // 背景: 空のグラデ
      const grad = ctx.createLinearGradient(0, 0, 0, GAME_H);
      grad.addColorStop(0, '#BEE7FF');
      grad.addColorStop(1, '#FFF4D6');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, GAME_W, GAME_H);

      // 雲の装飾
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      for (let i = 0; i < 3; i++) {
        const cy = ((s.elapsed / 50 + i * 200) % (GAME_H + 100)) - 50;
        const cx = 80 + i * 130;
        ctx.beginPath();
        ctx.arc(cx, cy, 18, 0, Math.PI * 2);
        ctx.arc(cx + 20, cy + 5, 22, 0, Math.PI * 2);
        ctx.arc(cx + 40, cy, 18, 0, Math.PI * 2);
        ctx.fill();
      }

      // バブル描画
      for (const b of s.bubbles) {
        if (b.isBomb) {
          ctx.fillStyle = '#374151';
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fill();
          // 火花
          ctx.fillStyle = '#FBBF24';
          ctx.font = `${b.r}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('💣', b.x, b.y);
        } else if (b.isCoin) {
          ctx.fillStyle = '#FFD66B';
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#F59E0B';
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.fillStyle = '#F59E0B';
          ctx.font = `bold ${b.r}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('¢', b.x, b.y);
        } else {
          // 普通のバブル
          ctx.fillStyle = b.color;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fill();
          // ハイライト
          ctx.fillStyle = 'rgba(255,255,255,0.5)';
          ctx.beginPath();
          ctx.arc(b.x - b.r / 3, b.y - b.r / 3, b.r / 3, 0, Math.PI * 2);
          ctx.fill();
          // 顔
          if (b.r > 18) {
            ctx.fillStyle = '#3b3a36';
            ctx.beginPath();
            ctx.arc(b.x - b.r / 3, b.y, 2, 0, Math.PI * 2);
            ctx.arc(b.x + b.r / 3, b.y, 2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // パーティクル
      for (const p of s.particles) {
        const alpha = p.life / p.maxLife;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // コインピックアップ
      for (const c of s.coinPickups) {
        const alpha = c.life / 60;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#F59E0B';
        ctx.font = 'bold 18px "Baloo 2"';
        ctx.textAlign = 'center';
        ctx.fillText('+5¢', c.x, c.y);
      }
      ctx.globalAlpha = 1;

      // 弾
      for (const b of s.bullets) {
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.7)';
        ctx.beginPath();
        ctx.arc(b.x - 1.5, b.y - 1.5, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      // プレイヤー (ヒーロー)
      // 影
      ctx.fillStyle = 'rgba(0,0,0,0.15)';
      ctx.beginPath();
      ctx.ellipse(s.playerX, PLAYER_Y + PLAYER_R + 6, PLAYER_R * 0.8, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      // 本体
      ctx.fillStyle = hero.color;
      ctx.beginPath();
      ctx.arc(s.playerX, PLAYER_Y, PLAYER_R, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = hero.accent;
      ctx.lineWidth = 3;
      ctx.stroke();
      // 顔 (emoji)
      ctx.font = `${PLAYER_R * 1.4}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(hero.emoji, s.playerX, PLAYER_Y);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [hero]);

  // pause反映
  useEffect(() => {
    stateRef.current.paused = paused;
  }, [paused]);

  const handleFinish = () => {
    if (finalStats) onExit(finalStats);
  };

  const handleRetry = () => {
    if (finalStats) {
      onExit(finalStats);
      // 親側で同じゲーム画面に再遷移してもらう
      if (onRetry) setTimeout(onRetry, 0);
    }
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-start p-2 bg-gradient-to-b from-sky-soft to-cream">
      {/* HUD */}
      <div className="w-full max-w-md flex justify-between items-center mb-2 px-2">
        <div className="flex gap-2 items-center">
          <div className="bg-white/80 rounded-full px-3 py-1 font-bold text-sm card-shadow">
            ❤️ <span className="text-coral">{lives}</span>
          </div>
          <div className="bg-white/80 rounded-full px-3 py-1 font-bold text-sm card-shadow">
            🏆 <span className="text-orange-600">{score}</span>
          </div>
          {combo >= 3 && (
            <div className="bg-coral text-white rounded-full px-3 py-1 font-bold text-sm animate-pop">
              🔥 {combo}コンボ
            </div>
          )}
        </div>
        <button
          onClick={() => setPaused(p => !p)}
          className="bg-white/80 hover:bg-white rounded-full w-9 h-9 flex items-center justify-center font-bold card-shadow btn-pop"
          aria-label="一時停止"
        >
          {paused ? '▶' : '⏸'}
        </button>
      </div>

      {/* Canvas */}
      <div
        ref={containerRef}
        className="relative w-full max-w-md no-scroll rounded-2xl overflow-hidden card-shadow"
        style={{ aspectRatio: `${GAME_W} / ${GAME_H}` }}
      >
        <canvas ref={canvasRef} className="block w-full h-full" />

        {/* ポーズ画面 */}
        {paused && !isGameOver && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center gap-4">
            <h2 className="text-3xl font-extrabold text-orange-600">⏸ 一時停止</h2>
            <button
              onClick={() => setPaused(false)}
              className="bg-mint hover:bg-green-400 text-white font-bold px-6 py-3 rounded-2xl card-shadow btn-pop"
            >
              ▶ つづける
            </button>
            <button
              onClick={() => {
                stateRef.current.running = false;
                const s = stateRef.current;
                const final = { score: s.score, coins: s.coins, pops: s.pops };
                setFinalStats(final);
                setIsGameOver(true);
              }}
              className="bg-white/90 hover:bg-white text-coral font-bold px-6 py-2 rounded-2xl card-shadow btn-pop"
            >
              やめる
            </button>
          </div>
        )}

        {/* ゲームオーバー画面 */}
        {isGameOver && finalStats && (
          <div className="absolute inset-0 bg-white/90 backdrop-blur flex flex-col items-center justify-center gap-3 p-6">
            <h2 className="text-4xl font-extrabold text-coral">ゲームオーバー</h2>
            <div className="bg-cream rounded-2xl p-5 w-full max-w-xs space-y-2 text-center card-shadow">
              <div className="text-2xl">🏆 スコア: <span className="font-extrabold text-orange-600">{finalStats.score}</span></div>
              <div className="text-lg">🫧 撃破: <span className="font-bold">{finalStats.pops}</span></div>
              <div className="text-lg">💰 獲得コイン: <span className="font-bold text-yellow-600">+{finalStats.coins}</span></div>
            </div>
            <div className="flex gap-3">
              {onRetry && (
                <button
                  onClick={handleRetry}
                  className="bg-mint hover:bg-green-400 text-white font-extrabold text-lg px-6 py-3 rounded-2xl card-shadow btn-pop"
                >
                  🔄 もう一度
                </button>
              )}
              <button
                onClick={handleFinish}
                className="bg-sunny hover:bg-yellow-400 text-orange-800 font-extrabold text-lg px-6 py-3 rounded-2xl card-shadow btn-pop"
              >
                🏠 メニュー
              </button>
            </div>
          </div>
        )}
      </div>

      <p className="text-xs text-gray-500 mt-2">📱 ドラッグで移動 / 自動で発射！</p>
    </div>
  );
}
