/** biome-ignore-all lint/style/noNonNullAssertion: tests */
/** biome-ignore-all lint/suspicious/noExplicitAny: tests */
/** biome-ignore-all lint/complexity/noCommaOperator: tests */
/** biome-ignore-all lint/security/noGlobalEval: tests */
import { describe, expect, it } from "vitest";
import { wrapper } from "../src/index.js";
import { build, evalModule } from "./utils.js";

describe("vite-plugin-wrapper", () => {
  it("wraps module with RegExp filter", async () => {
    const code = await build(
      wrapper({
        resolveId: {
          filter: {
            id: /^virtual:bar$/,
          },
        },
        load(id) {
          return `
import mod from ${JSON.stringify(id)};
export default { ...mod, foo: 'foo' };
`;
        },
      }),
    );
    expect(code).toBeTypeOf(`string`);
    expect(await evalModule(code)).toStrictEqual({
      default: {
        bar: "bar",
        foo: "foo",
      },
    });
  });

  it("wraps module with function filter", async () => {
    const code = await build(
      wrapper({
        resolveId: {
          filter(id) {
            return /^virtual:bar$/.test(id);
          },
        },
        load(id) {
          return `
import mod from ${JSON.stringify(id)};
export default { ...mod, foo: 'foo' };
`;
        },
      }),
    );

    expect(code).toBeTypeOf(`string`);
    expect(await evalModule(code)).toStrictEqual({
      default: {
        bar: "bar",
        foo: "foo",
      },
    });
  });
});
