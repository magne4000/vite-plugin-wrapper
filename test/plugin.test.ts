/** biome-ignore-all lint/style/noNonNullAssertion: tests */
/** biome-ignore-all lint/suspicious/noExplicitAny: tests */
/** biome-ignore-all lint/complexity/noCommaOperator: tests */
/** biome-ignore-all lint/security/noGlobalEval: tests */
import { expect, it } from "vitest";
import { wrapper } from "../src/index.js";
import { build, evalModule } from "./utils.js";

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

it("does not wrap modules that don't match filter", async () => {
  const code = await build(
    wrapper({
      resolveId: {
        filter: {
          id: /^virtual:nonexistent$/,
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
    },
  });
});

it("wraps module twice", async () => {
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
    wrapper({
      resolveId: {
        filter: {
          id: /^virtual:bar$/,
        },
      },
      load(id) {
        return `
import mod from ${JSON.stringify(id)};
export default { ...mod, pizza: 'pizza' };
`;
      },
    }),
  );
  expect(code).toBeTypeOf(`string`);
  expect(await evalModule(code)).toStrictEqual({
    default: {
      bar: "bar",
      foo: "foo",
      pizza: "pizza",
    },
  });
});

it("wraps only matching modules when multiple wrappers are present", async () => {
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
export default { ...mod, wrapped: true };
`;
      },
    }),
    wrapper({
      resolveId: {
        filter: {
          id: /^virtual:other$/,
        },
      },
      load(id) {
        return `
import mod from ${JSON.stringify(id)};
export default { ...mod, shouldNotAppear: true };
`;
      },
    }),
  );
  expect(code).toBeTypeOf(`string`);
  expect(await evalModule(code)).toStrictEqual({
    default: {
      bar: "bar",
      wrapped: true,
    },
  });
});
