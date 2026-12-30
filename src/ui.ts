import {
  Box,
  Boxes,
  Library,
  Activity,
  BookOpen,
  ArrowRight,
  ArrowLeft,
  Clock,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  ChevronUp,
  Search,
  Plus,
  Minus,
  Scan,
  RotateCcw,
  Focus,
  Maximize,
  Minimize,
  Layers,
  Layers2,
  Tag,
  Tags,
  Play,
  Pause,
  X,
  Check,
  CheckCircle,
  User,
  Users,
  GraduationCap,
  Wrench,
  Stethoscope,
  Lightbulb,
  Lock,
  History,
  Download,
  Info,
  Move3d,
  ClipboardList,
  NotebookPen,
  Mouse,
  MousePointer2,
  MousePointerClick,
  Move,
  Target,
  Repeat2,
  Eye,
  EyeOff,
  Trash2,
  Settings2,
  ArrowUpRight,
  Grid2X2,
  ChartNoAxesCombined,
  PanelRight,
  SlidersHorizontal,
  Send,
  Rotate3D,
  Book,
  ChevronsUpDown,
  FileText,
  CircleHelp,
  LocateFixed,
  Timer,
  Split,
  SquareDashed,
  ScanLine,
  ArrowUpDown,
  Monitor,
  Notebook,
  Shuffle,
} from "lucide";
const icons = {
  Box,
  Boxes,
  Library,
  Activity,
  BookOpen,
  ArrowRight,
  ArrowLeft,
  Clock,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  ChevronUp,
  Search,
  Plus,
  Minus,
  Scan,
  RotateCcw,
  Focus,
  Maximize,
  Minimize,
  Layers,
  Layers2,
  Tag,
  Tags,
  Play,
  Pause,
  X,
  Check,
  CheckCircle,
  User,
  Users,
  GraduationCap,
  Wrench,
  Stethoscope,
  Lightbulb,
  Lock,
  History,
  Download,
  Info,
  Move3d,
  ClipboardList,
  NotebookPen,
  Mouse,
  MousePointer2,
  MousePointerClick,
  Move,
  Target,
  Repeat2,
  Eye,
  EyeOff,
  Trash2,
  Settings2,
  ArrowUpRight,
  Grid2X2,
  ChartNoAxesCombined,
  PanelRight,
  SlidersHorizontal,
  Send,
  Rotate3D,
  Book,
  ChevronsUpDown,
  FileText,
  CircleHelp,
  LocateFixed,
  Timer,
  Split,
  SquareDashed,
  ScanLine,
  ArrowUpDown,
  Monitor,
  Notebook,
  Shuffle,
};
export const esc = (s: unknown) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
export const el = (id: string) => document.getElementById(id)!;
export type Icon = keyof typeof icons;
export const icon = (n: Icon, size = 18) =>
  `<svg width="${size}" height="${size}" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round">${icons[
    n
  ]
    .map(
      ([tag, attrs]) =>
        "<" +
        tag +
        " " +
        Object.entries(attrs)
          .map(([k, v]) => k + '="' + v + '"')
          .join(" ") +
        "/>",
    )
    .join("")}</svg>`;
export const btn = (
  action: string,
  body: string,
  cls = "",
  label = "",
  extra = "",
) =>
  `<button type="button" data-do="${esc(action)}" class="${cls}" ${label ? 'title="' + esc(label) + '" aria-label="' + esc(label) + '"' : ""} ${extra}>${body}</button>`;
export const ib = (a: string, n: Icon, title: string, on?: boolean) =>
  btn(
    a,
    icon(n),
    "ib" + (on ? " active" : ""),
    title,
    on === undefined ? "" : 'aria-pressed="' + on + '"',
  );
export const pad = (n: number) => String(n).padStart(2, "0");
export const date = (t: number) =>
  new Date(t).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
export const dialog = () => el("dialog") as HTMLDialogElement;
export function modal(title: string, html: string, wide = false) {
  const d = dialog();
  d.className = wide ? "wide" : "";
  d.innerHTML = `<div class="modalHead"><h2 id="modalTitle">${esc(title)}</h2>${ib("close", "X", "Close")}</div><div class="modalBody">${html}</div>`;
  if (!d.open) d.showModal();
  d.scrollTop = 0;
}
let timer = 0;
export function toast(message: string) {
  const t = el("toast");
  t.hidden = false;
  t.textContent = message;
  clearTimeout(timer);
  timer = window.setTimeout(() => (t.hidden = true), 4000);
}
