import type { GoalTheme } from "./types";

const URL_REGEX =
  /(https?:\/\/|www\.|[a-z0-9-]+\.(com|net|org|io|xyz|sol|fun|app|dev|ai|gg|me|co|ly|info|biz|tv|club|online|site)\b)/i;

const EMAIL_REGEX = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;

// Base58 strings (32-44 chars, typical Solana/crypto addresses) or EVM 0x addresses
const BASE58_ADDRESS_REGEX = /\b[1-9A-HJ-NP-Za-km-z]{32,44}\b/;
const EVM_ADDRESS_REGEX = /\b0x[a-fA-F0-9]{40}\b/;

const PRICE_TALK_REGEX =
  /\b(10x|20x|50x|100x|1000x|moon|mooning|pump|pumping|dump|dumping|price|mcap|market\s*cap|presale|airdrop|rug\s*pull|rugpull|buy\s+now|tokenomics|ticker|ape\s+in|to\s+the\s+moon)\b/i;

const PROFANITY_REGEX =
  /\b(fuck|fucking|shit|bitch|asshole|bastard|cunt|dick|cock|pussy|whore|slut|faggot|fag|nigger|nigga|retard|kys|kill\s+yourself)\b/i;

const MENTION_REGEX = /@[a-zA-Z0-9_]{2,}/g;

export interface ModerationResult {
  ok: boolean;
  error?: string;
  cleanText?: string;
  cleanHandle?: string | null;
  theme?: GoalTheme;
}

export function validateGoalSubmission(input: {
  text: unknown;
  handle?: unknown;
  theme?: unknown;
}): ModerationResult {
  if (typeof input.text !== "string") {
    return { ok: false, error: "Write your delulu goal first." };
  }

  const cleanText = input.text.replace(/\s+/g, " ").trim();

  if (cleanText.length < 4) {
    return {
      ok: false,
      error: "Give us at least 4 characters of pure ambition.",
    };
  }

  if (cleanText.length > 140) {
    return {
      ok: false,
      error: "Keep it under 140 characters so it fits on a sticker.",
    };
  }

  if (URL_REGEX.test(cleanText)) {
    return {
      ok: false,
      error: "Links and URLs are not allowed on the Delulu Wall.",
    };
  }

  if (EMAIL_REGEX.test(cleanText)) {
    return {
      ok: false,
      error: "Email addresses are not allowed on the Delulu Wall.",
    };
  }

  if (
    BASE58_ADDRESS_REGEX.test(cleanText) ||
    EVM_ADDRESS_REGEX.test(cleanText)
  ) {
    return {
      ok: false,
      error: "Wallet and contract addresses are blocked on the wall.",
    };
  }

  if (PRICE_TALK_REGEX.test(cleanText)) {
    return {
      ok: false,
      error: "No price talk, pumps, or financial hype—goals only.",
    };
  }

  const mentions = cleanText.match(MENTION_REGEX) ?? [];
  if (mentions.length >= 2) {
    return {
      ok: false,
      error: "Too many @mentions. Put your handle in the @handle field instead.",
    };
  }

  if (PROFANITY_REGEX.test(cleanText)) {
    return {
      ok: false,
      error: "Keep it playful—strong profanity isn't allowed.",
    };
  }

  let cleanHandle: string | null = null;
  if (typeof input.handle === "string" && input.handle.trim().length > 0) {
    let rawHandle = input.handle.trim();
    if (!rawHandle.startsWith("@")) {
      rawHandle = `@${rawHandle}`;
    }
    if (rawHandle.length > 32) {
      return { ok: false, error: "Handle must be 32 characters or fewer." };
    }
    if (!/^@[a-zA-Z0-9_.-]{1,31}$/.test(rawHandle)) {
      return {
        ok: false,
        error: "Handle can only use letters, numbers, underscores, dots, or hyphens.",
      };
    }
    if (
      URL_REGEX.test(rawHandle) ||
      PROFANITY_REGEX.test(rawHandle) ||
      PRICE_TALK_REGEX.test(rawHandle)
    ) {
      return { ok: false, error: "That handle isn't allowed." };
    }
    cleanHandle = rawHandle;
  }

  const validThemes: GoalTheme[] = ["dusk", "cosmic", "paper"];
  const theme: GoalTheme =
    typeof input.theme === "string" &&
    validThemes.includes(input.theme as GoalTheme)
      ? (input.theme as GoalTheme)
      : "dusk";

  return {
    ok: true,
    cleanText,
    cleanHandle,
    theme,
  };
}
