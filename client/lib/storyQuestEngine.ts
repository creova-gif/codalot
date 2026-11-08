/**
 * LittleMinds Storybook Quest & Animated Cutscene Engine
 * Bilingual (English & Swahili) narrative quests across Serengeti & Kilimanjaro.
 * Web Speech API voice synthesis with graceful audio chime fallback.
 */

export type CompanionCharacter = "simba" | "twiga" | "koko";

export interface StoryDialogue {
  character: CompanionCharacter;
  characterName: { en: string; sw: string };
  avatarEmoji: string;
  emotion: "happy" | "thinking" | "excited" | "celebrating";
  text: {
    en: string;
    sw: string;
  };
}

export interface StoryQuest {
  missionId: number;
  title: { en: string; sw: string };
  setting: { en: string; sw: string };
  dialogues: StoryDialogue[];
}

export const STORY_QUESTS: Record<number, StoryQuest> = {
  1: {
    missionId: 1,
    title: { en: "Karibu Arusha Clock Tower", sw: "Karibu mnara wa saa Arusha" },
    setting: { en: "Arusha Roundabout · Morning Sunshine", sw: "Mzunguko wa Arusha · Jua la Asubuhi" },
    dialogues: [
      {
        character: "koko",
        characterName: { en: "Koko the Bajaj", sw: "Koko Bajaj" },
        avatarEmoji: "🛺",
        emotion: "excited",
        text: {
          en: "Jambo! I am Koko! The clock tower bells are ringing. Can you write a code sequence so I can greet the market?",
          sw: "Jambo! Mimi ni Koko! Kengele za mnara wa saa zinalia. Je, unaweza kuandika mlolongo wa kanuni ili nisalimie sokoni?",
        },
      },
      {
        character: "twiga",
        characterName: { en: "Twiga the Giraffe", sw: "Twiga Mpole" },
        avatarEmoji: "🦒",
        emotion: "thinking",
        text: {
          en: "Remember, code runs from top to bottom, one step at a time, just like my long neck stretching up to the acacia leaves!",
          sw: "Kumbuka, kanuni inakimbia kutoka juu kwenda chini, hatua kwa hatua, kama shingo yangu ndefu!",
        },
      },
    ],
  },
  2: {
    missionId: 2,
    title: { en: "Count Mama Mboga's Bananas", sw: "Hesabu ndizi za Mama Mboga" },
    setting: { en: "Kilombero Fruit Market · Golden Afternoon", sw: "Soko la Kilombero · Mchana wa Dhahabu" },
    dialogues: [
      {
        character: "simba",
        characterName: { en: "Simba the Cub", sw: "Simba Mtoto" },
        avatarEmoji: "🦁",
        emotion: "happy",
        text: {
          en: "Yum! Look at all these fresh sweet bananas! If we write a repeat loop, we don't have to say 'banana' three separate times!",
          sw: "Tamu sana! Tazama ndizi hizi mbichi na tamu! Tukitumia rudia (loop), hatuhitaji kusema mara tatu mfululizo!",
        },
      },
      {
        character: "koko",
        characterName: { en: "Koko the Bajaj", sw: "Koko Bajaj" },
        avatarEmoji: "🛺",
        emotion: "excited",
        text: {
          en: "Beep beep! A loop saves engine power and brain power! Wrap that yellow Say block inside the Repeat block!",
          sw: "Honi honi! Rudia (loop) inaokoa mafuta na nguvu ya akili! Weka kitalu cha Sema ndani ya Rudia!",
        },
      },
    ],
  },
  5: {
    missionId: 5,
    title: { en: "Twiga's Savanna Counting Game", sw: "Mchezo wa Twiga wa Kuhesabu Nyikani" },
    setting: { en: "Serengeti Acacia Plains · Sunset Ember", sw: "Nyika za Serengeti · Machweo ya Jua" },
    dialogues: [
      {
        character: "twiga",
        characterName: { en: "Twiga the Giraffe", sw: "Twiga Mpole" },
        avatarEmoji: "🦒",
        emotion: "celebrating",
        text: {
          en: "I can see the snows of Mount Kilimanjaro gleaming in the pink clouds! Four friend giraffes are coming over the hill!",
          sw: "Ninaona theluji ya Mlima Kilimanjaro iking'aa mawinguni! Twiga wanne marafiki wanakuja juu ya mlima!",
        },
      },
      {
        character: "simba",
        characterName: { en: "Simba the Cub", sw: "Simba Mtoto" },
        avatarEmoji: "🦁",
        emotion: "excited",
        text: {
          en: "Let's count them together! 1, 2, 3, 4! Ready your loop blocks, safari programmer!",
          sw: "Tuwahesabu pamoja! 1, 2, 3, 4! Weka tayari vitalu vyako vya rudia, mwandishi wa kanuni!",
        },
      },
    ],
  },
};

/**
 * Voice narration helper with fallback
 */
export function narrateDialogue(text: string, lang: "en" | "sw", onEnd?: () => void): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    if (onEnd) onEnd();
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.pitch = 1.1; // Friendly kid voice pitch

    // Try to find matching voice
    const voices = window.speechSynthesis.getVoices();
    const targetPrefix = lang === "sw" ? "sw" : "en";
    const matchingVoice = voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix));

    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }
    utterance.lang = lang === "sw" ? "sw-KE" : "en-US";

    if (onEnd) {
      utterance.onend = onEnd;
      utterance.onerror = onEnd;
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    if (onEnd) onEnd();
  }
}
