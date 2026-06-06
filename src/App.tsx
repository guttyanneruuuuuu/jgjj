import { useState } from 'react';
import { useGameSave } from './hooks/useGameSave';
import { HEROES_BY_ID, DEFAULT_HERO_ID } from './data/heroes';
import { MainMenu } from './components/MainMenu';
import { GameScreen } from './components/GameScreen';
import { GachaScreen } from './components/GachaScreen';
import { CollectionScreen } from './components/CollectionScreen';
import { TutorialModal } from './components/TutorialModal';
import type { HeroDef } from './types';

type Screen = 'menu' | 'game' | 'gacha' | 'collection';

function App() {
  const [screen, setScreen] = useState<Screen>('menu');
  const [gameKey, setGameKey] = useState(0);
  const {
    save,
    update,
    addHero,
    selectHero,
    updateHighScore,
    claimDailyBonus,
    canClaimDaily,
    markTutorialSeen,
  } = useGameSave();

  const selectedHero = HEROES_BY_ID[save.selectedHeroId] ?? HEROES_BY_ID[DEFAULT_HERO_ID];

  const handleGameExit = (result: { score: number; coins: number; pops: number }) => {
    update(prev => ({
      ...prev,
      coins: prev.coins + result.coins,
      totalPops: prev.totalPops + result.pops,
      highScore: Math.max(prev.highScore, result.score),
    }));
    updateHighScore(result.score);
    setScreen('menu');
  };

  const handlePullResult = (results: HeroDef[], cost: { coins: number; gems: number }) => {
    update(prev => {
      const newOwned = { ...prev.ownedHeroes };
      for (const h of results) {
        newOwned[h.id] = (newOwned[h.id] ?? 0) + 1;
      }
      return {
        ...prev,
        coins: prev.coins - cost.coins,
        gems: prev.gems - cost.gems,
        ownedHeroes: newOwned,
      };
    });
    void addHero; // 未使用警告抑制 (将来用)
  };

  return (
    <div className="w-full h-full min-h-screen">
      {!save.tutorialSeen && <TutorialModal onClose={markTutorialSeen} />}

      {screen === 'menu' && (
        <MainMenu
          save={save}
          onStart={() => setScreen('game')}
          onGoGacha={() => setScreen('gacha')}
          onGoCollection={() => setScreen('collection')}
          onClaimDaily={claimDailyBonus}
          canClaimDaily={canClaimDaily}
        />
      )}
      {screen === 'game' && (
        <GameScreen
          key={gameKey}
          hero={selectedHero}
          onExit={handleGameExit}
          onRetry={() => {
            setGameKey(k => k + 1);
            setScreen('game');
          }}
        />
      )}
      {screen === 'gacha' && (
        <GachaScreen
          save={save}
          onPullResult={handlePullResult}
          onBack={() => setScreen('menu')}
        />
      )}
      {screen === 'collection' && (
        <CollectionScreen
          save={save}
          onSelectHero={(id) => selectHero(id)}
          onBack={() => setScreen('menu')}
        />
      )}
    </div>
  );
}

export default App;
