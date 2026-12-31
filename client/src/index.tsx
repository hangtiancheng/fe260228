import { createAppRoot } from "./app/app-root";
import { parseProviderEnv } from "./shared/config";
export const App = createAppRoot(parseProviderEnv(import.meta.env));
