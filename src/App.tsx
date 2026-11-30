/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { PurpleAuroraBackground } from './components/PurpleAuroraBackground';
import {
  GearIcon,
  RestartArrowIcon,
  RebootUserspaceIcon,
  InfoCircleIcon,
  UnlockIcon,
  LockCheckIcon,
  ChevronIcon,
} from './components/Icons';
import {
  SettingsSheet,
  CreditsSheet,
  JailbreakStatusSheet,
  JBSettings,
} from './components/BottomSheets';

interface JailbreakStage {
  label: string;
  log: string;
  progress: number;
  durationMs: number;
}

const JAILBREAK_STAGES: JailbreakStage[] = [
  {
    label: 'Exploiting Kernel',
    log: '[*] Stillmon: mapping kernel_task_port...',
    progress: 18,
    durationMs: 420,
  },
  {
    label: 'Bypassing PPL',
    log: '[*] Stillmon: bypassing PPL via PAC primitives...',
    progress: 38,
    durationMs: 450,
  },
  {
    label: 'Patching TrustCache',
    log: '[*] tc: injecting rootless /var/jb binaries...',
    progress: 58,
    durationMs: 420,
  },
  {
    label: 'Bootstrapping NixonJB',
    log: '[*] bootstrap: configuring ElleKit & dpkg...',
    progress: 80,
    durationMs: 450,
  },
  {
    label: 'Starting Launchd',
    log: '[+] launchd: tweak injection initialized.',
    progress: 100,
    durationMs: 400,
  },
];

export default function App() {
  const [isJailbroken, setIsJailbroken] = useState(false);
  const [isJailbreaking, setIsJailbreaking] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const [activeSheet, setActiveSheet] = useState<'settings' | 'credits' | 'status' | null>(null);
  const [respringMode, setRespringMode] = useState<'springboard' | 'userspace' | 'jailbreak' | null>(null);
  const [lockedHint, setLockedHint] = useState<string | null>(null);
  const [nudgedRow, setNudgedRow] = useState<'springboard' | 'userspace' | null>(null);

  const [settings, setSettings] = useState<JBSettings>({
    tweakInjection: true,
    iDownload: false,
    verboseLogs: true,
    hideJailbreak: false,
    packageManager: 'Sileo',
  });

  const hintTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (hintTimerRef.current) {
        window.clearTimeout(hintTimerRef.current);
      }
    };
  }, []);

  const showLockedNotice = (row: 'springboard' | 'userspace', message: string) => {
    setNudgedRow(row);
    window.setTimeout(() => setNudgedRow(null), 420);
    setLockedHint(message);
    if (hintTimerRef.current) {
      window.clearTimeout(hintTimerRef.current);
    }
    hintTimerRef.current = window.setTimeout(() => {
      setLockedHint(null);
    }, 2200);
  };

  const startJailbreak = () => {
    if (isJailbreaking) return;
    if (isJailbroken) {
      setActiveSheet('status');
      return;
    }

    setIsJailbreaking(true);
    setStageIndex(0);
    setLogs(['[*] NixonJB: initializing exploit chain...']);
  };

  useEffect(() => {
    if (!isJailbreaking) return;

    const currentStage = JAILBREAK_STAGES[stageIndex];
    if (!currentStage) return;

    const timer = window.setTimeout(() => {
      setLogs((prev) => [...prev, currentStage.log]);

      if (stageIndex < JAILBREAK_STAGES.length - 1) {
        setStageIndex((prev) => prev + 1);
      } else {
        window.setTimeout(() => {
          setIsJailbreaking(false);
          setRespringMode('jailbreak');
          window.setTimeout(() => {
            setRespringMode(null);
            setIsJailbroken(true);
          }, 1650);
        }, 320);
      }
    }, currentStage.durationMs);

    return () => window.clearTimeout(timer);
  }, [isJailbreaking, stageIndex]);

  const handleRestartSpringBoard = () => {
    if (isJailbreaking) return;
    if (!isJailbroken) {
      showLockedNotice('springboard', 'Jailbreak first to restart SpringBoard');
      return;
    }
    setRespringMode('springboard');
    window.setTimeout(() => {
      setRespringMode(null);
    }, 1650);
  };

  const handleRebootUserspace = () => {
    if (isJailbreaking) return;
    if (!isJailbroken) {
      showLockedNotice('userspace', 'Jailbreak first to reboot userspace');
      return;
    }
    setRespringMode('userspace');
    window.setTimeout(() => {
      setRespringMode(null);
    }, 1950);
  };

  const handleToggleSetting = (key: keyof Omit<JBSettings, 'packageManager'>) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleResetEnvironment = () => {
    setIsJailbroken(false);
    setIsJailbreaking(false);
    setStageIndex(0);
    setLogs([]);
    setSettings({
      tweakInjection: true,
      iDownload: false,
      verboseLogs: true,
      hideJailbreak: false,
      packageManager: 'Sileo',
    });
  };

  const activeStage = JAILBREAK_STAGES[stageIndex] ?? JAILBREAK_STAGES[0];
  const progressFraction = activeStage.progress / 100;
  const ringRadius = 22;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - progressFraction);

  return (
    <MotionConfig reducedMotion="user">
      {/* Pure mobile-resolution viewport (fluid 100% on mobile, capped at 428px mobile width on larger screens) */}
      <div className="relative flex h-[100dvh] w-full justify-center bg-[#120529] overflow-hidden">
        <main
          className="relative flex h-[100dvh] w-full max-w-[428px] flex-col justify-between overflow-hidden sm:border-x sm:border-white/[0.06] select-none"
          aria-label="NixonJB Mobile Interface"
        >
          {/* Purple Blurred Mesh Background */}
          <PurpleAuroraBackground
            isJailbreaking={isJailbreaking}
            isJailbroken={isJailbroken}
          />

          {/* Subtle floating hint toast */}
          <AnimatePresence>
            {lockedHint && (
              <motion.div
                initial={{ opacity: 0, y: -12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.96 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-none absolute inset-x-8 top-6 z-30 flex justify-center"
              >
                <div className="rounded-xl bg-[#180831]/85 px-4 py-2.5 text-center text-[12.5px] font-medium text-purple-100 backdrop-blur-xl shadow-[0_8px_24px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.12)]">
                  {lockedHint}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main Content Layout matching exact mobile screenshot proportions */}
          <div className="relative z-10 flex h-full w-full flex-col justify-between px-[11.5%] pt-[max(44px,12.5dvh)] pb-[max(32px,9dvh)]">
            {/* Top Header Block */}
            <motion.header
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="w-full"
            >
              <h1
                className="font-display text-[36px] font-bold leading-[1.08] tracking-[-0.025em] text-white"
                style={{
                  textShadow: '0 4px 24px rgba(192, 132, 252, 0.25)',
                }}
              >
                NixonJB
              </h1>

              <p className="mt-2.5 text-[14.5px] font-medium leading-[1.35] tracking-[-0.01em] text-white/95">
                iOS 18.7.12 - 27.0.2 | A11 - A20
              </p>

              <div className="mt-1 space-y-[1px] text-[13.5px] font-normal leading-[1.38] text-white/55">
                <p>by Stillmon</p>
                <p>UI based on Dopamine</p>
              </div>
            </motion.header>

            {/* Center Frosted Glass Card / Live Execution Card */}
            <motion.section
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="w-full my-auto"
              aria-label="Actions"
            >
              <div className="w-full overflow-hidden rounded-[15px] bg-[#16082c]/45 backdrop-blur-2xl shadow-[0_12px_36px_rgba(10,3,24,0.28),inset_0_1px_0_rgba(255,255,255,0.08)]">
                <AnimatePresence mode="wait">
                  {!isJailbreaking ? (
                    <motion.div
                      key="menu-card"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    >
                      {/* Row 1: Settings */}
                      <button
                        type="button"
                        onClick={() => setActiveSheet('settings')}
                        className="flex h-[55px] w-full items-center justify-between px-4 text-left text-white/95 hover:bg-white/[0.06] active:bg-white/[0.1] transition-colors duration-150 cursor-pointer"
                      >
                        <span className="flex items-center gap-3.5">
                          <GearIcon className="h-[19px] w-[19px] text-white/90 shrink-0" />
                          <span className="text-[15.5px] font-normal tracking-[-0.01em]">
                            Settings
                          </span>
                        </span>
                        <ChevronIcon className="h-[15px] w-[15px] text-white/50 shrink-0" />
                      </button>

                      <div className="mx-4 h-px bg-white/[0.08]" />

                      {/* Row 2: Restart SpringBoard */}
                      <motion.button
                        type="button"
                        animate={
                          nudgedRow === 'springboard'
                            ? { x: [0, -5, 5, -3, 3, 0] }
                            : { x: 0 }
                        }
                        transition={{ duration: 0.36 }}
                        onClick={handleRestartSpringBoard}
                        aria-disabled={!isJailbroken}
                        className={`flex h-[55px] w-full items-center justify-between px-4 text-left transition-colors duration-200 cursor-pointer ${
                          isJailbroken
                            ? 'text-white/95 hover:bg-white/[0.06] active:bg-white/[0.1]'
                            : 'text-white/38 active:bg-white/[0.03]'
                        }`}
                      >
                        <span className="flex items-center gap-3.5">
                          <RestartArrowIcon className="h-[19px] w-[19px] shrink-0" />
                          <span className="text-[15.5px] font-normal tracking-[-0.01em]">
                            Restart SpringBoard
                          </span>
                        </span>
                      </motion.button>

                      <div className="mx-4 h-px bg-white/[0.08]" />

                      {/* Row 3: Reboot Userspace */}
                      <motion.button
                        type="button"
                        animate={
                          nudgedRow === 'userspace'
                            ? { x: [0, -5, 5, -3, 3, 0] }
                            : { x: 0 }
                        }
                        transition={{ duration: 0.36 }}
                        onClick={handleRebootUserspace}
                        aria-disabled={!isJailbroken}
                        className={`flex h-[55px] w-full items-center justify-between px-4 text-left transition-colors duration-200 cursor-pointer ${
                          isJailbroken
                            ? 'text-white/95 hover:bg-white/[0.06] active:bg-white/[0.1]'
                            : 'text-white/38 active:bg-white/[0.03]'
                        }`}
                      >
                        <span className="flex items-center gap-3.5">
                          <RebootUserspaceIcon className="h-[19px] w-[19px] shrink-0" />
                          <span className="text-[15.5px] font-normal tracking-[-0.01em]">
                            Reboot Userspace
                          </span>
                        </span>
                      </motion.button>

                      <div className="mx-4 h-px bg-white/[0.08]" />

                      {/* Row 4: Credits */}
                      <button
                        type="button"
                        onClick={() => setActiveSheet('credits')}
                        className="flex h-[55px] w-full items-center justify-between px-4 text-left text-white/95 hover:bg-white/[0.06] active:bg-white/[0.1] transition-colors duration-150 cursor-pointer"
                      >
                        <span className="flex items-center gap-3.5">
                          <InfoCircleIcon className="h-[19px] w-[19px] text-white/90 shrink-0" />
                          <span className="text-[15.5px] font-normal tracking-[-0.01em]">
                            Credits
                          </span>
                        </span>
                        <ChevronIcon className="h-[15px] w-[15px] text-white/50 shrink-0" />
                      </button>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="progress-card"
                      initial={{ opacity: 0, scale: 0.97 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      className="flex min-h-[223px] flex-col justify-between p-5"
                    >
                      <div className="flex items-center gap-4">
                        {/* Smooth SVG Progress Ring */}
                        <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
                          <svg className="h-14 w-14 -rotate-90" viewBox="0 0 56 56">
                            <circle
                              cx="28"
                              cy="28"
                              r={ringRadius}
                              fill="none"
                              stroke="rgba(255,255,255,0.12)"
                              strokeWidth="3.5"
                            />
                            <motion.circle
                              cx="28"
                              cy="28"
                              r={ringRadius}
                              fill="none"
                              stroke="#c084fc"
                              strokeWidth="3.5"
                              strokeLinecap="round"
                              strokeDasharray={ringCircumference}
                              animate={{ strokeDashoffset: ringOffset }}
                              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                            />
                          </svg>
                          <span className="absolute font-mono text-[11.5px] font-medium text-purple-100 tabular-nums">
                            {activeStage.progress}%
                          </span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="text-[15.5px] font-semibold tracking-[-0.01em] text-white truncate">
                            {activeStage.label}
                          </div>
                          <div className="mt-0.5 text-[12.5px] text-purple-200/70">
                            Stage {stageIndex + 1} of {JAILBREAK_STAGES.length}
                          </div>
                        </div>
                      </div>

                      {/* Live Execution Log Output */}
                      <div className="mt-4 rounded-[11px] bg-black/30 p-3 font-mono text-[11px] leading-[1.55] text-purple-200/85">
                        {settings.verboseLogs ? (
                          <div className="space-y-0.5">
                            {logs.slice(-3).map((entry, idx) => (
                              <motion.div
                                key={`${idx}-${entry}`}
                                initial={{ opacity: 0, x: -4 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.2 }}
                                className="truncate"
                              >
                                {entry}
                              </motion.div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-white/60">
                            Executing rootless environment...
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.section>

            {/* Bottom Jailbreak CTA Button */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="w-full"
            >
              <motion.button
                type="button"
                whileTap={{ scale: 0.975 }}
                onClick={startJailbreak}
                disabled={isJailbreaking}
                className={`group relative flex h-[52px] w-full items-center justify-center gap-2.5 overflow-hidden rounded-[13px] backdrop-blur-2xl transition-colors duration-200 cursor-pointer ${
                  isJailbroken
                    ? 'bg-purple-500/32 hover:bg-purple-500/42 shadow-[0_8px_28px_rgba(147,51,234,0.28),inset_0_1px_0_rgba(255,255,255,0.16)]'
                    : 'bg-[#16082c]/45 hover:bg-[#1e0b3a]/58 shadow-[0_10px_28px_rgba(10,3,24,0.28),inset_0_1px_0_rgba(255,255,255,0.08)]'
                } disabled:cursor-default disabled:opacity-80`}
              >
                {/* Subtle animated sheen on hover */}
                <span
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/[0.08] to-transparent transition-transform duration-700 group-hover:translate-x-full"
                  aria-hidden="true"
                />

                {isJailbreaking ? (
                  <span className="flex items-center gap-2.5 text-[15.5px] font-medium tracking-[-0.01em] text-purple-100">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-purple-200/30 border-t-purple-100" />
                    <span>Jailbreaking...</span>
                  </span>
                ) : isJailbroken ? (
                  <span className="flex items-center gap-2.5 text-[15.5px] font-medium tracking-[-0.01em] text-white">
                    <LockCheckIcon className="h-[19px] w-[19px] text-purple-200" />
                    <span>Jailbroken</span>
                  </span>
                ) : (
                  <span className="flex items-center gap-2.5 text-[15.5px] font-normal tracking-[-0.01em] text-white/95">
                    <UnlockIcon className="h-[19px] w-[19px] text-white/95" />
                    <span>Jailbreak</span>
                  </span>
                )}
              </motion.button>
            </motion.div>
          </div>

          {/* Interactive Settings Sheet */}
          <SettingsSheet
            open={activeSheet === 'settings'}
            onClose={() => setActiveSheet(null)}
            settings={settings}
            onToggleSetting={handleToggleSetting}
            onSelectPM={(pm) => setSettings((prev) => ({ ...prev, packageManager: pm }))}
            isJailbroken={isJailbroken}
            onResetEnvironment={handleResetEnvironment}
          />

          {/* Interactive Credits Sheet */}
          <CreditsSheet
            open={activeSheet === 'credits'}
            onClose={() => setActiveSheet(null)}
          />

          {/* Active Jailbreak Status Sheet */}
          <JailbreakStatusSheet
            open={activeSheet === 'status'}
            onClose={() => setActiveSheet(null)}
            logs={logs}
            packageManager={settings.packageManager}
            onRejailbreak={() => {
              setIsJailbroken(false);
              setIsJailbreaking(true);
              setStageIndex(0);
              setLogs(['[*] NixonJB: re-initializing environment...']);
            }}
          />

          {/* iOS Respring / Userspace Reboot Overlay */}
          <AnimatePresence>
            {respringMode && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black"
              >
                <div className="relative h-8 w-8 animate-spin">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <span
                      key={i}
                      className="absolute left-1/2 top-0 h-2.5 w-[2.5px] -translate-x-1/2 origin-[50%_16px] rounded-full bg-white"
                      style={{
                        transform: `rotate(${i * 30}deg)`,
                        opacity: 0.2 + ((i + 1) / 12) * 0.8,
                      }}
                    />
                  ))}
                </div>
                {respringMode !== 'jailbreak' && (
                  <p className="mt-5 text-[13px] font-medium tracking-wide text-white/55">
                    {respringMode === 'userspace'
                      ? 'Rebooting Userspace...'
                      : 'Restarting SpringBoard...'}
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </MotionConfig>
  );
}
