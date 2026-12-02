import {
  WIZARD_ANSWER_QUESTIONS,
  WIZARD_COLOR_OPTIONS,
  WIZARD_QUESTION_COUNT,
  WIZARD_SIZE_API_VALUES,
  WIZARD_SIZE_LABELS,
  WIZARD_SIZE_RANGES,
} from "../stepByStep.constants";
import type { WizardAnswers, WizardQuestion } from "../stepByStep.types";
import { WIZARD_QUESTIONS } from "../stepByStep.types";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export function isoDateToday(): string {
  return toIsoDate(new Date());
}

export function toIsoDate(date: Date): string {
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function parseIsoDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const date = new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3])
  );
  return Number.isNaN(date.getTime()) ? null : date;
}

function ordinal(n: number): string {
  const v = n % 100;
  if (v >= 11 && v <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

export function formatWizardDate(iso: string | null): string {
  const date = parseIsoDate(iso);
  if (!date) return "";
  return `${ordinal(date.getDate())} ${MONTH_NAMES[date.getMonth()]}, ${date.getFullYear()}`;
}

export function formatWizardMonthYear(year: number, monthIndex: number): string {
  return `${MONTH_NAMES[monthIndex]} ${year}`;
}

export function wizardQuestionTitle(
  index: number,
  prompt: string
): string {
  return `Question ${index + 1}/${WIZARD_QUESTION_COUNT}: ${prompt}`;
}

export function toWizardSeenDateIso(isoDate: string | null | undefined): string | undefined {
  if (!isoDate) return undefined;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return isoDate;
  return `${isoDate}T10:00:00Z`;
}

export function wizardSizeApiValue(sizeIndex: number | null): string | undefined {
  if (sizeIndex == null) return undefined;
  return WIZARD_SIZE_API_VALUES[sizeIndex];
}

export function wizardSizeDisplay(sizeIndex: number | null): string {
  if (sizeIndex == null) return "";
  const label = WIZARD_SIZE_LABELS[sizeIndex];
  const range = WIZARD_SIZE_RANGES[sizeIndex];
  if (!label) return "";
  return range ? `${label} (${range})` : label;
}

export function wizardColorHex(color: string): string | undefined {
  return WIZARD_COLOR_OPTIONS.find(
    (option) => option.id.toLowerCase() === color.toLowerCase()
  )?.hex;
}

export type WizardAnswerRow = {
  question: WizardQuestion;
  number: number;
  title: string;
  value: string;
  colorHex?: string;
};

export function buildWizardAnswerRows(answers: WizardAnswers): WizardAnswerRow[] {
  const locationValue = answers.location?.label?.trim() ?? "";
  const dateValue = formatWizardDate(answers.seenDate);
  const sizeValue = wizardSizeDisplay(answers.sizeIndex);

  const values: Record<WizardQuestion, string> = {
    location: locationValue,
    date: dateValue,
    size: sizeValue,
  };

  return WIZARD_QUESTIONS.map((question, index) => ({
    question,
    number: index + 1,
    title: WIZARD_ANSWER_QUESTIONS[question],
    value: values[question],
  })).filter((row) => row.value.length > 0);
}

export function hasWizardQuestionAnswer(
  question: WizardQuestion,
  answers: WizardAnswers
): boolean {
  switch (question) {
    case "location": {
      const lat = answers.location?.latitude;
      const lng = answers.location?.longitude;
      return (
        Boolean(answers.location?.label) &&
        typeof lat === "number" &&
        typeof lng === "number" &&
        Number.isFinite(lat) &&
        Number.isFinite(lng)
      );
    }
    case "date":
      return Boolean(answers.seenDate);
    case "size":
      return answers.sizeIndex != null;
    default:
      return false;
  }
}
