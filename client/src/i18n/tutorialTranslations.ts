import { useLanguageStore, type AppLanguage } from '../stores/languageStore';

export interface TutorialStepCopy {
  title: string;
  body: string;
}

export interface TutorialDict {
  badge: string;
  skipBtn: string;
  gotItBtn: string;
  replayBtn: string;
  steps: {
    attacker_role: TutorialStepCopy;
    attacker_countdown: TutorialStepCopy;
    attacker_slap: TutorialStepCopy;
    attacker_locked: TutorialStepCopy;
    attacker_slap_anim: TutorialStepCopy;
    attacker_emote: TutorialStepCopy;
    victim_role: TutorialStepCopy;
    victim_wait: TutorialStepCopy;
    victim_guess: TutorialStepCopy;
    round_reveal: TutorialStepCopy;
  };
}

const en: TutorialDict = {
  badge: 'TUTORIAL',
  skipBtn: 'Skip Tutorial',
  gotItBtn: 'Got it',
  replayBtn: 'Replay Interactive Tutorial',
  steps: {
    attacker_role: {
      title: 'You are an Attacker!',
      body: 'Wait for the Victim to sit blindfolded on the stool, then get ready to slap!',
    },
    attacker_countdown: {
      title: 'Wait for 3... 2... 1...',
      body: 'Do NOT press this button yet! Pressing early locks you out for this round.',
    },
    attacker_slap: {
      title: 'PRESS THIS BUTTON NOW!',
      body: 'Tap "SLAP NOW!" (or press SPACE) as fast as you can to land the Tokka!',
    },
    attacker_locked: {
      title: 'Too Early — Locked Out!',
      body: 'You pressed before 1 finished. Wait for the next round to slap again!',
    },
    attacker_slap_anim: {
      title: 'Slap Incoming!',
      body: 'The fastest Attacker sneaks in for the slap and rushes back into line.',
    },
    attacker_emote: {
      title: 'Press an Emote to Bluff!',
      body: 'Tap any emote button here to look innocent while the Victim tries to guess.',
    },
    victim_role: {
      title: 'You are the Victim!',
      body: 'You are blindfolded on the stool. Listen closely to figure out who slaps you!',
    },
    victim_wait: {
      title: 'Stay Still & Listen',
      body: 'Someone in the line behind you is about to slap! Watch who acts guilty after.',
    },
    victim_guess: {
      title: 'Tap a Suspect to Guess!',
      body: 'Press the name of the player you think slapped you (or tap them on stage).',
    },
    round_reveal: {
      title: 'Round Result & Role Swap',
      body: 'Right guess = Victim +1 pt & swap roles! Wrong guess = Slapper +1 pt.',
    },
  },
};

const bn: TutorialDict = {
  badge: 'টিউটোরিয়াল',
  skipBtn: 'টিউটোরিয়াল এড়িয়ে যান',
  gotItBtn: 'বুঝেছি',
  replayBtn: 'টিউটোরিয়াল আবার দেখুন',
  steps: {
    attacker_role: {
      title: 'আপনি আক্রমণকারী!',
      body: 'ভুক্তভোগী চোখ বেঁধে পিঁড়িতে বসা পর্যন্ত অপেক্ষা করুন, তারপর টোক্কা মারার জন্য তৈরি হোন!',
    },
    attacker_countdown: {
      title: '৩... ২... ১... পর্যন্ত অপেক্ষা করুন',
      body: 'এখনই এই বাটনে চাপ দেবেন না! আগে চাপলে এই রাউন্ডে লক হয়ে যাবেন।',
    },
    attacker_slap: {
      title: 'এখনই এই বাটনে চাপ দিন!',
      body: 'সবার আগে টোক্কা মারতে দ্রুত "টোক্কা মারো!" বাটনে ট্যাপ করুন (অথবা SPACE চাপুন)!',
    },
    attacker_locked: {
      title: 'তাড়াতাড়ি চাপায় লক হয়ে গেছেন!',
      body: '১ শেষ হওয়ার আগেই চাপ দিয়েছেন। পরের রাউন্ডে আবার চেষ্টা করুন!',
    },
    attacker_slap_anim: {
      title: 'টোক্কা আসছে!',
      body: 'সবচেয়ে দ্রুতগতির আক্রমণকারী টোক্কা মেরে চুপচাপ লাইনে ফিরে যাচ্ছে।',
    },
    attacker_emote: {
      title: 'নির্দোষ সাজতে ইমোটে চাপ দিন!',
      body: 'ভুক্তভোগী অনুমান করার সময় নির্দোষ ভাব দেখাতে যেকোনো ইমোট বাটনে ট্যাপ করুন।',
    },
    victim_role: {
      title: 'আপনি ভুক্তভোগী!',
      body: 'আপনার চোখ বাঁধা। কে টোক্কা মারছে তা বুঝতে মন দিয়ে শুনুন!',
    },
    victim_wait: {
      title: 'স্থির থাকুন ও শুনুন',
      body: 'পেছনের লাইন থেকে কেউ একজন টোক্কা মারতে আসছে! কে ধরা পড়ে দেখুন।',
    },
    victim_guess: {
      title: 'সন্দেহভাজনের বাটনে ট্যাপ করুন!',
      body: 'আপনার মতে যে টোক্কা মেরেছে তার নামের বাটনে চাপ দিন (বা মঞ্চে ট্যাপ করুন)।',
    },
    round_reveal: {
      title: 'রাউন্ডের ফলাফল ও ভূমিকা বদল',
      body: 'সঠিক অনুমান = ভুক্তভোগী +১ পয়েন্ট ও ভূমিকা বদল! ভুল হলে = টোক্কাদাতা +১ পয়েন্ট।',
    },
  },
};

const DICTIONARIES: Record<AppLanguage, TutorialDict> = { en, bn };

export function useTutorialT(): TutorialDict {
  const lang = useLanguageStore((s) => s.lang);
  return DICTIONARIES[lang];
}
