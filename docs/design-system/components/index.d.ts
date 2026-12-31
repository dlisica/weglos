/** 'f' is Ferdl, 'g' is Gitti. */
export type Who = 'f' | 'g';
export type Pose = 'front' | 'pick' | 'wait' | 'wrong' | 'top' | 'wave';
/** {N} in a line stands for the name. */
export interface Rider { name: string; trait: string; bag: string; /** Remarks for each level, 0 to 5. */ says: string[][]; skipped: string[]; wrong: string[]; summit: string[]; end: string; valleyEnd: string; topEnd: string; /** Said about them when the other one rides. */ other: string; }
export interface Summit { name: string; alt: number; }
/** 0 is a missed question, 1 to 5 are the rarity levels. */
export type Level = 0 | 1 | 2 | 3 | 4 | 5;
export type Sky = 'red' | 'ice' | 'sun' | 'pale' | 'rose' | 'blue' | 'coral' | 'fog';
export interface Ride { name: string; gain: number; sky: Sky; /** Stays on the snow and doesn't swing. */ on?: 'snow'; draw(on?: boolean, who?: Who): string; /** Name of its shadow picture. */ shade?: string; /** How far it reaches to the left and right of the rope point. */ span: [number, number]; }
export interface Box { W: number; H: number; wide: boolean; /** Height of the snow at the left edge, in px from the top. */ g: number; /** Distance from snow to rope. Rides scale with it. */ gap: number; /** Where the rider stands, as a share of the width. Without it, nobody is there. */ mx?: number; /** Size of the rider, 1 is 211px with skis. */ ms?: number; /** Only sky and snow, for the choice of the rider. */ bare?: boolean; /** Show the whole mountain instead of the part around him. */ whole?: boolean; /** Size of the summits on the whole mountain, 1 is full size. */ crown?: number; /** The start screen: the rope with the name, its height at the left edge in px and the size of the letters. */ name?: { y: number; k: number }; /** Name the metres to go beside the next summit. */ tell?: boolean; /** Left edge and top of the text in the snow. Names of summits stay clear of it. */ text?: [number, number]; }
export interface Stage {
  fit(box: Box, ms?: number): void;
  paint(sky: Sky, ms?: number): void;
  /** The letters of the name ride in. */
  hello(): Promise<void>;
  gust(): void;
  /** Who rides. */
  rider(who: Who): void;
  /** Turn the rider to the player, or back with null. The next step also turns them back. */
  pose(name: Pose | null): void;
  /** After a wrong try the rider and the rope shake. */
  jerk(): void;
  /** He jumps, once for each of the last 10 seconds. */
  hurry(): void;
  /** Get off and wait for the next question. */
  wait(): Promise<void>;
  /** The ride picks him up and takes him to his new altitude. */
  arrive(level: Level, altitude: number, more?: { /** How the rider takes a missed question. */ pose?: Pose; /** The other one may turn up and wave, if there is room. */ guest?: boolean }): Promise<void>;
  /** Put him at an altitude without a trip. */
  place(altitude: number): void;
  finish(levels: Level[], spots: () => number[]): Promise<void>;
  /** Highlight one ride of the finished round, or -1 for all. */
  choose(i: number): void;
  /** Empty the scene for a new round. With stay the rider keeps standing in the valley. */
  clear(stay?: boolean): void;
  skip(): void;
}
export const TOP: 3798;
export const SUMMITS: Summit[];
export const RIDES: Ride[];
export const SKY: Record<Sky, string>;
export function metres(n: number): string;
/** on: is the rider on board? Default true. */
export function ride(level: Level, on?: boolean, who?: Who): string;
/** The person on foot. phase from 0 to 1 is one step cycle, without it he stands. */
export function person(phase?: number, who?: Who): string;
/** The rider from the front, standing at (0, 310). */
export function facing(who: Who, pose: Pose): string;
export const RIDERS: Record<Who, Rider>;
/** What is in the rucksack, Sunday first: name of the picture without `bag-`, and its line. */
export const BAG: [string, string][];
/** The line on the picture to share, for the best level of the round. */
export const SHARED: string[];
/** n: the altitude on its sign, or 0 for the flag at the end of the rope. */
export function pylon(n: number): string;
/** The two ends of the rope, drawn from the point where it is held: the station „Tal“ and the Großglockner. */
export function base(): string;
export function top(): string;
/** A still picture: hill, rope and ride from x0 to x1. more: other figures, drawn behind the ride. */
export function scene(level: Level, x0: number, x1: number, more?: string, on?: boolean, who?: Who): string;
export function hill(x0: number, x1: number): string;
export function letter(c: 'w' | 'e' | 'g' | 'l' | 'o' | 's'): string;
export function fir(i?: number): string;
export function rock(i?: number): string;
/** Size and places of several rides side by side on a rope of this width. most: the largest size allowed. */
export function line(levels: Level[], width: number, most: number, edge?: number): { size: number; spots: number[] };
/** One picture from art/ as SVG text. */
export function art(name: string): string;
/** The address of a picture. */
export function file(name: string): string;
/** Fetches the pictures of one rider and settles when they are there. */
export function load(who: Who): Promise<HTMLImageElement[]>;
/** Settled as soon as the pictures both riders share are loaded. */
export const ready: Promise<HTMLImageElement[]>;
export function stage(svg: SVGSVGElement, onclimb?: (altitude: number) => void): Stage;
