import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  addons: [],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  staticDirs: [
    "../public",
    { from: "../../server/prisma/assets", to: "/course" },
  ],
  stories: ["./components/*.stories.@(ts|tsx)"],
};

export default config;
