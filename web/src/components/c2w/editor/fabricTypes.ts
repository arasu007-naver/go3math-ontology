// fabric 5.x(npm, 브라우저에서만 동적 import)의 쓰는 부분만 적은 최소 타입. tutor-web src/types/fabric.d.ts 에서 옮김.
export type Opts = Record<string, unknown>;

export interface FabricObject {
  id?: string;
  type?: string;
  left?: number;
  top?: number;
  width?: number;
  height?: number;
  scaleX?: number;
  scaleY?: number;
  visible?: boolean;
  selectable?: boolean;
  evented?: boolean;
  text?: string;
  originX?: string;
  originY?: string;
  role?: string; // c2w: "bubble"(패널 편집의 말풍선·내레이션 그림), "formula"(수식 상자 그림), "board-text"(칠판 글 그림)
  data?: Record<string, unknown>;
  set(options: Opts): FabricObject;
  get(property: string): unknown;
  getScaledWidth(): number;
  getScaledHeight(): number;
  setCoords(): void;
  initDimensions?(): void; // Textbox 만: 글꼴을 바꾼 뒤 글 폭을 다시 잰다
  setControlsVisibility(o: Record<string, boolean>): void;
  setSrc?(url: string, callback: (o: FabricObject, isError?: boolean) => void): void; // Image 만
  group?: FabricObject;
  clone(callback: (cloned: FabricObject) => void, propertiesToInclude?: string[]): void;
  getObjects?(): FabricObject[];
}

export interface FabricCanvas {
  add(...objects: FabricObject[]): FabricCanvas;
  remove(...objects: FabricObject[]): FabricCanvas;
  insertAt(object: FabricObject, index: number, nonSplicing?: boolean): FabricCanvas;
  renderAll(): FabricCanvas;
  requestRenderAll(): FabricCanvas;
  setBackgroundImage(image: FabricObject | null, callback?: () => void, options?: Opts): FabricCanvas;
  setBackgroundColor(color: string, callback?: () => void): FabricCanvas;
  backgroundImage?: FabricObject | null;
  backgroundColor?: string;
  setWidth(v: number): FabricCanvas;
  setHeight(v: number): FabricCanvas;
  getWidth(): number;
  getHeight(): number;
  getObjects(): FabricObject[];
  upperCanvasEl?: HTMLCanvasElement; // 마우스 입력을 받는 맨 위 canvas(그리드 배경을 여기에 깐다)
  getActiveObject(): FabricObject | null;
  getActiveObjects(): FabricObject[];
  setActiveObject(o: FabricObject): FabricCanvas;
  discardActiveObject(): FabricCanvas;
  toDataURL(options?: { format?: string; quality?: number; multiplier?: number }): string;
  toJSON(propertiesToInclude?: string[]): { objects: unknown[]; [k: string]: unknown };
  loadFromJSON(json: unknown, callback?: () => void): FabricCanvas;
  on(event: string, handler: (e: { target?: FabricObject; e?: Event }) => void): FabricCanvas;
  off(event: string, handler?: (e: { target?: FabricObject; e?: Event }) => void): FabricCanvas;
  dispose(): void;
  isDrawingMode: boolean;
  freeDrawingBrush: { color: string; width: number };
  selection: boolean;
  defaultCursor?: string;
}

export interface FabricNamespace {
  Canvas: new (el: HTMLCanvasElement, options?: Opts) => FabricCanvas;
  Image: { fromURL(url: string, callback: (img: FabricObject) => void, options?: Opts): void };
  Group: new (objects: FabricObject[], options?: Opts) => FabricObject;
  ActiveSelection: new (objects: FabricObject[], options?: Opts) => FabricObject;
  Rect: new (options?: Opts) => FabricObject;
  Circle: new (options?: Opts) => FabricObject;
  Line: new (points: number[], options?: Opts) => FabricObject;
  Triangle: new (options?: Opts) => FabricObject;
  Textbox: new (text: string, options?: Opts) => FabricObject;
}

let loading: Promise<FabricNamespace> | null = null;
export function loadFabric(): Promise<FabricNamespace> {
  loading ??= import("fabric").then((m) => (m as unknown as { fabric: FabricNamespace }).fabric);
  return loading;
}
