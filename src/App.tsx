/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * YACHAY OFFLINE - Plataforma de Juegos Educativos IB & COAR
 * Desarrollado para estudiantes de educación secundaria de COAR Apurímac, Perú.
 * Arquitectura Offline-First (PWA, Service Worker, LocalStorage, Web Audio API)
 * integrada con Firebase Auth (validación obligatoria de cuenta) y Firestore.
 */

import React, { useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged, signOut, User as FirebaseUser } from 'firebase/auth';
import { auth } from './firebase';
import { ViewMode, GameDefinition, Category, Difficulty, UserProfile, GameId, IBSubjectId, GameCompletionMeta } from './types';
import { GAMES_CATALOG, isGameAvailableForSubject } from './data/constants';
import {
  createDefaultProfile,
  saveUserProfile,
  recordGameCompletion,
  evaluateLeaderboardRankBadges,
  resetAllUserProgress,
} from './utils/storage';
import {
  loadOrCreateFirestoreProfile,
  syncProfileSettingsToFirestore,
  syncGameProgressToFirestore,
  fetchServerLeaderboard,
  mergeLeaderboardEntries,
} from './utils/firestoreSync';
import { playAudioEffect } from './utils/audio';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { DashboardView } from './components/views/DashboardView';
import { ProgressView } from './components/views/ProgressView';
import { RankingView } from './components/views/RankingView';
import { BadgesView } from './components/views/BadgesView';
import { SettingsView } from './components/views/SettingsView';
import { GameModal } from './components/games/GameModal';
import { AchievementToast } from './components/common/AchievementToast';
import { AuthGate } from './components/auth/AuthGate';
import { EducationalBackground } from './components/common/EducationalBackground';
import { AssistantView } from './components/views/AssistantView';
import { FloatingGeminiChat } from './components/chat/FloatingGeminiChat';

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState<FirebaseUser | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const [userProfile, setUserProfile] = useState<UserProfile>(() => createDefaultProfile());
  const [currentView, setCurrentView] = useState<ViewMode>('juegos');
  const [activeGame, setActiveGame] = useState<GameDefinition | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category>('Todos');
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | 'Todos'>('Todos');
  const [selectedSubject, setSelectedSubject] = useState<IBSubjectId>('todas');
  const [isOpenMobileMenu, setIsOpenMobileMenu] = useState(false);
  const [assistantSessionHint, setAssistantSessionHint] = useState<number | null>(null);
  const [toastNotification, setToastNotification] = useState<{
    badgeId: string | null;
    extraBadgesCount?: number;
    isLevelUp: boolean;
    levelNumber?: number;
  } | null>(null);

  const [emailVerifiedFlag, setEmailVerifiedFlag] = useState(false);

  const hydrateVerifiedUser = useCallback(async (user: FirebaseUser) => {
    setProfileLoading(true);
    try {
      const profile = await loadOrCreateFirestoreProfile(user);
      setUserProfile(profile);
    } catch (err) {
      console.error('Error al cargar perfil:', err);
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      setEmailVerifiedFlag(Boolean(user?.emailVerified));
      if (user && user.emailVerified) {
        await hydrateVerifiedUser(user);
      }
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, [hydrateVerifiedUser]);

  const handleVerifiedCallback = async () => {
    const freshUser = auth.currentUser;
    if (freshUser) {
      setAuthUser(freshUser);
      setEmailVerifiedFlag(Boolean(freshUser.emailVerified));
      if (freshUser.emailVerified) {
        await hydrateVerifiedUser(freshUser);
      }
    }
  };

  const handleSignOut = async () => {
    setActiveGame(null);
    await signOut(auth);
    setAuthUser(null);
    setEmailVerifiedFlag(false);
    setUserProfile(createDefaultProfile());
  };

  const handleToggleSound = async () => {
    const updated = { ...userProfile, soundEnabled: !userProfile.soundEnabled };
    setUserProfile(updated);
    saveUserProfile(updated, updated.uid);
    playAudioEffect('click', !userProfile.soundEnabled);
    if (updated.uid && navigator.onLine) {
      syncProfileSettingsToFirestore(updated.uid, updated).catch(() => {});
    }
  };

  const handleUpdateProfile = async (updated: UserProfile) => {
    setUserProfile(updated);
    saveUserProfile(updated, updated.uid);
    if (updated.uid && navigator.onLine) {
      syncProfileSettingsToFirestore(updated.uid, updated).catch(() => {});
    }
  };

  const handleLaunchGame = (game: GameDefinition) => {
    playAudioEffect('click', userProfile.soundEnabled);
    setActiveGame(game);
  };

  const handleCloseGame = () => {
    setActiveGame(null);
  };

  const handleGameComplete = (
    gameId: GameId,
    score: number,
    maxScore: number,
    correctCount: number,
    totalCount: number,
    difficulty?: Difficulty,
    summary?: string,
    subjectId?: IBSubjectId,
    meta?: GameCompletionMeta
  ) => {
    const result = recordGameCompletion(
      userProfile,
      gameId,
      GAMES_CATALOG.find((g) => g.id === gameId)?.title || 'Juego',
      score,
      maxScore,
      correctCount,
      totalCount,
      difficulty,
      summary,
      subjectId,
      meta
    );

    setUserProfile(result.updatedProfile);

    if (result.updatedProfile.uid && navigator.onLine) {
      syncGameProgressToFirestore(result.updatedProfile.uid, result.updatedProfile)
        .then(async () => {
          const serverEntries = await fetchServerLeaderboard(result.updatedProfile.uid!);
          const merged = mergeLeaderboardEntries([], serverEntries, result.updatedProfile);
          const activePlayers = merged.filter((e) => e.gamesPlayed > 0 || e.points > 0);
          const myEntry = merged.find((e) => e.isCurrentUser || e.uid === result.updatedProfile.uid);
          if (myEntry) {
            const rankCheck = evaluateLeaderboardRankBadges(
              result.updatedProfile,
              myEntry.rank,
              activePlayers.length
            );
            if (rankCheck) {
              setUserProfile(rankCheck.updatedProfile);
              syncGameProgressToFirestore(
                rankCheck.updatedProfile.uid!,
                rankCheck.updatedProfile
              ).catch(() => {});
              if (rankCheck.newlyUnlockedBadges.length > 0) {
                playAudioEffect('victory', rankCheck.updatedProfile.soundEnabled);
                setToastNotification({
                  badgeId: rankCheck.newlyUnlockedBadges[0],
                  extraBadgesCount: rankCheck.newlyUnlockedBadges.length - 1,
                  isLevelUp: false,
                });
              }
            }
          }
        })
        .catch(() => {});
    }

    if (result.leveledUp) {
      playAudioEffect('levelup', userProfile.soundEnabled);
      setToastNotification({
        badgeId: null,
        extraBadgesCount: result.newlyUnlockedBadges.length,
        isLevelUp: true,
        levelNumber: result.updatedProfile.level,
      });
    } else if (result.newlyUnlockedBadges.length > 0) {
      playAudioEffect('victory', userProfile.soundEnabled);
      setToastNotification({
        badgeId: result.newlyUnlockedBadges[0],
        extraBadgesCount: result.newlyUnlockedBadges.length - 1,
        isLevelUp: false,
      });
    }
  };

  const handleResetProgress = () => {
    const fresh = resetAllUserProgress(userProfile);
    setUserProfile(fresh);
    playAudioEffect('click', fresh.soundEnabled);
    if (fresh.uid && navigator.onLine) {
      syncGameProgressToFirestore(fresh.uid, fresh).catch(() => {});
    }
  };

  if (!authReady || (authUser && emailVerifiedFlag && profileLoading)) {
    return (
      <div className="relative min-h-screen bg-[#EEF6EA] flex items-center justify-center p-4 overflow-x-hidden">
        <EducationalBackground />
        <div className="relative z-10 bg-white/92 backdrop-blur-md rounded-3xl border border-[#DCE8D8] px-8 py-7 shadow-lg text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#063D35] flex items-center justify-center text-[#8FE16B] mx-auto animate-pulse">
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
          </div>
          <p className="text-sm font-bold text-[#063D35]">Cargando YACHAY OFFLINE...</p>
          <p className="text-xs text-[#75817A]">Verificando sesión y recursos educativos</p>
        </div>
      </div>
    );
  }

  if (!authUser || !emailVerifiedFlag) {
    return <AuthGate currentUser={authUser} onVerified={handleVerifiedCallback} />;
  }

  return (
    <div className="relative min-h-screen bg-[#EEF6EA] text-[#192522] flex flex-col md:flex-row antialiased selection:bg-[#8FE16B] selection:text-[#063D35] overflow-x-hidden">
      <EducationalBackground />
      <div className="relative z-20 shrink-0">
        <Sidebar
          currentView={currentView}
          onSelectView={(v) => {
            setCurrentView(v);
            playAudioEffect('click', userProfile.soundEnabled);
            if (v === 'categorias') {
              setTimeout(() => {
                document.getElementById('catalogo-juegos')?.scrollIntoView({ behavior: 'smooth' });
              }, 60);
            }
          }}
          isOpenMobile={isOpenMobileMenu}
          onCloseMobile={() => setIsOpenMobileMenu(false)}
          unlockedBadgesCount={userProfile.unlockedBadgeIds.length}
          onSignOut={handleSignOut}
        />
      </div>

      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        <TopBar
          userProfile={userProfile}
          searchQuery={searchQuery}
          onSearchChange={(q) => {
            setSearchQuery(q);
            if (currentView !== 'inicio' && currentView !== 'juegos' && currentView !== 'categorias') {
              setCurrentView('juegos');
            }
          }}
          onOpenMobileMenu={() => setIsOpenMobileMenu(true)}
          onToggleSound={handleToggleSound}
          onOpenProfile={() => setCurrentView('configuracion')}
        />

        <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto">
          {(currentView === 'inicio' || currentView === 'juegos' || currentView === 'categorias') && (
            <DashboardView
              userProfile={userProfile}
              searchQuery={searchQuery}
              selectedCategory={selectedCategory}
              onSelectCategory={(cat) => {
                setSelectedCategory(cat);
                playAudioEffect('click', userProfile.soundEnabled);
              }}
              selectedDifficulty={selectedDifficulty}
              onSelectDifficulty={(diff) => {
                setSelectedDifficulty(diff);
                playAudioEffect('click', userProfile.soundEnabled);
              }}
              selectedSubject={selectedSubject}
              onSelectSubject={(subj) => {
                setSelectedSubject(subj);
                const hasGamesInCategory = GAMES_CATALOG.some(
                  (g) =>
                    isGameAvailableForSubject(g.id, subj) &&
                    (selectedCategory === 'Todos' || g.category === selectedCategory)
                );
                if (!hasGamesInCategory) {
                  setSelectedCategory('Todos');
                }
                playAudioEffect('click', userProfile.soundEnabled);
              }}
              onLaunchGame={handleLaunchGame}
              onNavigateToProgress={() => setCurrentView('progresos')}
              onOpenAssistant={() => setCurrentView('asistente')}
            />
          )}

          {currentView === 'asistente' && (
            <AssistantView
              selectedSubject={selectedSubject}
              onSelectSubject={setSelectedSubject}
              initialSessionId={assistantSessionHint}
            />
          )}

          {currentView === 'progresos' && <ProgressView userProfile={userProfile} />}

          {currentView === 'ranking' && (
            <RankingView
              userProfile={userProfile}
              onRankBadgesEarned={(updated, newBadges) => {
                setUserProfile(updated);
                if (updated.uid && navigator.onLine) {
                  syncGameProgressToFirestore(updated.uid, updated).catch(() => {});
                }
                if (newBadges.length > 0) {
                  playAudioEffect('victory', updated.soundEnabled);
                  setToastNotification({
                    badgeId: newBadges[0],
                    extraBadgesCount: newBadges.length - 1,
                    isLevelUp: false,
                  });
                }
              }}
            />
          )}

          {currentView === 'logros' && <BadgesView userProfile={userProfile} />}

          {currentView === 'configuracion' && (
            <SettingsView
              userProfile={userProfile}
              onUpdateProfile={handleUpdateProfile}
              onResetProgress={handleResetProgress}
              onToggleSound={handleToggleSound}
              onSignOut={handleSignOut}
            />
          )}
        </main>
      </div>

      {activeGame && (
        <GameModal
          game={activeGame}
          initialSubjectId={selectedSubject}
          initialDifficulty={selectedDifficulty}
          onClose={handleCloseGame}
          onComplete={handleGameComplete}
          soundEnabled={userProfile.soundEnabled}
          onToggleSound={handleToggleSound}
        />
      )}

      {currentView !== 'asistente' && !activeGame && (
        <FloatingGeminiChat
          selectedSubject={selectedSubject}
          onSelectSubject={setSelectedSubject}
          onOpenFullAssistant={(sessId) => {
            setAssistantSessionHint(sessId ?? null);
            setCurrentView('asistente');
          }}
        />
      )}

      {toastNotification && (
        <AchievementToast
          badgeId={toastNotification.badgeId}
          extraBadgesCount={toastNotification.extraBadgesCount}
          isLevelUp={toastNotification.isLevelUp}
          levelNumber={toastNotification.levelNumber}
          onClose={() => setToastNotification(null)}
          onViewBadges={() => setCurrentView('logros')}
        />
      )}
    </div>
  );
}
