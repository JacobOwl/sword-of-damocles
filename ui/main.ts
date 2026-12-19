// The browser game starts here. The shell is in ui/app/, the screens in ui/views/ (docs/architecture.md).
import { installTips } from "./views/help.ts";
import { splash } from "./app/shell.ts";
import { watchMosaics } from "./components/mosaic-gl.ts";

installTips();
splash();
watchMosaics(); // thread 56: big pictures laid as mosaic stones
