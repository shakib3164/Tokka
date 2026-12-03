import type { AvatarId, BluffEmoteId } from '@tokka/shared';
import { useLanguageStore, type AppLanguage } from '../stores/languageStore';

export interface TranslationDict {
  brandTitle: string;
  brandSubtitle: string;
  tagline: string;
  rulesBtn: string;
  settingsLabel: string;
  nickname: string;
  nicknamePlaceholder: string;
  nameRule: string;
  createRoom: string;
  connecting: string;
  orJoin: string;
  codePlaceholder: string;
  join: string;
  pickAvatar: string;
  roomLabel: string;
  copyLink: string;
  copiedLink: string;
  roomCodeToast: string;
  playersCount: string;
  playersTitle: string;
  youTag: string;
  host: string;
  bot: string;
  reconnecting: string;
  ready: string;
  readyUp: string;
  unready: string;
  matchSettings: string;
  hostControls: string;
  rounds: string;
  endless: string;
  guessTimer: string;
  fillBots: string;
  on: string;
  off: string;
  botCount: string;
  needPlayers: string;
  waitingReady: string;
  startMatch: string;
  waitingHostStart: string;
  leaveRoom: string;
  howToPlayTitle: string;
  rules1: string;
  rules2: string;
  rules3: string;
  rules4: string;
  rules5: string;
  audioSettingsTitle: string;
  masterVolume: string;
  testSlapSfx: string;
  roundLabel: string;
  victimRole: string;
  attackerRole: string;
  pts: string;
  endBtn: string;
  takingStool: string;
  youLandedSlap: string;
  landedSlap: string;
  falseStartLocked: string;
  slapNowBtn: string;
  waitPrefix: string;
  actInnocent: string;
  blindfolded: string;
  listenClosely: string;
  tapSuspect: string;
  nextRoundSoon: string;
  caughtRedHanded: string;
  cleanGetaway: string;
  timesUp: string;
  slappedText: string;
  guessedText: string;
  ranOutOfTime: string;
  roleSwapText: string;
  staysOnStoolText: string;
  slapperLabel: string;
  guessedLabel: string;
  noGuessLabel: string;
  nextVictimLabel: string;
  matchComplete: string;
  courtyardChampions: string;
  fastestHand: string;
  ironDetective: string;
  stoolVeteran: string;
  noData: string;
  playAgain: string;
  waitingHostPlayAgain: string;
  tokkaBurst: string;
  whackBurst: string;
  emotes: Record<BluffEmoteId, string>;
  avatars: Record<AvatarId, string>;
}

const en: TranslationDict = {
  brandTitle: 'TOKKA',
  brandSubtitle: 'Village Courtyard Party',
  tagline: "Slap fast. Look innocent. Don't get caught!",
  rulesBtn: 'How to Play',
  settingsLabel: 'Audio Settings',
  nickname: 'Nickname',
  nicknamePlaceholder: 'Your courtyard name...',
  nameRule: 'Must be 2–16 characters',
  createRoom: 'Create New Room',
  connecting: 'Connecting...',
  orJoin: 'Or Join',
  codePlaceholder: 'CODE',
  join: 'Join',
  pickAvatar: 'Pick Cartoon Avatar',
  roomLabel: 'Room',
  copyLink: 'Copy Link',
  copiedLink: 'Copied invite link',
  roomCodeToast: 'Room Code',
  playersCount: 'Players',
  playersTitle: 'Players',
  youTag: '(You)',
  host: 'Host',
  bot: 'Bot',
  reconnecting: 'Reconnecting',
  ready: 'Ready',
  readyUp: 'Ready Up!',
  unready: 'Unready',
  matchSettings: 'Match Settings',
  hostControls: 'Host controls',
  rounds: 'Rounds',
  endless: 'Endless',
  guessTimer: 'Guess Timer',
  fillBots: 'Fill with AI Bots',
  on: 'ON',
  off: 'OFF',
  botCount: 'Bot Count',
  needPlayers: 'Need 3+ Players',
  waitingReady: 'Waiting for Ready...',
  startMatch: 'Start Match!',
  waitingHostStart: 'Waiting for Host to start the match...',
  leaveRoom: 'Leave Room',
  howToPlayTitle: 'How to Play Tokka',
  rules1: '1 Victim sits blindfolded on the wooden stool in the courtyard while 2–7 Attackers line up behind them.',
  rules2: 'Attackers wait for 3... 2... 1... SLAP! Pressing early locks you out for that round!',
  rules3: 'The fastest Attacker dashes in for an exaggerated open-hand slap and scrambles back into line.',
  rules4: 'The Victim turns around and has 15 seconds to guess who slapped them while Attackers bluff with emotes.',
  rules5: 'Right guess: +1 to Victim and they swap roles! Wrong guess: +1 to the Slapper and Victim stays on the stool.',
  audioSettingsTitle: 'Audio Settings',
  masterVolume: 'Master Volume',
  testSlapSfx: 'Test Slap SFX',
  roundLabel: 'Round',
  victimRole: 'VICTIM',
  attackerRole: 'ATTACKER',
  pts: 'pts',
  endBtn: 'End',
  takingStool: 'is taking the stool... Get ready to slap!',
  youLandedSlap: 'YOU LANDED THE TOKKA!',
  landedSlap: 'landed the slap!',
  falseStartLocked: 'FALSE START! Locked out this round',
  slapNowBtn: 'SLAP NOW! [SPACE]',
  waitPrefix: 'WAIT...',
  actInnocent: 'Act Innocent (Bluff Emotes)',
  blindfolded: 'BLINDFOLDED',
  listenClosely: 'Listen closely... someone is sneaking up!',
  tapSuspect: 'Tap a suspect on stage or choose below:',
  nextRoundSoon: 'Next round starting soon...',
  caughtRedHanded: 'CAUGHT RED-HANDED!',
  cleanGetaway: 'CLEAN GETAWAY!',
  timesUp: "TIME'S UP!",
  slappedText: 'slapped',
  guessedText: 'guessed',
  ranOutOfTime: 'ran out of time!',
  roleSwapText: 'ROLE SWAP!',
  staysOnStoolText: 'stays on the stool!',
  slapperLabel: 'Slapper',
  guessedLabel: 'Victim Guessed',
  noGuessLabel: 'No guess',
  nextVictimLabel: 'Next Victim',
  matchComplete: 'MATCH COMPLETE',
  courtyardChampions: 'Courtyard Champions',
  fastestHand: 'Fastest Hand',
  ironDetective: 'Iron Detective',
  stoolVeteran: 'Stool Veteran',
  noData: 'No data',
  playAgain: 'Play Again',
  waitingHostPlayAgain: 'Waiting for Host to play again...',
  tokkaBurst: 'TOKKA!',
  whackBurst: 'WHACK!',
  emotes: { whistle: '♪ Whistle', sweat: '💧 Sweat', point: '👉 Point', smirk: '😏 Smirk' },
  avatars: {
    chintu: 'Chintu', meera: 'Meera', raju: 'Raju', tara: 'Tara',
    kabir: 'Kabir', nina: 'Nina', golu: 'Golu', zoya: 'Zoya',
  },
};

const bn: TranslationDict = {
  brandTitle: 'টোক্কা',
  brandSubtitle: 'উঠোনের মজার খেলা',
  tagline: 'ঝটপট টোক্কা মারো। ভালোমানুষ সাজো। ধরা পড়ো না!',
  rulesBtn: 'কিভাবে খেলবেন',
  settingsLabel: 'সাউন্ড সেটিংস',
  nickname: 'ডাকনাম',
  nicknamePlaceholder: 'আপনার নাম লিখুন...',
  nameRule: '২–১৬ অক্ষরের মধ্যে হতে হবে',
  createRoom: 'নতুন রুম বানান',
  connecting: 'সংযোগ হচ্ছে...',
  orJoin: 'অথবা যোগ দিন',
  codePlaceholder: 'কোড',
  join: 'যোগ দিন',
  pickAvatar: 'কার্টুন চরিত্র বেছে নিন',
  roomLabel: 'রুম',
  copyLink: 'লিংক কপি',
  copiedLink: 'ইনভাইট লিংক কপি হয়েছে',
  roomCodeToast: 'রুম কোড',
  playersCount: 'খেলোয়াড়',
  playersTitle: 'খেলোয়াড়রা',
  youTag: '(আপনি)',
  host: 'হোস্ট',
  bot: 'বট',
  reconnecting: 'পুনঃসংযোগ হচ্ছে',
  ready: 'প্রস্তুত',
  readyUp: 'আমি প্রস্তুত!',
  unready: 'প্রস্তুত নই',
  matchSettings: 'ম্যাচ সেটিংস',
  hostControls: 'হোস্টের নিয়ন্ত্রণ',
  rounds: 'রাউন্ড',
  endless: 'অসীম',
  guessTimer: 'অনুমানের সময়',
  fillBots: 'এআই বট যোগ করুন',
  on: 'চালু',
  off: 'বন্ধ',
  botCount: 'বট সংখ্যা',
  needPlayers: 'কমপক্ষে ৩ জন লাগবে',
  waitingReady: 'সবার প্রস্তুতির অপেক্ষা...',
  startMatch: 'খেলা শুরু করুন!',
  waitingHostStart: 'হোস্ট খেলা শুরু করার জন্য অপেক্ষা করছে...',
  leaveRoom: 'রুম ছাড়ুন',
  howToPlayTitle: 'টোক্কা খেলার নিয়ম',
  rules1: '১ জন ভুক্তভোগী চোখ বেঁধে উঠোনের পিঁড়িতে বসবে, আর ২–৭ জন আক্রমণকারী পেছনে লাইনে দাঁড়াবে।',
  rules2: 'আক্রমণকারীরা ৩... ২... ১... টোক্কা! সংকেতের অপেক্ষা করবে। আগে চাপ দিলে এই রাউন্ডে লক হয়ে যাবে!',
  rules3: 'সবচেয়ে দ্রুতগতির খেলোয়াড় দৌড়ে এসে খোলা হাতে জোরালো টোক্কা মেরে চুপচাপ লাইনে ফিরে যাবে।',
  rules4: 'ভুক্তভোগী ঘুরে ১৫ সেকেন্ডের মধ্যে আসল টোক্কাদাতাকে অনুমান করবে, আর বাকিরা ইমোটে নির্দোষ ভাব দেখাবে।',
  rules5: 'সঠিক অনুমান: ভুক্তভোগী +১ পাবে ও ভূমিকা বদল হবে! ভুল হলে: টোক্কাদাতা +১ পাবে ও ভুক্তভোগী পিঁড়িতেই থাকবে।',
  audioSettingsTitle: 'সাউন্ড সেটিংস',
  masterVolume: 'মূল ভলিউম',
  testSlapSfx: 'টোক্কা সাউন্ড টেস্ট',
  roundLabel: 'রাউন্ড',
  victimRole: 'ভুক্তভোগী',
  attackerRole: 'আক্রমণকারী',
  pts: 'পয়েন্ট',
  endBtn: 'শেষ',
  takingStool: 'পিঁড়িতে বসছে... টোক্কা মারার জন্য তৈরি হোন!',
  youLandedSlap: 'আপনিই টোক্কা মেরেছেন!',
  landedSlap: 'টোক্কা মেরেছে!',
  falseStartLocked: 'ভুল শুরু! এই রাউন্ডে লক হয়ে গেছেন',
  slapNowBtn: 'টোক্কা মারো! [SPACE]',
  waitPrefix: 'অপেক্ষা...',
  actInnocent: 'নির্দোষ সাজুন (ব্লাফ ইমোট)',
  blindfolded: 'চোখ বাঁধা',
  listenClosely: 'মন দিয়ে শুনুন... কেউ একজন চুপিচুপি আসছে!',
  tapSuspect: 'মঞ্চে সন্দেহভাজনের ওপর ট্যাপ করুন বা নিচে বাছুন:',
  nextRoundSoon: 'পরের রাউন্ড শীঘ্রই শুরু হচ্ছে...',
  caughtRedHanded: 'হাতেনাতে ধরা পড়েছে!',
  cleanGetaway: 'ফাঁকি দিয়ে পালিয়েছে!',
  timesUp: 'সময় শেষ!',
  slappedText: 'টোক্কা মেরেছে',
  guessedText: 'অনুমান করেছে',
  ranOutOfTime: 'সময়মতো অনুমান করতে পারেনি!',
  roleSwapText: 'ভূমিকা বদল!',
  staysOnStoolText: 'পিঁড়িতেই থেকে গেল!',
  slapperLabel: 'টোক্কাদাতা',
  guessedLabel: 'ভুক্তভোগীর অনুমান',
  noGuessLabel: 'অনুমান করেনি',
  nextVictimLabel: 'পরবর্তী ভুক্তভোগী',
  matchComplete: 'ম্যাচ সমাপ্ত',
  courtyardChampions: 'উঠোনের চ্যাম্পিয়নরা',
  fastestHand: 'দ্রুততম হাত',
  ironDetective: 'সেরা গোয়েন্দা',
  stoolVeteran: 'পিঁড়ির রাজা',
  noData: 'তথ্য নেই',
  playAgain: 'আবার খেলুন',
  waitingHostPlayAgain: 'হোস্ট আবার শুরু করার অপেক্ষা করছে...',
  tokkaBurst: 'টোক্কা!',
  whackBurst: 'ঠাস!',
  emotes: { whistle: '♪ শিস', sweat: '💧 ঘাম', point: '👉 ইশারা', smirk: '😏 মুচকি' },
  avatars: {
    chintu: 'চিন্টু', meera: 'মীরা', raju: 'রাজু', tara: 'তারা',
    kabir: 'কবীর', nina: 'নীনা', golu: 'গোলু', zoya: 'জোয়া',
  },
};

export const TRANSLATIONS: Record<AppLanguage, TranslationDict> = { en, bn };

export function useT(): TranslationDict {
  const lang = useLanguageStore((s) => s.lang);
  return TRANSLATIONS[lang];
}

export function getT(): TranslationDict {
  return TRANSLATIONS[useLanguageStore.getState().lang];
}
