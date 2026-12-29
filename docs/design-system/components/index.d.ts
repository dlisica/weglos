export interface Summit { name: string; alt: number; }
/** 0 is a missed question, 1 to 5 are the rarity levels. */
export type Level = 0 | 1 | 2 | 3 | 4 | 5;
export type Sky = 'red' | 'ice' | 'sun' | 'rose' | 'blue' | 'coral' | 'fog';
export interface Ride { name: string; gain: number; sky: Sky; says: string[]; /** Stays on the snow and doesn't swing. */ on?: 'snow'; draw(on?: boolean): string; }
export interface Box { W: number; H: number; wide: boolean; /** Height of the snow at the left edge, in px from the top. */ g: number; /** Distance from snow to rope. Rides scale with it. */ gap: number; /** Where the person stands, as a share of the width. */ mx: number; /** Size of the person, 1 is 206px. */ ms: number; /** Show the whole mountain instead of the part around him. */ whole?: boolean; /** Name the metres to go beside the next summit. */ tell?: boolean; /** Left edge and top of the text in the snow. Names of summits stay clear of it. */ text?: [number, number]; }
/** One finished ride of the round, in metres. */
export interface Leg { sky: Sky; from: number; to: number; }
export interface Stage {
  fit(box: Box, ms?: number): void;
  paint(sky: Sky, ms?: number): void;
  /** The letters of the name ride in. */
  hello(): Promise<void>;
  gust(): void;
  /** He nods with a key press. */
  key(): void;
  /** He shakes his head at a wrong try, and the rope shakes too. */
  jerk(): void;
  /** He jumps, once for each of the last 10 seconds. */
  hurry(): void;
  /** Get off and wait for the next question. */
  wait(): Promise<void>;
  /** The ride picks him up and takes him to his new altitude. rides is the round so far, drawn as a track. */
  arrive(level: Level, altitude: number, rides: Leg[]): Promise<void>;
  /** Put him at an altitude without a trip. */
  place(altitude: number, rides: Leg[]): void;
  finish(levels: Level[], spots: () => number[]): Promise<void>;
  /** Highlight one ride of the finished round, or -1 for all. */
  choose(i: number): void;
  clear(): void;
  skip(): void;
}
export const TOP: 3798;
export const SUMMITS: Summit[];
export const RIDES: Ride[];
export const SKY: Record<Sky, string>;
export function metres(n: number): string;
/** on: is the person on board? Default true. */
export function ride(level: Level, on?: boolean): string;
/** The person on foot. phase from 0 to 1 is one step cycle, without it he stands. */
export function person(phase?: number): string;
/** n: the altitude on its sign, or 0 for the flag at the end of the rope. */
export function pylon(n: number, height?: number): string;
export function stage(svg: SVGSVGElement, onclimb?: (altitude: number) => void): Stage;
