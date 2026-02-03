/** biome-ignore-all lint/style/noNonNullAssertion: tests */
/** biome-ignore-all lint/suspicious/noExplicitAny: tests */
/** biome-ignore-all lint/complexity/noCommaOperator: tests */
/** biome-ignore-all lint/security/noGlobalEval: tests */
import { type InlineConfig, type Plugin, build as viteBuild } from "vite";

const pluginBar = {
  name: "test",
  resolveId: {
    filter: {
      id: /^virtual:bar$/,
    },
    handler(id) {
      return id;
    },
  },
  load: {
    filter: {
      id: /^virtual:bar$/,
    },
    handler() {
      return `
export default { bar: 'bar' };
`;
    },
  },
} satisfies Plugin;

const defaultBuildOptions = {
  ssr: {},
  build: {
    write: false,
    ssr: true,
    rollupOptions: {
      input: "virtual:bar",
    },
  },
  plugins: [pluginBar],
  logLevel: "silent",
  server: { middlewareMode: true },
} satisfies InlineConfig;

export async function evalModule(code: string) {
  const mod = await import(`data:text/javascript;base64,${Buffer.from(code).toString("base64")}`);
  return JSON.parse(JSON.stringify((0, eval)(mod)));
}

export async function build(options: { plugins: Plugin[]; input?: string }) {
  const additionalOptions = options.input
    ? {
        build: {
          ...defaultBuildOptions.build,
          rollupOptions: {
            ...defaultBuildOptions.build.rollupOptions,
            input: options.input,
          },
        },
      }
    : {};
  const result = await viteBuild({
    ...defaultBuildOptions,
    ...additionalOptions,
    plugins: [...defaultBuildOptions.plugins, ...options.plugins],
  });

  const output = Array.isArray(result) ? result[0]!.output : (result as any).output;
  const js = output.find((chunk: any) => chunk.type === "chunk");
  return js.code as string;
}
