import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, RotateCcw, Check } from 'lucide-react';

export interface JBSettings {
  tweakInjection: boolean;
  iDownload: boolean;
  verboseLogs: boolean;
  hideJailbreak: boolean;
  packageManager: 'Sileo' | 'Zebra' | 'Both';
}

interface SheetWrapperProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const SheetWrapper: React.FC<SheetWrapperProps> = ({ open, onClose, title, children }) => {
  return (
    <AnimatePresence>
      {open && (
        <div className="absolute inset-0 z-40 flex items-end justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/55 backdrop-blur-sm"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{
              type: 'spring',
              damping: 32,
              stiffness: 360,
              mass: 0.85,
            }}
            className="relative z-10 w-full max-h-[82%] flex flex-col rounded-t-[28px] bg-[#190933]/92 backdrop-blur-2xl shadow-[0_-12px_40px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.12)]"
          >
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="h-1 w-10 rounded-full bg-white/25" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-6 pb-3 pt-1 border-b border-white/[0.08]">
              <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-white">
                {title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label={`Close ${title}`}
                className="flex min-h-[44px] min-w-[44px] -mr-2 items-center justify-center rounded-full text-white/65 hover:text-white active:scale-90 transition-all cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="nixon-scroll flex-1 overflow-y-auto px-6 py-5">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

interface ToggleRowProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: () => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({ label, description, checked, onChange }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={onChange}
    className="flex w-full min-h-[56px] items-center justify-between gap-4 py-3 text-left cursor-pointer group"
  >
    <div className="flex-1 pr-2">
      <div className="text-[15px] font-medium text-white/95">{label}</div>
      <div className="mt-0.5 text-[12.5px] leading-snug text-white/50">{description}</div>
    </div>
    <div
      className={`relative h-[30px] w-[50px] shrink-0 rounded-full transition-colors duration-200 ${
        checked ? 'bg-purple-500' : 'bg-white/15'
      }`}
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 520, damping: 32 }}
        className={`absolute top-[3px] h-[24px] w-[24px] rounded-full bg-white shadow-sm ${
          checked ? 'left-[23px]' : 'left-[3px]'
        }`}
      />
    </div>
  </button>
);

interface SettingsSheetProps {
  open: boolean;
  onClose: () => void;
  settings: JBSettings;
  onToggleSetting: (key: keyof Omit<JBSettings, 'packageManager'>) => void;
  onSelectPM: (pm: JBSettings['packageManager']) => void;
  isJailbroken: boolean;
  onResetEnvironment: () => void;
}

export const SettingsSheet: React.FC<SettingsSheetProps> = ({
  open,
  onClose,
  settings,
  onToggleSetting,
  onSelectPM,
  isJailbroken,
  onResetEnvironment,
}) => {
  const managers: JBSettings['packageManager'][] = ['Sileo', 'Zebra', 'Both'];

  return (
    <SheetWrapper open={open} onClose={onClose} title="Settings">
      <div className="space-y-5">
        {/* Toggles group */}
        <div className="rounded-[16px] bg-white/[0.06] px-4 divide-y divide-white/[0.07]">
          <ToggleRow
            label="Tweak Injection"
            description="Load ElleKit substrate hooks across SpringBoard and apps."
            checked={settings.tweakInjection}
            onChange={() => onToggleSetting('tweakInjection')}
          />
          <ToggleRow
            label="iDownload"
            description="Enable local developer SSH shell on port 1337."
            checked={settings.iDownload}
            onChange={() => onToggleSetting('iDownload')}
          />
          <ToggleRow
            label="Verbose Logs"
            description="Display kernel & bootstrap steps during execution."
            checked={settings.verboseLogs}
            onChange={() => onToggleSetting('verboseLogs')}
          />
          <ToggleRow
            label="Hide Jailbreak"
            description="Temporarily conceal rootless paths from banking apps."
            checked={settings.hideJailbreak}
            onChange={() => onToggleSetting('hideJailbreak')}
          />
        </div>

        {/* Package Manager Segmented Selector */}
        <div>
          <div className="mb-2 text-[13px] font-medium text-white/60">
            Package Manager
          </div>
          <div className="grid grid-cols-3 gap-1 rounded-[12px] bg-white/[0.06] p-1">
            {managers.map((pm) => {
              const active = settings.packageManager === pm;
              return (
                <button
                  key={pm}
                  type="button"
                  onClick={() => onSelectPM(pm)}
                  className={`min-h-[40px] rounded-[9px] text-[13.5px] font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-purple-500/85 text-white shadow-sm'
                      : 'text-white/60 hover:text-white/90'
                  }`}
                >
                  {pm}
                </button>
              );
            })}
          </div>
        </div>

        {/* Reset action */}
        <div className="pt-1 pb-4">
          <button
            type="button"
            onClick={() => {
              onResetEnvironment();
              onClose();
            }}
            className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-[13px] bg-white/[0.07] hover:bg-white/[0.11] active:scale-[0.98] text-[14.5px] font-medium text-purple-200 transition-all cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{isJailbroken ? 'Remove Jailbreak State' : 'Reset Configuration'}</span>
          </button>
        </div>
      </div>
    </SheetWrapper>
  );
};

interface CreditsSheetProps {
  open: boolean;
  onClose: () => void;
}

export const CreditsSheet: React.FC<CreditsSheetProps> = ({ open, onClose }) => {
  const creditItems = [
    { id: 'creator', name: 'Stillmon', role: 'Creator & Core Jailbreak Developer' },
    { id: 'theme', name: 'Stillmon', role: 'NixonJB Purple Edition & Animations' },
    { id: 'ui', name: 'UI based on Dopamine', role: 'Adapted & customized by Stillmon' },
  ];

  return (
    <SheetWrapper open={open} onClose={onClose} title="Credits">
      <div className="space-y-4 pb-4">
        <p className="text-[13.5px] leading-relaxed text-white/65">
          NixonJB delivers a rootless iOS 18.7.12 – 27.0.2 environment engineered by Stillmon for A11 – A20 devices.
        </p>

        <div className="rounded-[16px] bg-white/[0.06] px-4 divide-y divide-white/[0.07]">
          {creditItems.map((item) => (
            <div
              key={item.id}
              className="flex min-h-[56px] flex-col justify-center py-3"
            >
              <div className="text-[15px] font-semibold text-white/95">
                {item.name}
              </div>
              <div className="mt-0.5 text-[12.5px] text-white/55">
                {item.role}
              </div>
            </div>
          ))}
        </div>

        <div className="pt-2 text-center text-[12px] text-white/40 font-mono tabular-nums">
          NixonJB by Stillmon · iOS 18.7.12 – 27.0.2 · A11 – A20
        </div>
      </div>
    </SheetWrapper>
  );
};

interface JailbreakStatusSheetProps {
  open: boolean;
  onClose: () => void;
  logs: string[];
  packageManager: string;
  onRejailbreak: () => void;
}

export const JailbreakStatusSheet: React.FC<JailbreakStatusSheetProps> = ({
  open,
  onClose,
  logs,
  packageManager,
  onRejailbreak,
}) => {
  return (
    <SheetWrapper open={open} onClose={onClose} title="Jailbreak Active">
      <div className="space-y-4 pb-4">
        <div className="flex items-center gap-3 rounded-[15px] bg-purple-500/18 px-4 py-3.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-purple-500/35 text-purple-200">
            <Check className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[15px] font-semibold text-white">
              Environment Active
            </div>
            <div className="text-[12.5px] text-white/65">
              Package manager ready: {packageManager}
            </div>
          </div>
        </div>

        <div>
          <div className="mb-2 text-[12.5px] font-medium text-white/55">
            Execution Log
          </div>
          <div className="rounded-[14px] bg-black/35 p-3.5 font-mono text-[11.5px] leading-relaxed text-purple-200/85 space-y-1">
            {logs.map((line, i) => (
              <div key={i} className="truncate">
                {line}
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onClose();
            onRejailbreak();
          }}
          className="flex w-full min-h-[48px] items-center justify-center rounded-[13px] bg-purple-500/80 hover:bg-purple-500 active:scale-[0.98] text-[14.5px] font-medium text-white transition-all cursor-pointer"
        >
          Re-run Jailbreak
        </button>
      </div>
    </SheetWrapper>
  );
};
