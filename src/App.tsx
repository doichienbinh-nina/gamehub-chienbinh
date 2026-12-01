import React, { useState, useEffect } from 'react';
import { GameItem, Question, SubjectId, AchievementBadge } from './types/game';
import { INITIAL_GAMES, INITIAL_QUESTIONS } from './data/gamesData';
import {
  ACHIEVEMENT_BADGES,
  loadUnlockedBadges,
  saveUnlockedBadges,
} from './data/badgesData';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { BadgesShowcase } from './components/BadgesShowcase';
import { FireworksCelebration } from './components/FireworksCelebration';
import { HomeView } from './views/HomeView';
import { LibraryView } from './views/LibraryView';
import { GameDetailView } from './views/GameDetailView';
import { PlayGameView } from './views/PlayGameView';
import { AdminView } from './views/AdminView';
import { AboutView } from './views/AboutView';
import { AdminLoginGate } from './components/AdminLoginGate';
import { isAdminAuthenticated, logoutAdmin } from './utils/adminAuth';
import { playClickSound, playVictorySound } from './utils/audio';

export default function App() {
  // Navigation state
  const [currentView, setCurrentView] = useState<
    'home' | 'library' | 'detail' | 'play' | 'admin' | 'about'
  >('home');
  const [selectedGame, setSelectedGame] = useState<GameItem | null>(null);

  // Admin authentication state (Only bachsuong2712@gmail.com has access)
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(isAdminAuthenticated());

  // Selected grade, subject, topic & difficulty when launching a game
  const [playGrade, setPlayGrade] = useState<number | null>(null);
  const [playSubject, setPlaySubject] = useState<SubjectId | null>(null);
  const [playTopic, setPlayTopic] = useState<string | null>(null);
  const [playDifficulty, setPlayDifficulty] = useState<'all' | 'easy' | 'medium' | 'hard' | null>(null);

  // Filter state passed from Home to Library
  const [selectedGrade, setSelectedGrade] = useState<number | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Modal state for Achievement Badges
  const [showBadgesModal, setShowBadgesModal] = useState(false);

  // LocalStorage persisted Achievement Badges
  const [unlockedBadges, setUnlockedBadges] = useState<Record<string, string>>(() =>
    loadUnlockedBadges()
  );

  // Local storage persisted favorites
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('gamehub_favorites');
      return saved ? JSON.parse(saved) : ['g01', 'g04'];
    } catch {
      return ['g01', 'g04'];
    }
  });

  // Local storage persisted custom games (v8 with Toán 2, Tin học 3, Tiếng Anh 4, Lịch sử & Địa lí 4)
  const [games, setGames] = useState<GameItem[]>(() => {
    try {
      localStorage.removeItem('gamehub_games_v6');
      localStorage.removeItem('gamehub_games_v7');
      const saved = localStorage.getItem('gamehub_games_v8');
      return saved ? JSON.parse(saved) : INITIAL_GAMES;
    } catch {
      return INITIAL_GAMES;
    }
  });

  // Local storage persisted questions (v4 with 1,105 standardized questions including Toán 2)
  const [questions, setQuestions] = useState<Question[]>(() => {
    try {
      localStorage.removeItem('gamehub_questions_v2');
      localStorage.removeItem('gamehub_questions_v3');
      const saved = localStorage.getItem('gamehub_questions_v4');
      return saved ? JSON.parse(saved) : INITIAL_QUESTIONS;
    } catch {
      return INITIAL_QUESTIONS;
    }
  });

  // Save favorites
  useEffect(() => {
    try {
      localStorage.setItem('gamehub_favorites', JSON.stringify(favorites));
    } catch {
      // ignore
    }
  }, [favorites]);

  // Newly unlocked badge celebration fireworks
  const [unlockedBadgeCelebration, setUnlockedBadgeCelebration] = useState<AchievementBadge | null>(null);
  const [badgeFireworksKey, setBadgeFireworksKey] = useState<number>(0);

  // Handle unlocking new badges and persisting to LocalStorage
  const handleUnlockBadges = (newlyUnlocked: AchievementBadge[]) => {
    if (newlyUnlocked.length === 0) return;
    setUnlockedBadgeCelebration(newlyUnlocked[0]);
    setBadgeFireworksKey((prev) => prev + 1);
    playVictorySound();
    setUnlockedBadges((prev) => {
      const next = { ...prev };
      newlyUnlocked.forEach((b) => {
        if (b.unlockedAt) {
          next[b.id] = b.unlockedAt;
        }
      });
      saveUnlockedBadges(next);
      return next;
    });
  };

  // Save games
  const handleUpdateGames = (updated: GameItem[]) => {
    setGames(updated);
    if (selectedGame) {
      const refreshed = updated.find((g) => g.id === selectedGame.id);
      if (refreshed) setSelectedGame(refreshed);
    }
    try {
      localStorage.setItem('gamehub_games_v8', JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  // Save questions
  const handleUpdateQuestions = (updated: Question[]) => {
    setQuestions(updated);
    try {
      localStorage.setItem('gamehub_questions_v4', JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  // Toggle favorite
  const handleToggleFavorite = (gameId: string) => {
    setFavorites((prev) =>
      prev.includes(gameId) ? prev.filter((id) => id !== gameId) : [...prev, gameId]
    );
  };

  // Navigation router
  const handleNavigate = (view: string, params?: Record<string, string | number>) => {
    playClickSound();
    if (params) {
      if (params.grade !== undefined) setSelectedGrade(params.grade as number);
      if (params.subject !== undefined) setSelectedSubject(params.subject as SubjectId);
      if (params.search !== undefined) setSearchQuery(params.search as string);
    }
    setCurrentView(view as any);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Start Playing Game with optional chosen grade, subject, topic & difficulty
  const handlePlayGame = (
    game: GameItem,
    chosenGrade?: number | null,
    chosenSubject?: SubjectId | null,
    chosenTopic?: string | null,
    chosenDifficulty?: 'all' | 'easy' | 'medium' | 'hard' | null
  ) => {
    setSelectedGame(game);
    setPlayGrade(chosenGrade !== undefined ? chosenGrade : selectedGrade);
    setPlaySubject(chosenSubject !== undefined ? chosenSubject : selectedSubject);
    setPlayTopic(chosenTopic !== undefined ? chosenTopic : null);
    setPlayDifficulty(chosenDifficulty !== undefined ? chosenDifficulty : null);
    setCurrentView('play');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // View Game Details
  const handleViewDetails = (game: GameItem) => {
    setSelectedGame(game);
    setCurrentView('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Search from Hero
  const handleSearchFromHome = (query: string) => {
    setSearchQuery(query);
    setCurrentView('library');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8FF] text-[#213650]">
      {/* Global Navigation Bar */}
      <Navbar
        currentView={currentView}
        onNavigate={handleNavigate}
        favoriteCount={favorites.length}
        unlockedBadgeCount={Object.keys(unlockedBadges).length}
        totalBadgeCount={ACHIEVEMENT_BADGES.length}
        onOpenBadgesModal={() => setShowBadgesModal(true)}
        isAdminLoggedIn={isAdminLoggedIn}
        onAdminLogout={() => {
          logoutAdmin();
          setIsAdminLoggedIn(false);
          if (currentView === 'admin') {
            handleNavigate('home');
          }
        }}
      />

      {/* Achievement Badges Modal */}
      {showBadgesModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="max-w-5xl w-full my-8 animate-scaleUp relative">
            <button
              onClick={() => setShowBadgesModal(false)}
              className="absolute top-4 right-4 z-10 bg-[#183B72] hover:bg-[#287BD6] text-white px-3.5 py-1.5 rounded-xl font-bold text-xs cursor-pointer shadow-md"
            >
              Đóng ✕
            </button>
            <BadgesShowcase
              unlockedBadges={unlockedBadges}
              onExploreGames={() => {
                setShowBadgesModal(false);
                handleNavigate('library');
              }}
            />
          </div>
        </div>
      )}

      {/* Global celebratory fireworks on newly earned achievement badge */}
      {badgeFireworksKey > 0 && (
        <FireworksCelebration
          key={`badge-fireworks-${badgeFireworksKey}`}
          badgeTitle={unlockedBadgeCelebration?.title}
          isPerfect={true}
        />
      )}

      {/* Main Content Area */}
      <main className="flex-1">
        {currentView === 'home' && (
          <HomeView
            games={games.filter((g) => g.published)}
            selectedGrade={selectedGrade}
            onSelectGrade={setSelectedGrade}
            selectedSubject={selectedSubject}
            onSelectSubject={setSelectedSubject}
            onPlayGame={(g) => handlePlayGame(g, selectedGrade, selectedSubject)}
            onViewDetails={handleViewDetails}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onSearch={handleSearchFromHome}
            onNavigate={handleNavigate}
            unlockedBadges={unlockedBadges}
          />
        )}

        {currentView === 'library' && (
          <LibraryView
            games={games.filter((g) => g.published)}
            initialSearch={searchQuery}
            initialGrade={selectedGrade}
            initialSubject={selectedSubject}
            onPlayGame={(g) => handlePlayGame(g, selectedGrade, selectedSubject)}
            onViewDetails={handleViewDetails}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
          />
        )}

        {currentView === 'detail' && selectedGame && (
          <GameDetailView
            game={selectedGame}
            allGames={games.filter((g) => g.published)}
            questions={questions}
            onPlay={handlePlayGame}
            onBackToLibrary={() => handleNavigate('library')}
            onViewDetails={handleViewDetails}
            isFavorite={favorites.includes(selectedGame.id)}
            onToggleFavorite={handleToggleFavorite}
          />
        )}

        {currentView === 'play' && selectedGame && (
          <PlayGameView
            game={selectedGame}
            questionsBank={questions}
            initialGrade={playGrade}
            initialSubject={playSubject}
            initialTopic={playTopic}
            initialDifficulty={playDifficulty}
            unlockedBadges={unlockedBadges}
            onUnlockBadges={handleUnlockBadges}
            onBackToDetail={() => handleViewDetails(selectedGame)}
            onExploreMore={() => handleNavigate('library')}
          />
        )}

        {currentView === 'admin' && (
          isAdminLoggedIn ? (
            <AdminView
              games={games}
              questions={questions}
              onUpdateGames={handleUpdateGames}
              onUpdateQuestions={handleUpdateQuestions}
              onPlayGame={(g) => handlePlayGame(g)}
              onLogout={() => {
                logoutAdmin();
                setIsAdminLoggedIn(false);
                handleNavigate('home');
              }}
            />
          ) : (
            <AdminLoginGate
              onLoginSuccess={() => setIsAdminLoggedIn(true)}
              onBackToHome={() => handleNavigate('home')}
            />
          )
        )}

        {currentView === 'about' && (
          <AboutView
            onExplore={() => handleNavigate('library')}
            onTeacherAdmin={() => handleNavigate('admin')}
          />
        )}
      </main>

      {/* Global Footer */}
      {currentView !== 'play' && <Footer onNavigate={handleNavigate} />}
    </div>
  );
}
