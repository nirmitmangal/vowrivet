function rt(e) {
  const t = Object.values(e).filter((r) => typeof r == "number");
  return Object.entries(e).filter(([r, o]) => t.indexOf(+r) === -1).map(([r, o]) => o);
}
function jt(e, t = "|") {
  return e.map((n) => An(n)).join(t);
}
function ot(e, t) {
  return typeof t == "bigint" ? t.toString() : t;
}
class uo {
  constructor(t) {
    this._getter = t, this._value = void 0;
  }
  get value() {
    const t = this._getter;
    return t !== void 0 && (this._value = t(), this._getter = void 0), this._value;
  }
}
function pt(e) {
  return new uo(e);
}
function co(e) {
  return e == null;
}
function ht(e) {
  const t = e.startsWith("^") ? 1 : 0, n = e.endsWith("$") ? e.length - 1 : e.length;
  return e.slice(t, n);
}
function ao(e, t) {
  const n = e / t, r = Math.round(n), o = 4 * Number.EPSILON * Math.max(Math.abs(n), 1);
  return Math.abs(n - r) < o ? 0 : n - r;
}
const Dt = /* @__PURE__ */ Symbol("evaluating");
function lo(e, t, n) {
  let r;
  Object.defineProperty(e, t, {
    get() {
      if (r !== Dt)
        return r === void 0 && (r = Dt, r = n()), r;
    },
    set(o) {
      Object.defineProperty(e, t, {
        value: o
        // configurable: true,
      });
    },
    configurable: !0
  });
}
function K(e, t, n) {
  Object.defineProperty(e, t, {
    value: n,
    writable: !0,
    enumerable: !0,
    configurable: !0
  });
}
function Sn(e) {
  const t = Object.getOwnPropertyDescriptor(e, "shape");
  return t?.get ? t.get.raw : t?.value;
}
function J(e) {
  return Sn(e._zod.def) ?? e._zod.def.shape;
}
function In(e, t, n) {
  Object.defineProperty(e, t, {
    get() {
      const r = n();
      return K(this, t, r), r;
    },
    enumerable: !0,
    configurable: !0
  });
}
function Pn(e, t, n) {
  t in e ? K(e, t, n) : e[t] = n;
}
function te(e, t, n, r) {
  const o = J(t);
  for (const i of n) {
    const s = Object.getOwnPropertyDescriptor(o, i);
    s.enumerable && (s.get ? In(e, i, () => {
      const u = t._zod.def.shape[i];
      return r ? r(u, i) : u;
    }) : Pn(e, i, r ? r(s.value, i) : s.value));
  }
}
function fo(e, t) {
  for (const n of Reflect.ownKeys(t)) {
    const r = Object.getOwnPropertyDescriptor(t, n);
    r.enumerable && (r.get ? In(e, n, () => t[n]) : Pn(e, n, r.value));
  }
}
function j(...e) {
  const t = {};
  for (const n of e) {
    const r = Object.getOwnPropertyDescriptors(n);
    Object.assign(t, r);
  }
  return Object.defineProperties({}, t);
}
function po(e) {
  return JSON.stringify(e);
}
function ho(e) {
  return e.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}
const Zn = "captureStackTrace" in Error ? Error.captureStackTrace : (...e) => {
};
function Se(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
const mo = /* @__PURE__ */ pt(() => {
  if (M.jitless || typeof navigator < "u" && navigator?.userAgent?.includes("Cloudflare"))
    return !1;
  try {
    const e = Function;
    return new e(""), !0;
  } catch {
    return !1;
  }
});
function ne(e) {
  if (Se(e) === !1)
    return !1;
  const t = e.constructor;
  if (t === void 0 || typeof t != "function")
    return !0;
  const n = t.prototype;
  return !(Se(n) === !1 || Object.prototype.hasOwnProperty.call(n, "isPrototypeOf") === !1);
}
function En(e) {
  return ne(e) ? { ...e } : Array.isArray(e) ? [...e] : e instanceof Map ? new Map(e) : e instanceof Set ? new Set(e) : e;
}
const _o = /* @__PURE__ */ new Set(["string", "number", "symbol"]);
function re(e) {
  return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function Q(e, t, n) {
  const r = new e._zod.constr(t ?? e._zod.def);
  return (!t || n?.parent) && (r._zod.parent = e), r;
}
function _(e) {
  const t = e;
  if (!t)
    return {};
  if (typeof t == "string")
    return { error: () => t };
  if (t?.message !== void 0) {
    if (t?.error !== void 0)
      throw new Error("Cannot specify both `message` and `error` params");
    t.error = t.message;
  }
  return delete t.message, typeof t.error == "string" ? { ...t, error: () => t.error } : t;
}
function An(e) {
  return typeof e == "bigint" ? e.toString() + "n" : typeof e == "string" ? `"${e}"` : `${e}`;
}
function go(e) {
  return Object.keys(e).filter((t) => e[t]._zod.optin !== void 0 && e[t]._zod.optout === "optional");
}
const Nn = {
  safeint: [Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER],
  int32: [-2147483648, 2147483647],
  uint32: [0, 4294967295],
  float32: [-34028234663852886e22, 34028234663852886e22],
  float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
}, vo = {
  int64: [/* @__PURE__ */ BigInt("-9223372036854775808"), /* @__PURE__ */ BigInt("9223372036854775807")],
  uint64: [/* @__PURE__ */ BigInt(0), /* @__PURE__ */ BigInt("18446744073709551615")]
};
function yo(e, t) {
  const n = e._zod.def, r = n.checks;
  if (r && r.length > 0)
    throw new Error(".pick() cannot be used on object schemas containing refinements");
  const i = {};
  return te(i, e, Le(e, t)), Q(e, j(n, { shape: i, checks: [] }));
}
function Le(e, t) {
  const n = J(e), r = [];
  for (const o of Reflect.ownKeys(t)) {
    if (!Object.getOwnPropertyDescriptor(n, o)?.enumerable)
      throw new Error(`Unrecognized key: "${String(o)}"`);
    t[o] && r.push(o);
  }
  return r;
}
function bo(e, t) {
  const n = e._zod.def, r = n.checks;
  if (r && r.length > 0)
    throw new Error(".omit() cannot be used on object schemas containing refinements");
  const i = new Set(Le(e, t)), s = {};
  return te(s, e, Reflect.ownKeys(J(e)).filter((u) => !i.has(u))), Q(e, j(n, { shape: s, checks: [] }));
}
function wo(e, t) {
  if (!ne(t))
    throw new Error("Invalid input to extend: expected a plain object");
  const n = e._zod.def.checks;
  if (n && n.length > 0) {
    const o = J(e);
    for (const i of Reflect.ownKeys(t))
      if (Object.getOwnPropertyDescriptor(o, i) !== void 0)
        throw new Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
  }
  return Q(e, j(e._zod.def, { shape: Tn(e, t) }));
}
function Tn(e, t) {
  const n = {};
  return te(n, e, Reflect.ownKeys(J(e))), fo(n, t), n;
}
function zo(e, t) {
  if (!ne(t))
    throw new Error("Invalid input to safeExtend: expected a plain object");
  return Q(e, j(e._zod.def, { shape: Tn(e, t) }));
}
function ko(e, t) {
  if (!t?._zod?.def)
    throw new Error("Invalid input to merge: expected an object schema. To merge a plain shape, use `.extend()`.");
  if (e._zod.def.checks?.length)
    throw new Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");
  const n = {};
  te(n, e, Reflect.ownKeys(J(e))), te(n, t, Reflect.ownKeys(J(t)));
  const r = j(e._zod.def, {
    shape: n,
    get catchall() {
      return t._zod.def.catchall;
    },
    checks: t._zod.def.checks ?? []
  });
  return Q(e, r);
}
function Ct(e, t, n, r = "partial") {
  const i = t._zod.def.checks;
  if (i && i.length > 0)
    throw new Error(`.${r}() cannot be used on object schemas containing refinements`);
  const u = n ? new Set(Le(t, n)) : void 0, c = {};
  return te(c, t, Reflect.ownKeys(J(t)), e && ((a, l) => u && !u.has(l) ? a : new e({ type: "optional", innerType: a }))), Q(t, j(t._zod.def, { shape: c, checks: [] }));
}
function Oo(e, t, n) {
  const r = n ? new Set(Le(t, n)) : void 0, o = {};
  return te(o, t, Reflect.ownKeys(J(t)), (i, s) => (
    // overwrite with non-optional
    r && !r.has(s) ? i : new e({ type: "nonoptional", innerType: i })
  )), Q(t, j(t._zod.def, { shape: o }));
}
function L(e, t = 0) {
  if (e.aborted === !0)
    return !0;
  for (let n = t; n < e.issues.length; n++)
    if (e.issues[n]?.continue !== !0)
      return !0;
  return !1;
}
function $o(e, t = 0) {
  if (e.aborted === !0)
    return !0;
  for (let n = t; n < e.issues.length; n++)
    if (e.issues[n]?.continue === !1)
      return !0;
  return !1;
}
function W(e, t) {
  return t.map((n) => {
    var r;
    return (r = n).path ?? (r.path = []), n.path.unshift(e), n;
  });
}
function ae(e) {
  return typeof e == "string" ? e : e?.message;
}
function Mt(e) {
  const t = [];
  for (const n of e ?? []) {
    const r = n._zod.def;
    if (!/_(length|size)$|_equals$/.test(r.check))
      break;
    const o = r.maximum ?? r.length ?? r.size;
    o >= 0 && t.push([o, n]);
  }
  return t;
}
function it(e, t, n) {
  var r;
  for (let o = t; o < e.length; o++)
    (r = e[o]).schema ?? (r.schema = n);
}
function G(e, t, n) {
  var r;
  const o = e.inst?._zod?.traits;
  o?.has("$ZodType") && (o.has("$ZodCheck") ? (r = e).schema ?? (r.schema = e.inst) : e.schema = e.inst);
  const i = e.schema !== e.inst ? e.schema?._zod.def?.error : void 0, s = e.message ? e.message : ae(e.inst?._zod.def?.error?.(e)) ?? ae(i?.(e)) ?? ae(t?.error?.(e)) ?? ae(n.customError?.(e)) ?? ae(n.localeError?.(e)) ?? "Invalid input", u = {};
  for (const c of Object.keys(e))
    c === "inst" || c === "schema" || c === "continue" || c === "input" || c === "__proto__" || (u[c] = e[c]);
  return u.path ?? (u.path = []), u.message = s, t?.reportInput && (u.input = e.input), u;
}
const So = /[\uD800-\uDBFF]/;
function mt(e) {
  const t = e.length;
  if (!So.test(e))
    return t;
  let n = t;
  for (let r = 0; r < t - 1; r++)
    (e.charCodeAt(r) & 64512) === 55296 && (e.charCodeAt(r + 1) & 64512) === 56320 && (n--, r++);
  return n;
}
function _t(e) {
  return Array.isArray(e) ? "array" : typeof e == "string" ? "string" : "unknown";
}
function Io(e) {
  const t = typeof e;
  switch (t) {
    case "number":
      return Number.isNaN(e) ? "nan" : "number";
    case "object": {
      if (e === null)
        return "null";
      if (Array.isArray(e))
        return "array";
      const n = e;
      if (n && Object.getPrototypeOf(n) !== Object.prototype && "constructor" in n && n.constructor)
        return n.constructor.name;
    }
  }
  return t;
}
function he(...e) {
  const [t, n, r] = e;
  return typeof t == "string" ? {
    message: t,
    code: "custom",
    input: n,
    inst: r
  } : { ...t };
}
function Po(e, t) {
  for (const n in t) {
    const r = Object.getOwnPropertyDescriptor(t, n);
    r.get ? Object.defineProperty(e, n, { ...r, enumerable: !1 }) : Zo(e, n, r.value);
  }
}
function Y(e, t, n, r = !0) {
  return Object.defineProperty(e, t, { configurable: !0, writable: !0, enumerable: r, value: n }), n;
}
function Rn(e, t, n) {
  return Y(e, t, n, !1);
}
function jn(e, t) {
  for (const n in e) {
    const r = e[n];
    Object.defineProperty(t, n, {
      configurable: !0,
      enumerable: !0,
      get() {
        return Y(this, n, r(this));
      },
      set(o) {
        Y(this, n, o);
      }
    });
  }
  return t;
}
function Zo(e, t, n) {
  Object.defineProperty(e, t, {
    configurable: !0,
    get() {
      return this == null ? n : Y(this, t, n.bind(this));
    },
    set(r) {
      Y(this, t, r);
    }
  });
}
function Eo(e, t) {
  const n = Object.getPrototypeOf(e);
  return t in n ? void 0 : n;
}
let We, B = !1;
const Ao = {
  configurable: !0,
  get() {
    B = !0;
  }
};
function b(e, t, n) {
  const r = Object.getPrototypeOf(e._zod);
  if (t in r && We !== e._zod) {
    We = void 0;
    return;
  }
  We = e._zod, Object.defineProperty(r, t, {
    configurable: !0,
    get() {
      Object.defineProperty(this, t, Ao);
      const o = B;
      B = !1;
      try {
        const i = n(this);
        return B ? delete this[t] : Object.defineProperty(this, t, { configurable: !0, writable: !0, value: i }), B = B || o, i;
      } catch (i) {
        throw delete this[t], B = B || o, i;
      }
    },
    set(o) {
      Object.defineProperty(this, t, { configurable: !0, writable: !0, value: o });
    }
  });
}
function No(e, t, n, r) {
  const o = Eo(e, t);
  o && Object.defineProperty(o, t, {
    configurable: !0,
    get() {
      const i = { configurable: !0, writable: !0, enumerable: r, value: void 0 };
      return Object.defineProperty(this, t, i), i.value = n(this), Object.defineProperty(this, t, i), i.value;
    },
    set(i) {
      Object.defineProperty(this, t, { configurable: !0, writable: !0, enumerable: r, value: i });
    }
  });
}
const To = "~constantCatch";
function Ro(e) {
  const t = () => e;
  return t[To] = !0, t;
}
var Ut;
const Ge = { value: void 0, enumerable: !1 };
let Lt = "captureStackTrace" in Error ? Error : null;
function jo(e) {
  const t = Lt;
  if (t) {
    const n = t.stackTraceLimit;
    if (typeof n == "number") {
      try {
        t.stackTraceLimit = 0;
      } catch {
        return Lt = null, new e();
      }
      try {
        return new e();
      } finally {
        t.stackTraceLimit = n;
      }
    }
  }
  return new e();
}
function f(e, t, n, r) {
  const o = {};
  function i(h) {
    this.def = h, this.constr = d, this.traits = /* @__PURE__ */ new Set();
  }
  i.prototype = o;
  const s = n, u = s && /* @__PURE__ */ new WeakSet();
  function c(h, p) {
    if (h._zod) {
      if (h._zod.traits.has(e))
        return;
    } else {
      Ge.value = new i(p);
      try {
        Object.defineProperty(h, "_zod", Ge);
      } finally {
        Ge.value = void 0;
      }
    }
    if (h._zod.traits.add(e), t(h, p), u) {
      const g = Object.getPrototypeOf(h), v = h._zod.constr.prototype;
      let w = g;
      for (; w && w !== v; )
        w = Object.getPrototypeOf(w);
      const N = w ?? g;
      u.has(N) || (u.add(N), Po(N, s));
    }
    const m = d.prototype;
    for (const g in m)
      Object.prototype.hasOwnProperty.call(m, g) && (g in h || (h[g] = m[g].bind(h)));
  }
  const a = r?.Parent ?? Object;
  class l extends a {
  }
  Object.defineProperty(l, "name", { value: e });
  function d(h) {
    const p = r?.Parent ? jo(l) : this;
    c(p, h);
    const m = p._zod.deferred;
    if (m) {
      for (const v of m)
        v();
      p._zod.deferred = void 0;
    }
    const g = globalThis.__zod_globalConfig?.postProcessor;
    return g && g(p), p;
  }
  return Object.defineProperty(d, "init", { value: c }), Object.defineProperty(d, Symbol.hasInstance, {
    value: (h) => r?.Parent && h instanceof r.Parent ? !0 : h?._zod?.traits?.has(e)
  }), Object.defineProperty(d, "name", { value: e }), d;
}
class ee extends Error {
  constructor() {
    super("Encountered Promise during synchronous parse. Use .parseAsync() instead.");
  }
}
class Dn extends Error {
  constructor(t) {
    super(`Encountered unidirectional transform during encode: ${t}`), this.name = "ZodEncodeError";
  }
}
(Ut = globalThis).__zod_globalConfig ?? (Ut.__zod_globalConfig = {});
const M = globalThis.__zod_globalConfig;
function F(e) {
  return e && Object.assign(M, e), M;
}
function Do() {
  const e = this._zod;
  return e.message ?? (e.message = JSON.stringify(e.def, ot, 2)), e.message;
}
function Co(e) {
  this._zod.message = e;
}
const Mo = {
  get: Do,
  set: Co,
  enumerable: !0,
  configurable: !0
}, Ye = { value: void 0, enumerable: !1 }, xt = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]), Cn = (e, t) => {
  e.name = "$ZodError", Ye.value = t, Object.defineProperty(e, "issues", Ye), Ye.value = void 0, Object.defineProperty(e, "message", Mo);
  const n = Object.getPrototypeOf(e);
  xt.has(n) || (xt.add(n), Object.defineProperty(n, "toString", {
    configurable: !0,
    enumerable: !1,
    get() {
      const r = () => this.message;
      return Object.defineProperty(this, "toString", { value: r, configurable: !0, writable: !0 }), r;
    },
    set(r) {
      Object.defineProperty(this, "toString", { value: r, configurable: !0, writable: !0 });
    }
  }));
}, Uo = f("$ZodError", Cn), Mn = f("$ZodError", Cn, void 0, {
  Parent: Error
});
function Lo(e, t, n) {
  return Object.prototype.hasOwnProperty.call(e, t) || (t === "__proto__" ? Object.defineProperty(e, t, { value: n(), writable: !0, enumerable: !0, configurable: !0 }) : e[t] = n()), e[t];
}
function xo(e, t = (n) => n.message) {
  const n = {}, r = [];
  for (const o of e.issues)
    o.path.length > 0 ? Lo(n, o.path[0], () => []).push(t(o)) : r.push(t(o));
  return { formErrors: r, fieldErrors: n };
}
function Fo(e, t = (n) => n.message) {
  const n = { _errors: [] }, r = (o, i = []) => {
    for (const s of o.issues)
      if (s.code === "invalid_union" && s.errors.length)
        s.errors.map((u) => r({ issues: u }, [...i, ...s.path]));
      else if (s.code === "invalid_key")
        r({ issues: s.issues }, [...i, ...s.path]);
      else if (s.code === "invalid_element")
        r({ issues: s.issues }, [...i, ...s.path]);
      else {
        const u = [...i, ...s.path];
        if (u.length === 0)
          n._errors.push(t(s));
        else {
          let c = n, a = 0;
          for (; a < u.length; ) {
            const l = u[a], d = a === u.length - 1;
            if (l === "_errors") {
              d && c._errors.push(t(s)), a++;
              continue;
            }
            Object.prototype.hasOwnProperty.call(c, l) || Object.defineProperty(c, l, {
              value: { _errors: [] },
              enumerable: !0,
              writable: !0,
              configurable: !0
            });
            const h = c[l];
            d && h._errors.push(t(s)), c = h, a++;
          }
        }
      }
  };
  return r(e), n;
}
function xe(e, t) {
  return { callee: t?.callee ?? e, Err: t?.Err };
}
const Fe = (e) => {
  const t = (n, r, o, i) => {
    const s = o ? { ...o, async: !1 } : { async: !1 }, u = n._zod.run({ value: r, issues: [] }, s);
    if (u instanceof Promise)
      throw new ee();
    if (u.issues.length) {
      const c = new (i?.Err ?? e)(u.issues.map((a) => G(a, s, F())));
      throw Zn(c, i?.callee ?? t), c;
    }
    return u.value;
  };
  return t;
}, Ft = /* @__PURE__ */ Fe(Mn), Je = (e) => {
  const t = async (n, r, o, i) => {
    const s = o ? { ...o, async: !0 } : { async: !0 };
    let u = n._zod.run({ value: r, issues: [] }, s);
    if (u instanceof Promise && (u = await u), u.issues.length) {
      const c = new (i?.Err ?? e)(u.issues.map((a) => G(a, s, F())));
      throw Zn(c, i?.callee ?? t), c;
    }
    return u.value;
  };
  return t;
}, Jt = /* @__PURE__ */ Je(Mn), gt = (e) => (t, n, r) => {
  const o = r ? { ...r, async: !1 } : { async: !1 }, i = t._zod.run({ value: n, issues: [] }, o);
  if (i instanceof Promise)
    throw new ee();
  return i.issues.length ? Un(e, i.issues, o) : { success: !0, data: i.value };
};
function Un(e, t, n) {
  let r;
  return {
    success: !1,
    get error() {
      return r || (r = new e(t.map((o) => G(o, n, F()))), t = void 0, n = void 0), r;
    },
    set error(o) {
      r = o, t = void 0, n = void 0;
    }
  };
}
const vt = (e) => async (t, n, r) => {
  const o = r ? { ...r, async: !0 } : { async: !0 };
  let i = t._zod.run({ value: n, issues: [] }, o);
  return i instanceof Promise && (i = await i), i.issues.length ? Un(e, i.issues, o) : { success: !0, data: i.value };
}, Jo = /* @__PURE__ */ Symbol.for("zod.compile.invalid"), qo = /* @__PURE__ */ Symbol.for("zod.compile.fallback"), Vo = ((e, t, n) => {
  const r = e._zod.bag.validator;
  if (r !== void 0) {
    if (r(t) !== Jo)
      return !0;
    if (r.definite === !0 && n === void 0)
      return !1;
  }
  return Ko(e, t, n);
});
function Ko(e, t, n) {
  const r = n ? { ...n, async: !1, abortEarly: !0 } : { async: !1, abortEarly: !0 }, o = e._zod.bag.fallbackRun;
  let i;
  if (o ? (r[qo] = !0, i = o({ value: t, issues: [] }, r)) : i = e._zod.run({ value: t, issues: [] }, r), i instanceof Promise)
    throw new ee();
  return i.issues.length === 0;
}
const Bo = async (e, t, n) => {
  const r = n ? { ...n, async: !0, abortEarly: !0 } : { async: !0, abortEarly: !0 };
  let o = e._zod.run({ value: t, issues: [] }, r);
  return o instanceof Promise && (o = await o), o.issues.length === 0;
}, Wo = (e) => {
  const t = Fe(e), n = (r, o, i, s) => {
    const u = i ? { ...i, direction: "backward" } : { direction: "backward" };
    return t(r, o, u, xe(n, s));
  };
  return n;
}, Go = (e) => {
  const t = Fe(e), n = (r, o, i, s) => t(r, o, i, xe(n, s));
  return n;
}, Yo = (e) => {
  const t = Je(e), n = async (r, o, i, s) => {
    const u = i ? { ...i, direction: "backward" } : { direction: "backward" };
    return await t(r, o, u, xe(n, s));
  };
  return n;
}, Xo = (e) => {
  const t = Je(e), n = async (r, o, i, s) => await t(r, o, i, xe(n, s));
  return n;
}, Ho = (e) => (t, n, r) => {
  const o = r ? { ...r, direction: "backward" } : { direction: "backward" };
  return gt(e)(t, n, o);
}, Qo = (e) => (t, n, r) => gt(e)(t, n, r), ei = (e) => async (t, n, r) => {
  const o = r ? { ...r, direction: "backward" } : { direction: "backward" };
  return vt(e)(t, n, o);
}, ti = (e) => async (t, n, r) => vt(e)(t, n, r), ni = /^[cC][0-9a-z]{6,}$/, ri = /^[0-9a-z]+$/, oi = /^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/, ii = /^[0-9a-vA-V]{20}$/, si = /^[A-Za-z0-9]{27}$/, ui = /^[a-zA-Z0-9_-]{21}$/;
function ci(e) {
  return new RegExp(`^[a-zA-Z0-9_-]{${e}}$`);
}
const ai = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/, li = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/, qt = (e) => e ? new RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${e}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`) : /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/, fi = /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/, di = "^(?=[\\s\\S]*[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\u20E3])[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$";
function pi() {
  return new RegExp(di, "u");
}
const hi = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/, mi = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/, _i = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/, gi = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/, vi = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/, yi = /^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/, bi = /^https?$/, wi = /^\+[1-9]\d{6,14}$/, Ln = "(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))";
function zi(e) {
  return new RegExp(`^${e}$`);
}
const ki = /* @__PURE__ */ zi(Ln);
function st(e) {
  const t = "(?:[01]\\d|2[0-3]):[0-5]\\d";
  return typeof e.precision == "number" ? e.precision === -1 ? `${t}` : e.precision === 0 ? `${t}:[0-5]\\d` : `${t}:[0-5]\\d\\.\\d{${e.precision}}` : e.seconds ? `${t}:[0-5]\\d(?:\\.\\d+)?` : `${t}(?::[0-5]\\d(?:\\.\\d+)?)?`;
}
function Oi(e) {
  return new RegExp(`^${st(e)}$`);
}
function $i(e) {
  const t = ["Z"];
  e.offset && t.push("([+-](?:[01]\\d|2[0-3]):[0-5]\\d)");
  const n = `${st({ precision: e.precision, seconds: !0 })}(?:${t.join("|")})`, r = e.local ? `${n}|${st({ precision: e.precision })}` : n;
  return new RegExp(`^${Ln}T(?:${r})$`);
}
const Si = /^[\s\S]{0,}$/, Ii = /^-?\d+$/, yt = /^-?\d+(?:\.\d+)?$/, Pi = /^(?:true|false)$/i, Zi = /^null$/i, Ei = /^[^A-Z]*$/, Ai = /^[^a-z]*$/, R = /* @__PURE__ */ f("$ZodCheck", (e, t) => {
  var n;
  e._zod ?? (e._zod = {}), e._zod.def = t, (n = e._zod).onattach ?? (n.onattach = []);
}), bt = (e) => {
  const t = e.value;
  return !co(t) && t.length !== void 0;
}, Ie = {
  number: "number",
  bigint: "bigint",
  object: "date"
}, xn = /* @__PURE__ */ f("$ZodCheckLessThan", (e, t) => {
  R.init(e, t);
  const n = Ie[typeof t.value];
  e._zod.check = (r) => {
    (t.inclusive ? r.value <= t.value : r.value < t.value) || r.issues.push({
      origin: Ie[typeof r.value] ?? n,
      code: "too_big",
      maximum: typeof t.value == "object" ? t.value.getTime() : t.value,
      input: r.value,
      inclusive: t.inclusive,
      inst: e,
      continue: !t.abort
    });
  };
}), Fn = /* @__PURE__ */ f("$ZodCheckGreaterThan", (e, t) => {
  R.init(e, t);
  const n = Ie[typeof t.value];
  e._zod.check = (r) => {
    (t.inclusive ? r.value >= t.value : r.value > t.value) || r.issues.push({
      origin: Ie[typeof r.value] ?? n,
      code: "too_small",
      minimum: typeof t.value == "object" ? t.value.getTime() : t.value,
      input: r.value,
      inclusive: t.inclusive,
      inst: e,
      continue: !t.abort
    });
  };
}), Ni = /* @__PURE__ */ f("$ZodCheckMultipleOf", (e, t) => {
  R.init(e, t), e._zod.check = (n) => {
    if (typeof n.value != typeof t.value)
      throw new Error("Cannot mix number and bigint in multiple_of check.");
    (typeof n.value == "bigint" ? (
      // `value % 0n` throws, and nothing is a multiple of zero — the number branch already fails this way via NaN
      t.value !== BigInt(0) && n.value % t.value === BigInt(0)
    ) : ao(n.value, t.value) === 0) || n.issues.push({
      origin: typeof n.value,
      code: "not_multiple_of",
      divisor: t.value,
      input: n.value,
      inst: e,
      continue: !t.abort
    });
  };
}), Ti = /* @__PURE__ */ f("$ZodCheckNumberFormat", (e, t) => {
  R.init(e, t), t.format = t.format || "float64";
  const n = t.format?.includes("int"), r = n ? "int" : "number", [o, i] = Nn[t.format];
  e._zod.check = (s) => {
    const u = s.value;
    if (n) {
      if (!Number.isInteger(u)) {
        s.issues.push({
          expected: r,
          format: t.format,
          code: "invalid_type",
          continue: !1,
          input: u,
          inst: e
        });
        return;
      }
      if (!Number.isSafeInteger(u)) {
        u > 0 ? s.issues.push({
          input: u,
          code: "too_big",
          maximum: Number.MAX_SAFE_INTEGER,
          note: "Integers must be within the safe integer range.",
          inst: e,
          origin: r,
          inclusive: !0,
          continue: !t.abort
        }) : s.issues.push({
          input: u,
          code: "too_small",
          minimum: Number.MIN_SAFE_INTEGER,
          note: "Integers must be within the safe integer range.",
          inst: e,
          origin: r,
          inclusive: !0,
          continue: !t.abort
        });
        return;
      }
    }
    u < o && s.issues.push({
      origin: "number",
      input: u,
      code: "too_small",
      minimum: o,
      inclusive: !0,
      inst: e,
      continue: !t.abort
    }), u > i && s.issues.push({
      origin: "number",
      input: u,
      code: "too_big",
      maximum: i,
      inclusive: !0,
      inst: e,
      continue: !t.abort
    });
  };
}), Ri = /* @__PURE__ */ f("$ZodCheckMaxLength", (e, t) => {
  var n;
  R.init(e, t), (n = e._zod.def).when ?? (n.when = bt), e._zod.check = (r) => {
    const o = r.value, i = o.length;
    if ((typeof o == "string" && i > t.maximum ? mt(o) : i) <= t.maximum)
      return;
    const u = _t(o);
    r.issues.push({
      origin: u,
      code: "too_big",
      maximum: t.maximum,
      inclusive: !0,
      input: o,
      inst: e,
      continue: !t.abort
    });
  };
}), ji = /* @__PURE__ */ f("$ZodCheckMinLength", (e, t) => {
  var n;
  R.init(e, t), (n = e._zod.def).when ?? (n.when = bt), e._zod.check = (r) => {
    const o = r.value, i = o.length;
    if ((typeof o == "string" && i >= t.minimum && i < t.minimum * 2 ? mt(o) : i) >= t.minimum)
      return;
    const u = _t(o);
    r.issues.push({
      origin: u,
      code: "too_small",
      minimum: t.minimum,
      inclusive: !0,
      input: o,
      inst: e,
      continue: !t.abort
    });
  };
}), Di = /* @__PURE__ */ f("$ZodCheckLengthEquals", (e, t) => {
  var n;
  R.init(e, t), (n = e._zod.def).when ?? (n.when = bt), e._zod.check = (r) => {
    const o = r.value, i = o.length, s = typeof o == "string" && i >= t.length && i <= t.length * 2 ? mt(o) : i;
    if (s === t.length)
      return;
    const u = _t(o), c = s > t.length;
    r.issues.push({
      origin: u,
      ...c ? { code: "too_big", maximum: t.length } : { code: "too_small", minimum: t.length },
      inclusive: !0,
      exact: !0,
      input: r.value,
      inst: e,
      continue: !t.abort
    });
  };
}), qe = /* @__PURE__ */ f("$ZodCheckStringFormat", (e, t) => {
  var n, r;
  R.init(e, t), t.pattern ? (n = e._zod).check ?? (n.check = (o) => {
    t.pattern.lastIndex = 0, !t.pattern.test(o.value) && o.issues.push({
      origin: "string",
      code: "invalid_format",
      format: t.format,
      input: o.value,
      ...t.pattern ? { pattern: t.pattern.toString() } : {},
      inst: e,
      continue: !t.abort
    });
  }) : (r = e._zod).check ?? (r.check = () => {
  });
}), Ci = /* @__PURE__ */ f("$ZodCheckRegex", (e, t) => {
  qe.init(e, t), e._zod.check = (n) => {
    t.pattern.lastIndex = 0, !t.pattern.test(n.value) && n.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "regex",
      input: n.value,
      pattern: t.pattern.toString(),
      inst: e,
      continue: !t.abort
    });
  };
}), Mi = /* @__PURE__ */ f("$ZodCheckLowerCase", (e, t) => {
  t.pattern ?? (t.pattern = Ei), qe.init(e, t);
}), Ui = /* @__PURE__ */ f("$ZodCheckUpperCase", (e, t) => {
  t.pattern ?? (t.pattern = Ai), qe.init(e, t);
}), Li = /* @__PURE__ */ f("$ZodCheckIncludes", (e, t) => {
  R.init(e, t);
  const n = re(t.includes), r = new RegExp(typeof t.position == "number" ? `^.{${t.position},}${n}` : n);
  t.pattern = r, e._zod.check = (o) => {
    o.value.includes(t.includes, t.position) || o.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "includes",
      includes: t.includes,
      input: o.value,
      inst: e,
      continue: !t.abort
    });
  };
}), xi = /* @__PURE__ */ f("$ZodCheckStartsWith", (e, t) => {
  R.init(e, t);
  const n = new RegExp(`^${re(t.prefix)}.*`);
  t.pattern ?? (t.pattern = n), e._zod.check = (r) => {
    r.value.startsWith(t.prefix) || r.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "starts_with",
      prefix: t.prefix,
      input: r.value,
      inst: e,
      continue: !t.abort
    });
  };
}), Fi = /* @__PURE__ */ f("$ZodCheckEndsWith", (e, t) => {
  R.init(e, t);
  const n = new RegExp(`.*${re(t.suffix)}$`);
  t.pattern ?? (t.pattern = n), e._zod.check = (r) => {
    r.value.endsWith(t.suffix) || r.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "ends_with",
      suffix: t.suffix,
      input: r.value,
      inst: e,
      continue: !t.abort
    });
  };
}), Ji = /* @__PURE__ */ f("$ZodCheckOverwrite", (e, t) => {
  R.init(e, t), e._zod.check = (n) => {
    n.value = t.tx(n.value);
  };
});
class qi {
  constructor(t = [], n = {}) {
    this.content = [], this.indent = 0, this.args = t, this.closed = n;
  }
  // the compiler catches a child's throw and keeps writing into this doc, so the indent has to unwind with it
  indented(t) {
    this.indent += 1;
    try {
      t(this);
    } finally {
      this.indent -= 1;
    }
  }
  write(t) {
    if (typeof t == "function") {
      t(this, { execution: "sync" }), t(this, { execution: "async" });
      return;
    }
    const r = t.split(`
`).filter((s) => s), o = Math.min(...r.map((s) => s.length - s.trimStart().length)), i = r.map((s) => s.slice(o)).map((s) => " ".repeat(this.indent * 2) + s);
    for (const s of i)
      this.content.push(s);
  }
  compile() {
    const t = Function, n = this?.content ?? [""];
    return new t(...Object.keys(this.closed), `return function (${this.args.join(", ")}) {
${n.join(`
`)}
};`)(...Object.values(this.closed));
  }
}
const Vi = {
  major: 4,
  minor: 6,
  patch: 7
}, z = /* @__PURE__ */ f("$ZodType", (e, t) => {
  var n;
  e ?? (e = {}), e._zod.def = t, e._zod.bag = e._zod.bag || {}, e._zod.version = Vi;
  const r = e._zod.def.checks, o = e._zod.traits.has("$ZodCheck") ? [e, ...r ?? []] : r?.length ? [...r] : [];
  for (const i of o)
    for (const s of i._zod.onattach)
      s(e);
  if (o.length === 0)
    (n = e._zod).deferred ?? (n.deferred = []), e._zod.deferred?.push(() => {
      e._zod.run = e._zod.parse;
    });
  else {
    const i = (u, c, a) => {
      if (u.memo)
        return u;
      let l = L(u), d;
      for (const h of c) {
        if (h._zod.def.when) {
          if ($o(u) || !h._zod.def.when(u))
            continue;
        } else if (l)
          continue;
        const p = u.issues.length, m = h._zod.check(u);
        if (m instanceof Promise && a?.async === !1)
          throw new ee();
        if (d || m instanceof Promise)
          d = (d ?? Promise.resolve()).then(async () => {
            await m, u.issues.length !== p && (it(u.issues, p, e), l || (l = L(u, p)));
          });
        else {
          if (u.issues.length === p)
            continue;
          it(u.issues, p, e), l || (l = L(u, p));
        }
      }
      return d ? d.then(() => u) : u;
    }, s = (u, c, a) => {
      if (L(u))
        return u.aborted = !0, u;
      const l = i(c, o, a);
      if (l instanceof Promise) {
        if (a.async === !1)
          throw new ee();
        return l.then((d) => e._zod.parse(d, a));
      }
      return e._zod.parse(l, a);
    };
    e._zod.run = (u, c) => {
      if (c.skipChecks)
        return e._zod.parse(u, c);
      if (c.direction === "backward") {
        const l = e._zod.parse({ value: u.value, issues: [] }, { ...c, skipChecks: !0 });
        return l instanceof Promise ? l.then((d) => s(d, u, c)) : s(l, u, c);
      }
      const a = e._zod.parse(u, c);
      if (a instanceof Promise) {
        if (c.async === !1)
          throw new ee();
        return a.then((l) => i(l, o, c));
      }
      return i(a, o, c);
    };
  }
}, {
  // Wrappers extend this by installing a richer factory over it; reading it eagerly would defeat the laziness.
  get "~standard"() {
    return Rn(this, "~standard", qn(this));
  },
  set "~standard"(e) {
    Y(this, "~standard", e);
  }
}), Jn = (e, t) => e.issues.length ? { issues: e.issues.map((n) => G(n, t, F())) } : { value: e.value };
async function Ki(e, t) {
  const n = { async: !0 };
  return Jn(await e._zod.run({ value: t, issues: [] }, n), n);
}
function qn(e) {
  return {
    validate: (t) => {
      const n = { async: !1 };
      try {
        const r = e._zod.run({ value: t, issues: [] }, n);
        if (!(r instanceof Promise))
          return Jn(r, n);
      } catch {
      }
      return Ki(e, t);
    },
    vendor: "zod",
    version: 1
  };
}
const wt = /* @__PURE__ */ f("$ZodString", (e, t) => {
  z.init(e, t), e._zod.pattern = t.pattern ?? Si, e._zod.parse = (n, r) => {
    if (t.coerce)
      try {
        n.value = String(n.value);
      } catch {
      }
    return typeof n.value == "string" || n.issues.push({
      expected: "string",
      code: "invalid_type",
      input: n.value,
      inst: e
    }), n;
  };
}), I = /* @__PURE__ */ f("$ZodStringFormat", (e, t) => {
  qe.init(e, t), wt.init(e, t);
}), Bi = /* @__PURE__ */ f("$ZodGUID", (e, t) => {
  t.pattern ?? (t.pattern = li), I.init(e, t);
}), Wi = /* @__PURE__ */ f("$ZodUUID", (e, t) => {
  if (t.version) {
    const r = {
      v1: 1,
      v2: 2,
      v3: 3,
      v4: 4,
      v5: 5,
      v6: 6,
      v7: 7,
      v8: 8
    }[t.version];
    if (r === void 0)
      throw new Error(`Invalid UUID version: "${t.version}"`);
    t.pattern ?? (t.pattern = qt(r));
  } else
    t.pattern ?? (t.pattern = qt());
  I.init(e, t);
}), Gi = /* @__PURE__ */ f("$ZodEmail", (e, t) => {
  t.pattern ?? (t.pattern = fi), I.init(e, t);
}), Vn = 1, Pe = 2;
function Kn(e) {
  try {
    return typeof URL < "u" && typeof URL.canParse == "function" ? URL.canParse(e) : (new URL(e), !0);
  } catch {
    return !1;
  }
}
function Yi(e, t) {
  return !("normalize" in t) && !("hostname" in t) && !("protocol" in t) ? Kn(e) || Pe : Xi(e, t);
}
function Xi(e, t) {
  if (!t.normalize && t.protocol?.source === bi.source && !/^https?:\/\//i.test(e))
    return Vn;
  try {
    if (typeof URL < "u") {
      const n = URL;
      if (typeof n.parse == "function")
        return n.parse(e) ?? Pe;
    }
    return new URL(e);
  } catch {
    return Pe;
  }
}
const Hi = /[\t\n\r]/g;
function Vt(e) {
  return e.replace(Hi, "");
}
function Qi(e, t) {
  return t.lastIndex = 0, t.test(e.hostname);
}
function es(e, t) {
  return t.lastIndex = 0, t.test(e.protocol.endsWith(":") ? e.protocol.slice(0, -1) : e.protocol);
}
const ts = /* @__PURE__ */ f("$ZodURL", (e, t) => {
  I.init(e, t), e._zod.check = (n) => {
    try {
      const r = n.value.trim(), o = Yi(r, t);
      if (o === Vn) {
        n.issues.push({
          code: "invalid_format",
          format: "url",
          note: "Invalid URL format",
          input: n.value,
          inst: e,
          continue: !t.abort
        });
        return;
      }
      if (o === Pe) {
        n.issues.push({
          code: "invalid_format",
          format: "url",
          input: n.value,
          inst: e,
          continue: !t.abort
        });
        return;
      }
      if (o === !0) {
        n.value = Vt(r);
        return;
      }
      t.hostname && !Qi(o, t.hostname) && n.issues.push({
        code: "invalid_format",
        format: "url",
        note: "Invalid hostname",
        pattern: t.hostname.source,
        input: n.value,
        inst: e,
        continue: !t.abort
      }), t.protocol && !es(o, t.protocol) && n.issues.push({
        code: "invalid_format",
        format: "url",
        note: "Invalid protocol",
        pattern: t.protocol.source,
        input: n.value,
        inst: e,
        continue: !t.abort
      }), n.value = t.normalize ? o.href : Vt(r);
      return;
    } catch {
      n.issues.push({
        code: "invalid_format",
        format: "url",
        input: n.value,
        inst: e,
        continue: !t.abort
      });
    }
  };
}), ns = /* @__PURE__ */ f("$ZodEmoji", (e, t) => {
  t.pattern ?? (t.pattern = pi()), I.init(e, t);
}), rs = /* @__PURE__ */ f("$ZodNanoID", (e, t) => {
  if (t.length !== void 0 && (!Number.isInteger(t.length) || t.length < 1))
    throw new Error(`Invalid nanoid length: ${t.length}`);
  t.pattern ?? (t.pattern = t.length === void 0 ? ui : ci(t.length)), I.init(e, t);
}), os = /* @__PURE__ */ f("$ZodCUID", (e, t) => {
  t.pattern ?? (t.pattern = ni), I.init(e, t);
}), is = /* @__PURE__ */ f("$ZodCUID2", (e, t) => {
  t.pattern ?? (t.pattern = ri), I.init(e, t);
}), ss = /* @__PURE__ */ f("$ZodULID", (e, t) => {
  t.pattern ?? (t.pattern = oi), I.init(e, t);
}), us = /* @__PURE__ */ f("$ZodXID", (e, t) => {
  t.pattern ?? (t.pattern = ii), I.init(e, t);
}), cs = /* @__PURE__ */ f("$ZodKSUID", (e, t) => {
  t.pattern ?? (t.pattern = si), I.init(e, t);
}), as = /* @__PURE__ */ f("$ZodISODateTime", (e, t) => {
  t.pattern ?? (t.pattern = $i(t)), I.init(e, t);
}), ls = /* @__PURE__ */ f("$ZodISODate", (e, t) => {
  t.pattern ?? (t.pattern = ki), I.init(e, t);
}), fs = /* @__PURE__ */ f("$ZodISOTime", (e, t) => {
  t.pattern ?? (t.pattern = Oi(t)), I.init(e, t);
}), ds = /* @__PURE__ */ f("$ZodISODuration", (e, t) => {
  t.pattern ?? (t.pattern = ai), I.init(e, t);
}), ps = /* @__PURE__ */ f("$ZodIPv4", (e, t) => {
  t.pattern ?? (t.pattern = hi), I.init(e, t);
}), hs = /^[0-9a-fA-F:.]+$/;
function Bn(e) {
  return hs.test(e) ? Kn(`http://[${e}]`) : !1;
}
const ms = /* @__PURE__ */ f("$ZodIPv6", (e, t) => {
  t.pattern ?? (t.pattern = mi), I.init(e, t), e._zod.check = (n) => {
    Bn(n.value) || n.issues.push({
      code: "invalid_format",
      format: "ipv6",
      input: n.value,
      inst: e,
      continue: !t.abort
    });
  };
}), _s = /* @__PURE__ */ f("$ZodCIDRv4", (e, t) => {
  t.pattern ?? (t.pattern = _i), I.init(e, t);
});
function gs(e) {
  const t = e.split("/");
  if (t.length !== 2)
    return !1;
  const [n, r] = t;
  if (!r)
    return !1;
  const o = Number(r);
  return `${o}` !== r || o < 0 || o > 128 ? !1 : Bn(n);
}
const vs = /* @__PURE__ */ f("$ZodCIDRv6", (e, t) => {
  t.pattern ?? (t.pattern = gi), I.init(e, t), e._zod.check = (n) => {
    gs(n.value) || n.issues.push({
      code: "invalid_format",
      format: "cidrv6",
      input: n.value,
      inst: e,
      continue: !t.abort
    });
  };
});
function Wn(e) {
  if (e === "")
    return !0;
  if (/\s/.test(e) || e.length % 4 !== 0)
    return !1;
  try {
    return atob(e), !0;
  } catch {
    return !1;
  }
}
const Gn = /^[0-9a-zA-Z+/]*={0,2}$/, ys = /* @__PURE__ */ f("$ZodBase64", (e, t) => {
  t.pattern ?? (t.pattern = Gn), I.init(e, t), e._zod.check = (n) => {
    Wn(n.value) || n.issues.push({
      code: "invalid_format",
      format: "base64",
      input: n.value,
      inst: e,
      continue: !t.abort
    });
  };
}), zt = /^[A-Za-z0-9_-]*$/;
function bs(e) {
  if (!zt.test(e))
    return !1;
  const t = e.replace(/[-_]/g, (r) => r === "-" ? "+" : "/"), n = t.padEnd(Math.ceil(t.length / 4) * 4, "=");
  return Wn(n);
}
const ws = /* @__PURE__ */ f("$ZodBase64URL", (e, t) => {
  t.pattern ?? (t.pattern = zt), I.init(e, t), e._zod.check = (n) => {
    bs(n.value) || n.issues.push({
      code: "invalid_format",
      format: "base64url",
      input: n.value,
      inst: e,
      continue: !t.abort
    });
  };
}), zs = /* @__PURE__ */ f("$ZodE164", (e, t) => {
  t.pattern ?? (t.pattern = wi), I.init(e, t);
});
function ks(e, t = null) {
  try {
    const n = e.split(".");
    if (n.length !== 3)
      return !1;
    const [r] = n;
    if (!r)
      return !1;
    const o = JSON.parse(atob(r));
    return !("typ" in o && o?.typ !== "JWT" || !o.alg || t && (!("alg" in o) || o.alg !== t));
  } catch {
    return !1;
  }
}
const Os = /* @__PURE__ */ f("$ZodJWT", (e, t) => {
  I.init(e, t), e._zod.check = (n) => {
    ks(n.value, t.alg) || n.issues.push({
      code: "invalid_format",
      format: "jwt",
      input: n.value,
      inst: e,
      continue: !t.abort
    });
  };
}), Yn = /* @__PURE__ */ f("$ZodNumber", (e, t) => {
  z.init(e, t), e._zod.pattern = yt, e._zod.parse = (n, r) => {
    if (t.coerce)
      try {
        n.value = Number(n.value);
      } catch {
      }
    const o = n.value;
    if (typeof o == "number" && !Number.isNaN(o) && Number.isFinite(o))
      return n;
    const i = typeof o == "number" ? Number.isNaN(o) ? "NaN" : Number.isFinite(o) ? void 0 : String(o) : void 0;
    return n.issues.push({
      expected: "number",
      code: "invalid_type",
      input: o,
      inst: e,
      ...i ? { received: i } : {}
    }), n;
  };
}), $s = /* @__PURE__ */ f("$ZodNumberFormat", (e, t) => {
  Ti.init(e, t), Yn.init(e, t);
}), Ss = /* @__PURE__ */ f("$ZodBoolean", (e, t) => {
  z.init(e, t), e._zod.pattern = Pi, e._zod.parse = (n, r) => {
    if (t.coerce)
      try {
        n.value = !!n.value;
      } catch {
      }
    const o = n.value;
    return typeof o == "boolean" || n.issues.push({
      expected: "boolean",
      code: "invalid_type",
      input: o,
      inst: e
    }), n;
  };
}), Is = /* @__PURE__ */ f("$ZodNull", (e, t) => {
  z.init(e, t), e._zod.pattern = Zi, e._zod.values = /* @__PURE__ */ new Set([null]), e._zod.parse = (n, r) => {
    const o = n.value;
    return o === null || n.issues.push({
      expected: "null",
      code: "invalid_type",
      input: o,
      inst: e
    }), n;
  };
}), Ps = /* @__PURE__ */ f("$ZodUnknown", (e, t) => {
  z.init(e, t), e._zod.parse = (n) => n;
}), Zs = /* @__PURE__ */ f("$ZodNever", (e, t) => {
  z.init(e, t), e._zod.parse = (n, r) => (n.issues.push({
    expected: "never",
    code: "invalid_type",
    input: n.value,
    inst: e
  }), n);
});
function Es(e, t) {
  const n = Mt(e._zod.def.checks);
  if (!n.length)
    return;
  const r = Math.min(...n.map((i) => i[0])), o = e._zod.parse;
  e._zod.parse = (i, s) => {
    const u = t(i.value);
    if (u > r && !s?.skipChecks && s?.direction !== "backward") {
      for (const [c, a] of Mt(e._zod.def.checks))
        if (u > c && a._zod.def.when(i)) {
          const l = i.issues.length;
          return a._zod.check(i), i.issues[l].continue = !1, it(i.issues, l, e), i;
        }
    }
    return o(i, s);
  };
}
const As = (e) => Array.isArray(e) ? e.length : -1;
function Kt(e, t, n) {
  e.issues.length && t.issues.push(...W(n, e.issues)), t.value[n] = e.value;
}
const Ns = /* @__PURE__ */ f("$ZodArray", (e, t) => {
  z.init(e, t);
  const n = M.memoizer;
  n?.attach(e), e._zod.parse = (r, o) => {
    const i = r.value;
    if (!Array.isArray(i))
      return r.issues.push({
        expected: "array",
        code: "invalid_type",
        input: i,
        inst: e
      }), r;
    r.value = n ? n.alloc(e, r, Array(i.length), o) : Array(i.length);
    const s = [], u = o?.abortEarly;
    for (let c = 0; c < i.length; c++) {
      const a = i[c], l = t.element._zod.run({
        value: a,
        issues: []
      }, o);
      if (l instanceof Promise)
        s.push(l.then((d) => Kt(d, r, c)));
      else if (Kt(l, r, c), u && l.issues.length !== 0 && L(l))
        break;
    }
    return s.length ? Promise.all(s).then(() => r) : r;
  }, Es(e, As);
});
function Ze(e, t, n, r, o, i) {
  const s = n in r, u = i === "optional";
  if (!(!s && u && o === "optional")) {
    if (e.issues.length) {
      if (o !== void 0 && u && !s)
        return;
      t.issues.push(...W(n, e.issues));
    }
    if (!s && o === void 0) {
      e.issues.length || t.issues.push({
        code: "invalid_type",
        expected: "nonoptional",
        input: void 0,
        path: [n]
      });
      return;
    }
    e.value === void 0 ? (s || o === "defaulted" && !u) && (t.value[n] = void 0) : t.value[n] = e.value;
  }
}
const Ts = [];
function Xn(e) {
  const t = Object.keys(e.shape), n = Object.getOwnPropertySymbols(e.shape), r = n.length ? n : Ts, o = r.length ? [...t, ...r] : t;
  for (const s of o)
    if (!e.shape?.[s]?._zod?.traits?.has("$ZodType"))
      throw new Error(`Invalid element at key "${String(s)}": expected a Zod schema`);
  const i = go(e.shape);
  return {
    ...e,
    allKeys: o,
    symbolKeys: r,
    // string-only: handleCatchall matches it against `for...in`, which never yields a symbol
    keySet: new Set(t),
    numKeys: t.length,
    optionalKeys: new Set(i)
  };
}
function Hn(e, t, n, r, o, i, s) {
  const u = [], c = o.keySet, a = o.catchall._zod, l = a.def.type, d = a.optin, h = a.optout;
  let p = 0;
  for (const m in t) {
    if (s && n.issues.length !== p) {
      if (L(n, p))
        break;
      p = n.issues.length;
    }
    if (c.has(m))
      continue;
    if (m === "__proto__") {
      l === "never" && u.push(m);
      continue;
    }
    if (l === "never") {
      u.push(m);
      continue;
    }
    const g = a.run({ value: t[m], issues: [] }, r);
    g instanceof Promise ? e.push(g.then((v) => Ze(v, n, m, t, d, h))) : Ze(g, n, m, t, d, h);
  }
  return u.length && n.issues.push({
    code: "unrecognized_keys",
    keys: u,
    input: t,
    inst: i,
    // Describes the shape of the input, not the validity of the parsed value, so it never aborts. The parse still fails; the schema's own checks just get to run first, and an enclosing intersection can reconcile the key against a sibling operand.
    continue: !0
  }), e.length ? Promise.all(e).then(() => n) : n;
}
const Rs = /* @__PURE__ */ f("$ZodObject", (e, t) => {
  z.init(e, t);
  const n = Object.getOwnPropertyDescriptor(t, "shape"), r = n?.get ? n.get.raw : t.shape ?? {};
  if (r) {
    const a = () => {
      const l = { ...r };
      return Object.defineProperty(t, "shape", { value: l }), a.raw = l, l;
    };
    a.raw = r, Object.defineProperty(t, "shape", { get: a });
  }
  const o = pt(() => Xn(t));
  b(e, "propValues", (a) => {
    const l = a.def.shape, d = {};
    for (const h in l) {
      const p = l[h]._zod;
      if (p.values) {
        Object.prototype.hasOwnProperty.call(d, h) || K(d, h, /* @__PURE__ */ new Set());
        for (const m of p.values)
          d[h].add(m);
        p.optin !== void 0 && d[h].add(void 0);
      }
    }
    return d;
  });
  const i = Se, s = t.catchall;
  let u;
  const c = M.memoizer;
  c?.attach(e), e._zod.parse = (a, l) => {
    u ?? (u = o.value);
    const d = a.value;
    if (!i(d))
      return a.issues.push({
        expected: "object",
        code: "invalid_type",
        input: d,
        inst: e
      }), a;
    a.value = c ? c.alloc(e, a, {}, l) : {};
    const h = [], p = u.shape, m = l?.abortEarly;
    let g = a.issues.length;
    for (const v of u.allKeys) {
      if (m && a.issues.length !== g) {
        if (L(a, g))
          break;
        g = a.issues.length;
      }
      if (v === "__proto__")
        continue;
      const w = p[v], N = w._zod.optin, ue = w._zod.optout, ce = w._zod.run({ value: d[v], issues: [] }, l);
      ce instanceof Promise ? h.push(ce.then((Z) => Ze(Z, a, v, d, N, ue))) : Ze(ce, a, v, d, N, ue);
    }
    return s ? Hn(h, d, a, l, o.value, e, m === !0) : h.length ? Promise.all(h).then(() => a) : a;
  };
}), js = /* @__PURE__ */ f("$ZodObjectJIT", (e, t) => {
  Rs.init(e, t);
  const n = e._zod.parse, r = pt(() => Xn(t)), o = M.memoizer, i = (p) => {
    const m = r.value, g = m.symbolKeys, v = new qi(["payload", "ctx"], { shape: p, inst: e, memo: o, syms: g }), w = (Z) => `shape[${Z}]._zod.run({ value: input[${Z}], issues: [] }, ctx)`, N = (Z, $) => `
          let ${Z}_ab = false;
          for (let i = 0; i < ${Z}.issues.length; i++) {
            const iss = ${Z}.issues[i];
            iss.path = iss.path ? [${$}, ...iss.path] : [${$}];
            payload.issues.push(iss);
            if (iss.continue !== true) ${Z}_ab = true;
          }
          if (${Z}_ab && ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }`;
    v.write("const input = payload.value;");
    const ue = /* @__PURE__ */ Object.create(null);
    let ce = 0;
    for (const Z of m.allKeys)
      ue[Z] = `key_${ce++}`;
    v.write(o ? "const newResult = memo.alloc(inst, payload, {}, ctx);" : "const newResult = {};");
    for (const Z of m.allKeys) {
      if (Z === "__proto__")
        continue;
      const $ = ue[Z], x = typeof Z == "symbol" ? `syms[${g.indexOf(Z)}]` : po(Z), Ke = `${x} in input`, Tt = p[Z], Be = Tt?._zod?.optin, Rt = Be !== void 0, io = Tt?._zod?.optout === "optional";
      if (v.write(`const ${$} = ${w(x)};`), Rt && io) {
        const so = Be === "optional" ? `${$}_present` : `${$}.value !== undefined || ${$}_present`;
        v.write(`
        const ${$}_present = ${Ke};
        if (!${$}.issues.length || ${$}_present) {
          if (${$}.issues.length) {${N($, x)}
          }

          if (${so}) {
            newResult[${x}] = ${$}.value;
          }
        }

      `);
      } else Rt ? (v.write(`
        if (${$}.issues.length) {${N($, x)}
        }
      `), Be === "defaulted" ? v.write(`newResult[${x}] = ${$}.value;`) : v.write(`
        if (${$}.value !== undefined || ${Ke}) {
          newResult[${x}] = ${$}.value;
        }
      `)) : v.write(`
        const ${$}_present = ${Ke};
        if (${$}.issues.length) {${N($, x)}
        }
        if (!${$}_present && !${$}.issues.length) {
          payload.issues.push({
            code: "invalid_type",
            expected: "nonoptional",
            input: undefined,
            path: [${x}]
          });
          if (ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }
        }

        if (${$}_present) {
          newResult[${x}] = ${$}.value;
        }

      `);
    }
    return v.write("payload.value = newResult;"), v.write("return payload;"), v.compile();
  };
  let s;
  const u = Se, c = !M.jitless, l = c && mo.value, d = t.catchall;
  let h;
  e._zod.parse = (p, m) => {
    h ?? (h = r.value);
    const g = p.value;
    return u(g) ? c && l && m?.async === !1 && m.jitless !== !0 ? (s || (s = i(t.shape)), p = s(p, m), d ? Hn([], g, p, m, h, e, m?.abortEarly === !0) : p) : n(p, m) : (p.issues.push({
      expected: "object",
      code: "invalid_type",
      input: g,
      inst: e
    }), p);
  };
});
function Bt(e, t, n, r) {
  for (const i of e)
    if (i.issues.length === 0)
      return t.value = i.value, t;
  const o = e.filter((i) => !L(i));
  return o.length === 1 ? (t.value = o[0].value, o[0]) : (t.issues.push({
    code: "invalid_union",
    input: t.value,
    inst: n,
    errors: e.map((i) => i.issues.map((s) => G(s, r, F())))
  }), t);
}
const Ds = /* @__PURE__ */ f("$ZodUnion", (e, t) => {
  z.init(e, t), b(e, "optin", (r) => r.def.options.some((o) => o._zod.optin === "defaulted") ? "defaulted" : r.def.options.some((o) => o._zod.optin !== void 0) ? "optional" : void 0), b(e, "optout", (r) => r.def.options.some((o) => o._zod.optout === "optional") ? "optional" : void 0), b(e, "values", (r) => {
    if (r.def.options.every((o) => o._zod.values))
      return new Set(r.def.options.flatMap((o) => Array.from(o._zod.values)));
  }), b(e, "pattern", (r) => {
    if (r.def.options.every((o) => o._zod.pattern)) {
      const o = r.def.options.map((i) => i._zod.pattern);
      return new RegExp(`^(${o.map((i) => ht(i.source)).join("|")})$`);
    }
  });
  const n = t.options.length === 1 ? t.options[0]._zod.run : null;
  e._zod.parse = (r, o) => {
    if (n)
      return n(r, o);
    let i = !1;
    const s = [];
    for (const u of t.options) {
      const c = u._zod.run({
        value: r.value,
        issues: []
      }, o);
      if (c instanceof Promise)
        s.push(c), i = !0;
      else {
        if (c.issues.length === 0)
          return c;
        s.push(c);
      }
    }
    return i ? Promise.all(s).then((u) => Bt(u, r, e, o)) : Bt(s, r, e, o);
  };
}), Cs = /* @__PURE__ */ f("$ZodIntersection", (e, t) => {
  z.init(e, t), e._zod.parse = (n, r) => {
    const o = n.value, i = t.left._zod.run({ value: o, issues: [] }, r), s = t.right._zod.run({ value: o, issues: [] }, r);
    return i instanceof Promise || s instanceof Promise ? Promise.all([i, s]).then(([c, a]) => Wt(n, c, a)) : Wt(n, i, s);
  };
});
function ut(e, t) {
  if (e === t)
    return { valid: !0, data: e };
  if (e instanceof Date && t instanceof Date && +e == +t)
    return { valid: !0, data: e };
  if (ne(e) && ne(t)) {
    const n = Object.keys(t), r = Object.keys(e).filter((i) => n.indexOf(i) !== -1), o = { ...e, ...t };
    Object.prototype.hasOwnProperty.call(o, "__proto__") && delete o.__proto__;
    for (const i of r) {
      if (i === "__proto__")
        continue;
      const s = ut(e[i], t[i]);
      if (!s.valid)
        return {
          valid: !1,
          mergeErrorPath: [i, ...s.mergeErrorPath]
        };
      o[i] = s.data;
    }
    return { valid: !0, data: o };
  }
  if (Array.isArray(e) && Array.isArray(t)) {
    if (e.length !== t.length)
      return { valid: !1, mergeErrorPath: [] };
    const n = [];
    for (let r = 0; r < e.length; r++) {
      const o = e[r], i = t[r], s = ut(o, i);
      if (!s.valid)
        return {
          valid: !1,
          mergeErrorPath: [r, ...s.mergeErrorPath]
        };
      n.push(s.data);
    }
    return { valid: !0, data: n };
  }
  return { valid: !1, mergeErrorPath: [] };
}
function Wt(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  let o;
  const i = /* @__PURE__ */ new Map(), s = (a, l) => {
    let d;
    if (a.code === "unrecognized_keys" && !a.path?.length)
      o ?? (o = a), d = a.keys;
    else if (a.code === "invalid_key" && a.origin === "record" && a.path?.length === 1) {
      const h = String(a.path[0]);
      i.has(h) || i.set(h, a), d = [h];
    } else
      return !1;
    for (const h of d)
      r.has(h) || r.set(h, {}), r.get(h)[l] = !0;
    return !0;
  };
  for (const a of t.issues)
    s(a, "l") || e.issues.push(a);
  for (const a of n.issues)
    s(a, "r") || e.issues.push(a);
  const u = [...r].filter(([, a]) => a.l && a.r).map(([a]) => a);
  if (u.length) {
    const a = o ? u.filter((l) => o.keys.includes(l)) : [];
    a.length && e.issues.push({ ...o, keys: a });
    for (const l of u)
      !a.includes(l) && i.has(l) && e.issues.push(i.get(l));
  }
  const c = ut(t.value, n.value);
  if (!c.valid) {
    if (L(e))
      return e;
    throw new Error(`Unmergable intersection. Error path: ${JSON.stringify(c.mergeErrorPath)}`);
  }
  return e.value = c.data, e;
}
const Qn = /* @__PURE__ */ f("$ZodTuple", (e, t) => {
  z.init(e, t);
  const n = t.items, r = M.memoizer;
  r?.attach(e), e._zod.parse = (o, i) => {
    const s = o.value;
    if (!Array.isArray(s))
      return o.issues.push({
        input: s,
        inst: e,
        expected: "tuple",
        code: "invalid_type"
      }), o;
    o.value = r ? r.alloc(e, o, [], i) : [];
    const u = [], c = Gt(n, "optin"), a = Gt(n, "optout");
    if (!t.rest) {
      if (s.length < c)
        return o.issues.push({
          code: "too_small",
          minimum: c,
          inclusive: !0,
          input: s,
          inst: e,
          origin: "array"
        }), o;
      s.length > n.length && o.issues.push({
        code: "too_big",
        maximum: n.length,
        inclusive: !0,
        input: s,
        inst: e,
        origin: "array"
      });
    }
    const l = new Array(n.length), d = t.rest ? i?.abortEarly : void 0;
    let h = !1;
    for (let p = 0; p < n.length; p++) {
      const m = n[p]._zod.run({ value: s[p], issues: [] }, i);
      m instanceof Promise ? u.push(m.then((g) => {
        l[p] = g;
      })) : (l[p] = m, d && !h && m.issues.length && (h = L(m)));
    }
    if (t.rest && !h) {
      let p = n.length - 1;
      const m = s.slice(n.length);
      let g = o.issues.length;
      for (const v of m) {
        if (d && o.issues.length !== g) {
          if (L(o, g))
            break;
          g = o.issues.length;
        }
        p++;
        const w = t.rest._zod.run({ value: v, issues: [] }, i);
        w instanceof Promise ? u.push(w.then((N) => Yt(N, o, p))) : Yt(w, o, p);
      }
    }
    return u.length ? Promise.all(u).then(() => Xt(l, o, n, s, a)) : Xt(l, o, n, s, a);
  };
});
function Gt(e, t) {
  for (let n = e.length - 1; n >= 0; n--)
    if (!(t === "optin" ? e[n]._zod.optin !== void 0 : e[n]._zod.optout === "optional"))
      return n + 1;
  return 0;
}
function Yt(e, t, n) {
  e.issues.length && t.issues.push(...W(n, e.issues)), t.value[n] = e.value;
}
function Xt(e, t, n, r, o) {
  for (let i = 0; i < n.length; i++) {
    const s = e[i], u = i < r.length;
    if (!u && i >= o && n[i]._zod.optin === "optional") {
      t.value.length = i;
      break;
    }
    if (s.issues.length) {
      if (!u && i >= o) {
        t.value.length = i;
        break;
      }
      t.issues.push(...W(i, s.issues));
    }
    t.value[i] = s.value;
  }
  for (let i = t.value.length - 1; i >= r.length && (n[i]._zod.optout === "optional" && t.value[i] === void 0); i--)
    t.value.length = i;
  return t;
}
const Ms = /* @__PURE__ */ f("$ZodRecord", (e, t) => {
  z.init(e, t);
  const n = M.memoizer;
  n?.attach(e), e._zod.parse = (r, o) => {
    const i = r.value;
    if (!ne(i))
      return r.issues.push({
        expected: "record",
        code: "invalid_type",
        input: i,
        inst: e
      }), r;
    const s = [], u = t.keyType._zod.values;
    if (u && !t.partial) {
      r.value = n ? n.alloc(e, r, {}, o) : {};
      const c = /* @__PURE__ */ new Set();
      for (const l of u)
        if (typeof l == "string" || typeof l == "number" || typeof l == "symbol") {
          if (c.add(typeof l == "number" ? l.toString() : l), l === "__proto__")
            continue;
          const d = t.keyType._zod.run({ value: l, issues: [] }, o);
          if (d instanceof Promise)
            throw new Error("Async schemas not supported in object keys currently");
          if (d.issues.length) {
            r.issues.push({
              code: "invalid_key",
              origin: "record",
              issues: d.issues.map((m) => G(m, o, F())),
              input: l,
              path: [l],
              inst: e
            });
            continue;
          }
          const h = d.value;
          if (h === "__proto__")
            continue;
          const p = t.valueType._zod.run({ value: i[l], issues: [] }, o);
          p instanceof Promise ? s.push(p.then((m) => {
            m.issues.length && r.issues.push(...W(l, m.issues)), r.value[h] = m.value;
          })) : (p.issues.length && r.issues.push(...W(l, p.issues)), r.value[h] = p.value);
        }
      let a;
      for (const l in i)
        if (!c.has(l))
          if (t.mode === "loose") {
            if (l === "__proto__")
              continue;
            r.value[l] = i[l];
          } else
            a = a ?? [], a.push(l);
      a && a.length > 0 && r.issues.push({
        code: "unrecognized_keys",
        input: i,
        inst: e,
        keys: a,
        continue: !0
      });
    } else {
      r.value = n ? n.alloc(e, r, {}, o) : {};
      let c;
      for (const a of Reflect.ownKeys(i)) {
        if (a === "__proto__" || !Object.prototype.propertyIsEnumerable.call(i, a))
          continue;
        let l = t.keyType._zod.run({ value: a, issues: [] }, o);
        if (l instanceof Promise)
          throw new Error("Async schemas not supported in object keys currently");
        if (typeof a == "string" && yt.test(a) && l.issues.length) {
          const m = t.keyType._zod.run({ value: Number(a), issues: [] }, o);
          if (m instanceof Promise)
            throw new Error("Async schemas not supported in object keys currently");
          m.issues.length === 0 && (l = m);
        }
        if (l.issues.length) {
          t.mode === "loose" ? r.value[a] = i[a] : u ? (c = c ?? [], c.push(a)) : r.issues.push({
            code: "invalid_key",
            origin: "record",
            issues: l.issues.map((m) => G(m, o, F())),
            input: a,
            path: [a],
            inst: e
          });
          continue;
        }
        const h = l.value;
        if (h === "__proto__")
          continue;
        const p = t.valueType._zod.run({ value: i[a], issues: [] }, o);
        p instanceof Promise ? s.push(p.then((m) => {
          m.issues.length && r.issues.push(...W(a, m.issues)), r.value[h] = m.value;
        })) : (p.issues.length && r.issues.push(...W(a, p.issues)), r.value[h] = p.value);
      }
      c && c.length > 0 && r.issues.push({
        code: "unrecognized_keys",
        input: i,
        inst: e,
        keys: c,
        continue: !0
      });
    }
    return s.length ? Promise.all(s).then(() => r) : r;
  };
}), Us = /* @__PURE__ */ f("$ZodEnum", (e, t) => {
  z.init(e, t);
  const n = rt(t.entries), r = new Set(n);
  e._zod.values = r, b(e, "pattern", (o) => {
    const i = rt(o.def.entries).filter((s) => _o.has(typeof s));
    return new RegExp(i.length ? `^(${i.map((s) => re(s.toString())).join("|")})$` : "^[^\\s\\S]$");
  }), e._zod.parse = (o, i) => {
    const s = o.value;
    return r.has(s) || o.issues.push({
      code: "invalid_value",
      values: n,
      input: s,
      inst: e
    }), o;
  };
}), Ls = /* @__PURE__ */ f("$ZodLiteral", (e, t) => {
  z.init(e, t);
  const n = new Set(t.values);
  e._zod.values = n, b(e, "pattern", (r) => {
    const o = r.def.values;
    return new RegExp(o.length ? `^(${o.map((i) => typeof i == "string" ? re(i) : i ? re(i.toString()) : String(i)).join("|")})$` : "^[^\\s\\S]$");
  }), e._zod.parse = (r, o) => {
    const i = r.value;
    return n.has(i) || r.issues.push({
      code: "invalid_value",
      values: t.values,
      input: i,
      inst: e
    }), r;
  };
}), xs = /* @__PURE__ */ f("$ZodTransform", (e, t) => {
  z.init(e, t), e._zod.optin = "optional", M.memoizer?.guard(e), e._zod.parse = (n, r) => {
    if (r.direction === "backward")
      throw new Dn(e.constructor.name);
    const o = t.transform(n.value, n);
    if (r.async)
      return (o instanceof Promise ? o : Promise.resolve(o)).then((s) => (n.value = s, n));
    if (o instanceof Promise)
      throw new ee();
    return n.value = o, n;
  };
});
function Ht(e, t) {
  return e.value = t.issues.length ? void 0 : t.value, e;
}
const er = /* @__PURE__ */ f("$ZodOptional", (e, t) => {
  z.init(e, t), b(e, "optin", (n) => n.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional"), e._zod.optout = "optional", b(e, "values", (n) => {
    const r = n.def.innerType._zod.values;
    return r ? /* @__PURE__ */ new Set([...r, void 0]) : void 0;
  }), b(e, "pattern", (n) => {
    const r = n.def.innerType._zod.pattern;
    return r ? new RegExp(`^(${ht(r.source)})?$`) : void 0;
  }), e._zod.parse = (n, r) => {
    if (n.value === void 0) {
      if (t.innerType._zod.optin !== "defaulted")
        return n;
      const o = t.innerType._zod.run({ value: n.value, issues: [] }, r);
      return o instanceof Promise ? o.then((i) => Ht(n, i)) : Ht(n, o);
    }
    return t.innerType._zod.run(n, r);
  };
}), Fs = /* @__PURE__ */ f("$ZodExactOptional", (e, t) => {
  er.init(e, t), b(e, "values", (n) => n.def.innerType._zod.values), b(e, "pattern", (n) => n.def.innerType._zod.pattern), e._zod.parse = (n, r) => t.innerType._zod.run(n, r);
}), Js = /* @__PURE__ */ f("$ZodNullable", (e, t) => {
  z.init(e, t), b(e, "optin", (n) => n.def.innerType._zod.optin), b(e, "optout", (n) => n.def.innerType._zod.optout), b(e, "pattern", (n) => {
    const r = n.def.innerType._zod.pattern;
    return r ? new RegExp(`^(${ht(r.source)}|null)$`) : void 0;
  }), b(e, "values", (n) => n.def.innerType._zod.values ? /* @__PURE__ */ new Set([...n.def.innerType._zod.values, null]) : void 0), e._zod.parse = (n, r) => n.value === null ? n : t.innerType._zod.run(n, r);
}), qs = /* @__PURE__ */ f("$ZodDefault", (e, t) => {
  z.init(e, t), e._zod.optin = "defaulted", b(e, "values", (n) => n.def.innerType._zod.values), e._zod.parse = (n, r) => {
    if (r.direction === "backward")
      return t.innerType._zod.run(n, r);
    if (n.value === void 0)
      return n.value = t.defaultValue, n;
    const o = t.innerType._zod.run(n, r);
    return o instanceof Promise ? o.then((i) => Qt(i, t)) : Qt(o, t);
  };
});
function Qt(e, t) {
  return e.value === void 0 && (e.value = t.defaultValue), e;
}
const Vs = /* @__PURE__ */ f("$ZodPrefault", (e, t) => {
  z.init(e, t), e._zod.optin = "defaulted", b(e, "values", (n) => n.def.innerType._zod.values), e._zod.parse = (n, r) => (r.direction === "backward" || n.value === void 0 && (n.value = t.defaultValue), t.innerType._zod.run(n, r));
}), Ks = /* @__PURE__ */ f("$ZodNonOptional", (e, t) => {
  z.init(e, t), b(e, "values", (n) => {
    const r = n.def.innerType._zod.values;
    return r ? new Set([...r].filter((o) => o !== void 0)) : void 0;
  }), e._zod.parse = (n, r) => {
    const o = t.innerType._zod.run(n, r);
    return o instanceof Promise ? o.then((i) => en(i, e)) : en(o, e);
  };
});
function en(e, t) {
  return !e.issues.length && e.value === void 0 && e.issues.push({
    code: "invalid_type",
    expected: "nonoptional",
    input: e.value,
    inst: t
  }), e;
}
function tn(e, t, n, r) {
  return t.issues.length ? (e.value = n.catchValue({
    ...t,
    value: e.value,
    error: {
      issues: t.issues.map((o) => G(o, r, F()))
    },
    input: e.value
  }), e) : (e.value = t.value, t.memo && (e.memo = !0), e);
}
const Bs = /* @__PURE__ */ f("$ZodCatch", (e, t) => {
  z.init(e, t), b(e, "optin", (n) => n.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional"), b(e, "optout", (n) => n.def.innerType._zod.optout), b(e, "values", (n) => n.def.innerType._zod.values), e._zod.parse = (n, r) => {
    if (r.direction === "backward")
      return t.innerType._zod.run(n, r);
    const o = t.innerType._zod.run({ value: n.value, issues: [] }, r);
    return o instanceof Promise ? o.then((i) => tn(n, i, t, r)) : tn(n, o, t, r);
  };
}), Ws = /* @__PURE__ */ f("$ZodPipe", (e, t) => {
  z.init(e, t), b(e, "values", (n) => n.def.in._zod.values), b(e, "optin", (n) => n.def.in._zod.optin), b(e, "optout", (n) => n.def.out._zod.optout), b(e, "propValues", (n) => n.def.in._zod.propValues), e._zod.parse = (n, r) => {
    if (r.direction === "backward") {
      const i = t.out._zod.run(n, r);
      return i instanceof Promise ? i.then((s) => ve(s, t.in, r)) : ve(i, t.in, r);
    }
    const o = t.in._zod.run(n, r);
    return o instanceof Promise ? o.then((i) => ve(i, t.out, r)) : ve(o, t.out, r);
  };
});
function ve(e, t, n) {
  return e.issues.some((r) => r.code !== "unrecognized_keys") ? (e.aborted = !0, e) : t._zod.run({ value: e.value, issues: e.issues }, n);
}
const Gs = /* @__PURE__ */ f("$ZodReadonly", (e, t) => {
  z.init(e, t), b(e, "propValues", (n) => n.def.innerType._zod.propValues), b(e, "values", (n) => n.def.innerType._zod.values), b(e, "optin", (n) => n.def.innerType?._zod?.optin), b(e, "optout", (n) => n.def.innerType?._zod?.optout), e._zod.parse = (n, r) => {
    if (r.direction === "backward")
      return t.innerType._zod.run(n, r);
    const o = t.innerType._zod.run(n, r);
    return o instanceof Promise ? o.then(nn) : nn(o);
  };
});
function nn(e) {
  return e.memo || (e.value = Object.freeze(e.value)), e;
}
const Ys = /* @__PURE__ */ f("$ZodFunction", (e, t) => (z.init(e, t), Object.defineProperty(e, "_def", { value: t }), e._zod.def = t, e.implement = (n) => {
  if (typeof n != "function")
    throw new Error("implement() must be called with a function");
  return Object.defineProperty(function(...r) {
    const o = e._def.input ? Ft(e._def.input, r) : r, i = Reflect.apply(n, this, o);
    return e._def.output ? Ft(e._def.output, i) : i;
  }, "_zod", { value: e._zod, enumerable: !1 });
}, e.implementAsync = (n) => {
  if (typeof n != "function")
    throw new Error("implementAsync() must be called with a function");
  return Object.defineProperty(async function(...r) {
    const o = e._def.input ? await Jt(e._def.input, r) : r, i = await Reflect.apply(n, this, o);
    return e._def.output ? await Jt(e._def.output, i) : i;
  }, "_zod", { value: e._zod, enumerable: !1 });
}, e._zod.parse = (n, r) => typeof n.value != "function" ? (n.issues.push({
  code: "invalid_type",
  expected: "function",
  input: n.value,
  inst: e
}), n) : (e._def.output && e._def.output._zod.def.type === "promise" ? n.value = e.implementAsync(n.value) : n.value = e.implement(n.value), n), e.input = (...n) => {
  const r = e.constructor;
  return Array.isArray(n[0]) ? new r({
    type: "function",
    input: new Qn({
      type: "tuple",
      items: n[0],
      rest: n[1]
    }),
    output: e._def.output
  }) : new r({
    type: "function",
    input: n[0],
    output: e._def.output
  });
}, e.output = (n) => {
  const r = e.constructor;
  return new r({
    type: "function",
    input: e._def.input,
    output: n
  });
}, e)), Xs = /* @__PURE__ */ f("$ZodPromise", (e, t) => {
  z.init(e, t), e._zod.parse = (n, r) => Promise.resolve(n.value).then((o) => t.innerType._zod.run({ value: o, issues: [] }, r));
}), Hs = /* @__PURE__ */ f("$ZodLazy", (e, t) => {
  z.init(e, t), lo(e._zod, "innerType", () => {
    const n = t;
    return n._cachedInner || (n._cachedInner = t.getter()), n._cachedInner;
  }), b(e, "pattern", (n) => n.innerType?._zod?.pattern), b(e, "propValues", (n) => n.innerType?._zod?.propValues), b(e, "optin", (n) => n.innerType?._zod?.optin ?? void 0), b(e, "optout", (n) => n.innerType?._zod?.optout ?? void 0), e._zod.parse = (n, r) => e._zod.innerType._zod.run(n, r);
}), Qs = /* @__PURE__ */ f("$ZodCustom", (e, t) => {
  R.init(e, t), z.init(e, t), e._zod.parse = (n, r) => n, e._zod.check = (n) => {
    const r = n.value, o = t.fn(r);
    if (o instanceof Promise)
      return o.then((i) => rn(i, n, r, e));
    rn(o, n, r, e);
  };
});
function rn(e, t, n, r) {
  if (!e) {
    const o = {
      code: "custom",
      input: n,
      inst: r,
      // incorporates params.error into issue reporting
      path: [...r._zod.def.path ?? []],
      // incorporates params.error into issue reporting
      continue: !r._zod.def.abort
      // params: inst._zod.def.params,
    };
    r._zod.def.params && (o.params = r._zod.def.params), t.issues.push(he(o));
  }
}
class eu extends Error {
  constructor() {
    super("Cannot parse a reference cycle that closes through a transform"), this.name = "ZodCyclicError";
  }
}
const ct = "~memo", on = [];
function tr(e) {
  return e !== null && typeof e == "object";
}
function Xe(e) {
  return e.map((t) => t.path ? { ...t, path: t.path.slice() } : { ...t });
}
const nr = /* @__PURE__ */ new WeakMap(), le = 0, Oe = 1, de = 2;
function $e(e, t, n) {
  const r = nr.get(e);
  if (r !== void 0)
    return r ? de : le;
  if (t.has(e))
    return de;
  t.add(e);
  let o = le;
  const i = (l) => {
    if (o !== de && l?._zod) {
      const d = $e(l, t);
      d > o && (o = d);
    }
  }, s = (l, d) => {
    let h = le;
    for (const p of Reflect.ownKeys(l)) {
      const m = Object.getOwnPropertyDescriptor(l, p);
      if (!m.enumerable)
        continue;
      const g = m.get ? Oe : m.value?._zod ? $e(m.value, t) : le;
      g > h && (h = g);
    }
    return h;
  }, u = (l) => {
    l > o && (o = l);
  }, c = e._zod.def;
  switch (c.type) {
    case "object": {
      const l = Sn(c);
      u(l ? s(l) : Oe), i(c.catchall);
      break;
    }
    case "array":
      i(c.element);
      break;
    case "tuple":
      for (const l of c.items)
        i(l);
      i(c.rest);
      break;
    case "record":
    case "map":
      i(c.keyType), i(c.valueType);
      break;
    case "set":
      i(c.valueType);
      break;
    case "union":
      for (const l of c.options)
        i(l);
      break;
    case "intersection":
      i(c.left), i(c.right);
      break;
    case "optional":
    case "nullable":
    case "default":
    case "prefault":
    case "catch":
    case "readonly":
    case "nonoptional":
    case "promise":
    case "success":
      i(c.innerType);
      break;
    case "pipe":
      i(c.in), i(c.out);
      break;
    case "function":
      i(c.input), i(c.output);
      break;
    // `$ZodLazy` caches its inner on the def, so a resolved edge is followed exactly
    case "lazy": {
      const l = c._cachedInner ?? void 0;
      u(l ? $e(l, t) : Oe);
      break;
    }
    // a leaf by choice: `parts` are regex fragments, not data positions
    case "template_literal":
    // leaves
    case "string":
    case "number":
    case "int":
    case "boolean":
    case "bigint":
    case "symbol":
    case "undefined":
    case "null":
    case "void":
    case "never":
    case "any":
    case "unknown":
    case "date":
    case "nan":
    case "enum":
    case "literal":
    case "file":
    case "transform":
    case "custom":
      break;
    default:
      for (const l in c) {
        const d = Object.getOwnPropertyDescriptor(c, l);
        if (!d || d.get)
          continue;
        const h = d.value;
        if (!(!h || typeof h != "object")) {
          if (h._zod)
            i(h);
          else if (Array.isArray(h))
            for (const p of h)
              i(p);
        }
      }
  }
  return t.delete(e), tu(e, o);
}
function tu(e, t) {
  return t !== Oe && nr.set(e, t === de), t;
}
function nu(e, t) {
  let n = e.buckets.get(t);
  return n || (n = /* @__PURE__ */ new WeakMap(), e.buckets.set(t, n)), n;
}
let ye;
const be = [], ru = {
  alloc(e, t, n) {
    const r = ye;
    if (!r)
      return n;
    ye = void 0;
    const o = { value: n, issues: null };
    return r.set(t.value, o), be.push(o), n;
  },
  guard(e) {
    var t;
    (t = e._zod).deferred ?? (t.deferred = []), e._zod.deferred.push(() => {
      const n = e._zod.parse, r = (o, i) => {
        if (i.direction !== "backward" && iu(i, o.value))
          throw new eu();
        return n(o, i);
      };
      e._zod.parse = r, e._zod.run === n && (e._zod.run = r);
    });
  },
  attach(e) {
    var t;
    let n, r = !1, o, i;
    (t = e._zod).deferred ?? (t.deferred = []), e._zod.deferred.push(() => {
      const s = e._zod.parse, u = (c, a) => {
        if (n === void 0) {
          const w = $e(e, /* @__PURE__ */ new Set());
          if (w === le)
            return e._zod.parse = s, e._zod.run === u && (e._zod.run = s), s(c, a);
          w === de || r ? n = !0 : r = !0;
        }
        const l = c.value;
        if (!tr(l))
          return s(c, a);
        let d = a[ct];
        d || (d = { buckets: /* @__PURE__ */ new WeakMap(), backEdges: void 0 }, a[ct] = d);
        let h;
        o === a ? h = i : (h = nu(d, e), o = a, i = h);
        const p = h.get(l);
        if (p)
          return c.value = p.value, p.issues ? p.issues.length && c.issues.push(...Xe(p.issues)) : (c.memo = !0, d.backEdges ?? (d.backEdges = /* @__PURE__ */ new WeakSet()), d.backEdges.add(p.value)), c;
        ye = h;
        const m = be.length, g = s(c, a);
        ye = void 0;
        const v = be.length > m ? be.pop() : void 0;
        return g instanceof Promise ? g.then((w) => (v && (v.issues = w.issues.length ? Xe(w.issues) : on), w)) : (v && (v.issues = g.issues.length ? Xe(g.issues) : on), g);
      };
      e._zod.parse = u, e._zod.run === s && (e._zod.run = u);
    });
  }
};
function ou() {
  return ru;
}
function iu(e, t) {
  const n = e[ct]?.backEdges;
  return n !== void 0 && tr(t) && n.has(t);
}
const su = () => {
  const e = {
    string: { unit: "characters", verb: "to have" },
    file: { unit: "bytes", verb: "to have" },
    array: { unit: "items", verb: "to have" },
    set: { unit: "items", verb: "to have" },
    map: { unit: "entries", verb: "to have" }
  };
  function t(i) {
    return e[i] ?? null;
  }
  const n = {
    regex: "input",
    email: "email address",
    url: "URL",
    emoji: "emoji",
    uuid: "UUID",
    uuidv4: "UUIDv4",
    uuidv6: "UUIDv6",
    nanoid: "nanoid",
    guid: "GUID",
    cuid: "cuid",
    cuid2: "cuid2",
    ulid: "ULID",
    xid: "XID",
    ksuid: "KSUID",
    datetime: "ISO datetime",
    date: "ISO date",
    time: "ISO time",
    duration: "ISO duration",
    ipv4: "IPv4 address",
    ipv6: "IPv6 address",
    mac: "MAC address",
    cidrv4: "IPv4 range",
    cidrv6: "IPv6 range",
    base64: "base64-encoded string",
    base64url: "base64url-encoded string",
    json_string: "JSON string",
    e164: "E.164 number",
    currency_code: "currency code",
    credit_card: "credit card number",
    iban: "IBAN",
    jwt: "JWT",
    template_literal: "input"
  }, r = {
    // Compatibility: "nan" -> "NaN" for display
    nan: "NaN"
    // All other type names omitted - they fall back to raw values via ?? operator
  };
  function o(i, s) {
    return i === "number" && typeof s == "number" && !Number.isFinite(s) ? String(s) : r[i] ?? i;
  }
  return (i) => {
    switch (i.code) {
      case "invalid_type": {
        const s = o(i.expected), u = Io(i.input), c = o(u, i.input);
        return `Invalid input: expected ${s}, received ${c}`;
      }
      case "invalid_value":
        return i.values.length === 1 ? `Invalid input: expected ${An(i.values[0])}` : `Invalid option: expected one of ${jt(i.values, "|")}`;
      case "too_big": {
        const s = i.exact ? "exactly " : i.inclusive ? "<=" : "<", u = t(i.origin);
        return u ? `Too big: expected ${i.origin ?? "value"} to have ${s}${i.maximum.toString()} ${u.unit ?? "elements"}` : `Too big: expected ${i.origin ?? "value"} to be ${s}${i.maximum.toString()}`;
      }
      case "too_small": {
        const s = i.exact ? "exactly " : i.inclusive ? ">=" : ">", u = t(i.origin);
        return u ? `Too small: expected ${i.origin} to have ${s}${i.minimum.toString()} ${u.unit}` : `Too small: expected ${i.origin} to be ${s}${i.minimum.toString()}`;
      }
      case "invalid_format": {
        const s = i;
        return s.format === "starts_with" ? `Invalid string: must start with "${s.prefix}"` : s.format === "ends_with" ? `Invalid string: must end with "${s.suffix}"` : s.format === "includes" ? `Invalid string: must include "${s.includes}"` : s.format === "regex" ? `Invalid string: must match pattern ${s.pattern}` : `Invalid ${n[s.format] ?? i.format}`;
      }
      case "not_multiple_of":
        return `Invalid number: must be a multiple of ${i.divisor}`;
      case "unrecognized_keys":
        return `Unrecognized key${i.keys.length > 1 ? "s" : ""}: ${jt(i.keys, ", ")}`;
      case "invalid_key":
        return `Invalid key in ${i.origin}`;
      case "invalid_union":
        return i.options && Array.isArray(i.options) && i.options.length > 0 ? `Invalid discriminator value. Expected ${i.options.map((u) => `'${u}'`).join(" | ")}` : i.inclusive === !1 ? "Invalid input: more than one option matched" : "Invalid input";
      case "invalid_element":
        return `Invalid value in ${i.origin}`;
      default:
        return "Invalid input";
    }
  };
};
function uu() {
  return {
    localeError: su()
  };
}
var sn;
class cu {
  constructor() {
    this._map = /* @__PURE__ */ new WeakMap(), this._idmap = /* @__PURE__ */ new Map();
  }
  add(t, ...n) {
    const r = n[0];
    return this._map.set(t, r), r && typeof r == "object" && "id" in r && this._idmap.set(r.id, t), this;
  }
  clear() {
    return this._map = /* @__PURE__ */ new WeakMap(), this._idmap = /* @__PURE__ */ new Map(), this;
  }
  remove(t) {
    const n = this._map.get(t);
    return n && typeof n == "object" && "id" in n && this._idmap.delete(n.id), this._map.delete(t), this;
  }
  get(t) {
    const n = t._zod.parent;
    if (n) {
      const r = { ...this.get(n) ?? {} };
      delete r.id;
      const o = { ...r, ...this._map.get(t) };
      return Object.keys(o).length ? o : void 0;
    }
    return this._map.get(t);
  }
  has(t) {
    return this._map.has(t);
  }
}
function au() {
  return new cu();
}
(sn = globalThis).__zod_globalRegistry ?? (sn.__zod_globalRegistry = au());
const fe = globalThis.__zod_globalRegistry;
function rr(e) {
  return e.checks && (e.checks = [...e.checks]), e;
}
// @__NO_SIDE_EFFECTS__
function lu(e, t) {
  return new e(rr({ type: "string", ..._(t) }));
}
// @__NO_SIDE_EFFECTS__
function fu(e, t) {
  return new e({
    type: "string",
    format: "email",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function du(e, t) {
  return new e({
    type: "string",
    format: "guid",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function pu(e, t) {
  return new e({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function hu(e, t) {
  return new e({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: !1,
    version: "v4",
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function mu(e, t) {
  return new e({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: !1,
    version: "v6",
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function _u(e, t) {
  return new e({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: !1,
    version: "v7",
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function gu(e, t) {
  return new e({
    type: "string",
    format: "url",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function vu(e, t) {
  return new e({
    type: "string",
    format: "emoji",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function yu(e, t) {
  return new e({
    type: "string",
    format: "nanoid",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function bu(e, t) {
  return new e({
    type: "string",
    format: "cuid",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function wu(e, t) {
  return new e({
    type: "string",
    format: "cuid2",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function zu(e, t) {
  return new e({
    type: "string",
    format: "ulid",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function ku(e, t) {
  return new e({
    type: "string",
    format: "xid",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function Ou(e, t) {
  return new e({
    type: "string",
    format: "ksuid",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function $u(e, t) {
  return new e({
    type: "string",
    format: "ipv4",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function Su(e, t) {
  return new e({
    type: "string",
    format: "ipv6",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function Iu(e, t) {
  return new e({
    type: "string",
    format: "cidrv4",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function Pu(e, t) {
  return new e({
    type: "string",
    format: "cidrv6",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function Zu(e, t) {
  return new e({
    type: "string",
    format: "base64",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function Eu(e, t) {
  return new e({
    type: "string",
    format: "base64url",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function Au(e, t) {
  return new e({
    type: "string",
    format: "e164",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function Nu(e, t) {
  return new e({
    type: "string",
    format: "jwt",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function or(e, t) {
  return new e({
    type: "string",
    format: "datetime",
    check: "string_format",
    offset: !1,
    local: !1,
    precision: null,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function Tu(e, t) {
  return new e({
    type: "string",
    format: "date",
    check: "string_format",
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function Ru(e, t) {
  return new e({
    type: "string",
    format: "time",
    check: "string_format",
    precision: null,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function ju(e, t) {
  return new e({
    type: "string",
    format: "duration",
    check: "string_format",
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function Du(e, t) {
  return new e(rr({ type: "number", checks: [], ..._(t) }));
}
// @__NO_SIDE_EFFECTS__
function Cu(e, t) {
  return new e({
    type: "number",
    check: "number_format",
    abort: !1,
    format: "safeint",
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function Mu(e, t) {
  return new e({
    type: "boolean",
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function Uu(e, t) {
  return new e({
    type: "null",
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function Lu(e) {
  return new e({
    type: "unknown"
  });
}
// @__NO_SIDE_EFFECTS__
function xu(e, t) {
  return new e({
    type: "never",
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function un(e, t) {
  return new xn({
    check: "less_than",
    ..._(t),
    value: e,
    inclusive: !1
  });
}
// @__NO_SIDE_EFFECTS__
function He(e, t) {
  return new xn({
    check: "less_than",
    ..._(t),
    value: e,
    inclusive: !0
  });
}
// @__NO_SIDE_EFFECTS__
function cn(e, t) {
  return new Fn({
    check: "greater_than",
    ..._(t),
    value: e,
    inclusive: !1
  });
}
// @__NO_SIDE_EFFECTS__
function Qe(e, t) {
  return new Fn({
    check: "greater_than",
    ..._(t),
    value: e,
    inclusive: !0
  });
}
// @__NO_SIDE_EFFECTS__
function an(e, t) {
  return new Ni({
    check: "multiple_of",
    ..._(t),
    value: e
  });
}
// @__NO_SIDE_EFFECTS__
function ir(e, t) {
  return new Ri({
    check: "max_length",
    ..._(t),
    maximum: e
  });
}
// @__NO_SIDE_EFFECTS__
function Ee(e, t) {
  return new ji({
    check: "min_length",
    ..._(t),
    minimum: e
  });
}
// @__NO_SIDE_EFFECTS__
function sr(e, t) {
  return new Di({
    check: "length_equals",
    ..._(t),
    length: e
  });
}
// @__NO_SIDE_EFFECTS__
function Fu(e, t) {
  return new Ci({
    check: "string_format",
    format: "regex",
    ..._(t),
    pattern: e
  });
}
// @__NO_SIDE_EFFECTS__
function Ju(e) {
  return new Mi({
    check: "string_format",
    format: "lowercase",
    ..._(e)
  });
}
// @__NO_SIDE_EFFECTS__
function qu(e) {
  return new Ui({
    check: "string_format",
    format: "uppercase",
    ..._(e)
  });
}
// @__NO_SIDE_EFFECTS__
function Vu(e, t) {
  return new Li({
    check: "string_format",
    format: "includes",
    ..._(t),
    includes: e
  });
}
// @__NO_SIDE_EFFECTS__
function Ku(e, t) {
  return new xi({
    check: "string_format",
    format: "starts_with",
    ..._(t),
    prefix: e
  });
}
// @__NO_SIDE_EFFECTS__
function Bu(e, t) {
  return new Fi({
    check: "string_format",
    format: "ends_with",
    ..._(t),
    suffix: e
  });
}
// @__NO_SIDE_EFFECTS__
function se(e) {
  return new Ji({
    check: "overwrite",
    tx: e
  });
}
// @__NO_SIDE_EFFECTS__
function Wu(e) {
  return /* @__PURE__ */ se((t) => t.normalize(e));
}
// @__NO_SIDE_EFFECTS__
function Gu() {
  return /* @__PURE__ */ se((e) => e.trim());
}
// @__NO_SIDE_EFFECTS__
function Yu() {
  return /* @__PURE__ */ se((e) => e.toLowerCase());
}
// @__NO_SIDE_EFFECTS__
function Xu() {
  return /* @__PURE__ */ se((e) => e.toUpperCase());
}
// @__NO_SIDE_EFFECTS__
function Hu() {
  return /* @__PURE__ */ se((e) => ho(e));
}
// @__NO_SIDE_EFFECTS__
function Qu(e, t, n) {
  return new e({
    type: "array",
    element: t,
    // get element() {
    //   return element;
    // },
    ..._(n)
  });
}
// @__NO_SIDE_EFFECTS__
function ec(e, t, n) {
  return new e({
    type: "custom",
    check: "custom",
    fn: t,
    ..._(n)
  });
}
// @__NO_SIDE_EFFECTS__
function tc(e, t) {
  const n = /* @__PURE__ */ nc((r) => (r.addIssue = (o) => {
    if (typeof o == "string")
      r.issues.push(he(o, r.value, n._zod.def));
    else {
      const i = o;
      i.fatal && (i.continue = !1), i.code ?? (i.code = "custom"), "input" in i || (i.input = r.value), i.inst ?? (i.inst = n), i.continue ?? (i.continue = !n._zod.def.abort), r.issues.push(he(i));
    }
  }, e(r.value, r)), t);
  return n;
}
// @__NO_SIDE_EFFECTS__
function nc(e, t) {
  const n = new R({
    check: "custom",
    ..._(t)
  });
  return n._zod.check = e, n;
}
function pe(e, ...t) {
  for (const n of t)
    for (const r of Reflect.ownKeys(n))
      Object.prototype.propertyIsEnumerable.call(n, r) && K(e, r, n[r]);
  return e;
}
function Ae(e) {
  let t = e?.target ?? "draft-2020-12";
  return t === "draft-4" && (t = "draft-04"), t === "draft-7" && (t = "draft-07"), {
    processors: e.processors ?? {},
    metadataRegistry: e?.metadata ?? fe,
    target: t,
    unrepresentable: e?.unrepresentable ?? "throw",
    override: e?.override ?? (() => {
    }),
    io: e?.io ?? "output",
    counter: 0,
    seen: /* @__PURE__ */ new Map(),
    sharedDefsExtractedFor: void 0,
    sharedEmitDoneFor: void 0,
    cycles: e?.cycles ?? "ref",
    reused: e?.reused ?? "inline",
    intersections: [],
    deferred: [],
    external: e?.external ?? void 0
  };
}
function E(e, t, n, r, o) {
  const i = typeof t.unrepresentable == "function" ? t.unrepresentable({ zodSchema: e, path: r.path, message: o }) : t.unrepresentable;
  if (i === "any")
    return !1;
  if (i === void 0 || i === "throw")
    throw new Error(o);
  return Object.assign(n, i), !0;
}
function O(e, t, n = { path: [], schemaPath: [] }) {
  var r;
  const o = e._zod.def, i = t.seen.get(e);
  if (i)
    return i.count++, n.schemaPath.includes(e) && (i.cycle = n.path), i.schema;
  const s = { schema: {}, count: 1, cycle: void 0, path: n.path };
  t.seen.set(e, s), t.sharedDefsExtractedFor = void 0, t.sharedEmitDoneFor = void 0;
  const u = e._zod.toJSONSchema?.();
  if (u)
    s.schema = u;
  else {
    const l = {
      ...n,
      schemaPath: [...n.schemaPath, e],
      path: n.path
    };
    if (e._zod.processJSONSchema)
      e._zod.processJSONSchema(t, s.schema, l);
    else {
      const h = s.schema, p = t.processors[o.type];
      if (!p)
        throw new Error(`[toJSONSchema]: Non-representable type encountered: ${o.type}`);
      p(e, t, h, l);
    }
    const d = e._zod.parent;
    d && (s.ref || (s.ref = d), O(d, t, l), t.seen.get(d).isParent = !0);
  }
  const c = t.metadataRegistry.get(e);
  return c && pe(s.schema, c), t.io === "input" && A(e) && (delete s.schema.examples, delete s.schema.default), t.io === "input" && "_prefault" in s.schema && ((r = s.schema).default ?? (r.default = s.schema._prefault)), delete s.schema._prefault, t.seen.get(e).schema;
}
function ln(e) {
  return e.replace(/~/g, "~0").replace(/\//g, "~1");
}
function Ne(e, t) {
  const n = e.seen.get(t);
  if (!n)
    throw new Error("Unprocessed schema. This is a bug in Zod.");
  if (e.external && e.sharedDefsExtractedFor === e.external)
    return;
  const r = /* @__PURE__ */ new Map();
  for (const s of e.seen.entries()) {
    const u = e.metadataRegistry.get(s[0])?.id;
    if (u) {
      const c = r.get(u);
      if (c && c !== s[0])
        throw new Error(`Duplicate schema id "${u}" detected during JSON Schema conversion. Two different schemas cannot share the same id when converted together.`);
      r.set(u, s[0]);
    }
  }
  const o = (s) => {
    const u = e.target === "draft-2020-12" ? "$defs" : "definitions";
    if (e.external) {
      const d = e.external.registry.get(s[0])?.id, h = e.external.uri ?? ((m) => m);
      if (d)
        return { ref: h(d) };
      const p = s[1].defId ?? s[1].schema.id ?? `schema${e.counter++}`;
      return s[1].defId = p, { defId: p, ref: `${h("__shared")}#/${u}/${ln(p)}` };
    }
    const c = "#", a = `${c}/${u}/`;
    if (s[1] === n && !s[1].schema.id)
      return { ref: c };
    const l = s[1].schema.id ?? `__schema${e.counter++}`;
    return { defId: l, ref: a + ln(l) };
  }, i = (s) => {
    if (s[1].schema.$ref)
      return;
    const u = s[1], { ref: c, defId: a } = o(s);
    u.def = { ...u.schema }, a && (u.defId = a);
    const l = u.schema;
    for (const d in l)
      delete l[d];
    l.$ref = c;
  };
  if (e.cycles === "throw")
    for (const s of e.seen.entries()) {
      const u = s[1];
      if (u.cycle)
        throw new Error(`Cycle detected: #/${u.cycle?.join("/")}/<root>

Set the \`cycles\` parameter to \`"ref"\` to resolve cyclical schemas with defs.`);
    }
  for (const s of e.seen.entries()) {
    const u = s[1];
    if (t === s[0]) {
      i(s);
      continue;
    }
    if (e.external) {
      const a = e.external.registry.get(s[0])?.id;
      if (t !== s[0] && a) {
        i(s);
        continue;
      }
    }
    if (e.metadataRegistry.get(s[0])?.id) {
      i(s);
      continue;
    }
    if (u.cycle) {
      i(s);
      continue;
    }
    u.count > 1 && e.reused === "ref" && i(s);
  }
  e.external && (e.sharedDefsExtractedFor = e.external);
}
function ur(e) {
  const t = e.anyOf;
  if (!Array.isArray(t) || t.length === 0 || e.type !== void 0)
    return;
  const n = [];
  for (const r of t) {
    if (!r || typeof r != "object")
      return;
    ur(r);
    const o = Object.keys(r);
    if (o.length !== 1 || o[0] !== "type")
      return;
    const i = r.type;
    for (const s of Array.isArray(i) ? i : [i]) {
      if (typeof s != "string")
        return;
      n.includes(s) || n.push(s);
    }
  }
  delete e.anyOf, e.type = n.length === 1 ? n[0] : n;
}
const cr = /* @__PURE__ */ new Set(["type", "properties", "required", "additionalProperties"]), fn = ["oneOf", "anyOf"];
function dn(e) {
  const t = e.additionalProperties;
  return t === void 0 || t === !1 || typeof t != "object" || t === null ? null : Object.keys(t).length ? t : null;
}
function at(e) {
  const t = [];
  for (const i of e) {
    if (typeof i != "object" || i.type !== "object")
      return null;
    for (const s in i)
      if (!cr.has(s))
        return null;
    t.push(i);
  }
  const n = {}, r = /* @__PURE__ */ new Set();
  for (const i of t) {
    for (const s in i.properties) {
      if (Object.prototype.hasOwnProperty.call(n, s))
        continue;
      const u = [];
      for (const a of t) {
        const l = a.properties?.[s] ?? dn(a);
        l != null && (u.some((d) => JSON.stringify(d) === JSON.stringify(l)) || u.push(l));
      }
      const c = u.length === 1 ? u[0] : at(u) ?? { allOf: u };
      K(n, s, c);
    }
    for (const s of i.required ?? [])
      r.add(s);
  }
  const o = { type: "object", properties: n };
  if (r.size && (o.required = [...r]), t.every((i) => i.additionalProperties === !1))
    o.additionalProperties = !1;
  else {
    const i = [];
    for (const s of t) {
      const u = dn(s);
      u && !i.some((c) => JSON.stringify(c) === JSON.stringify(u)) && i.push(u);
    }
    i.length === 1 ? o.additionalProperties = i[0] : i.length > 1 && (o.additionalProperties = { allOf: i });
  }
  return o;
}
function rc(e) {
  const t = e.allOf;
  if (!Array.isArray(t) || t.length < 2)
    return;
  for (const o of cr)
    if (o in e)
      return;
  const n = t.filter((o) => fn.some((i) => Array.isArray(o[i])));
  let r = null;
  if (!n.length)
    r = at(t);
  else {
    const o = n[0], i = fn.find((c) => Array.isArray(o[c]));
    if (Object.keys(o).length !== 1)
      return;
    const s = t.filter((c) => c !== o), u = o[i].map((c) => at([...s, c]));
    if (u.some((c) => !c))
      return;
    r = { [i]: u };
  }
  r && (delete e.allOf, pe(e, r));
}
function Te(e, t) {
  const n = e.seen.get(t);
  if (!n)
    throw new Error("Unprocessed schema. This is a bug in Zod.");
  const r = (u) => {
    const c = e.seen.get(u);
    if (c.ref === null)
      return;
    const a = c.def ?? c.schema, l = { ...a }, d = c.ref;
    if (c.ref = null, d) {
      r(d);
      const p = e.seen.get(d), m = p.schema;
      if (m.$ref && (e.target === "draft-07" || e.target === "draft-04" || e.target === "openapi-3.0") ? (a.allOf = a.allOf ?? [], a.allOf.push(m)) : pe(a, m), pe(a, l), u._zod.parent === d)
        for (const v in a)
          v === "$ref" || v === "allOf" || v in l || delete a[v];
      if (m.$ref && p.def)
        for (const v in a)
          v === "$ref" || v === "allOf" || v in p.def && JSON.stringify(a[v]) === JSON.stringify(p.def[v]) && delete a[v];
    }
    const h = u._zod.parent;
    if (h && h !== d) {
      r(h);
      const p = e.seen.get(h);
      if (p?.schema.$ref && (a.$ref = p.schema.$ref, p.def))
        for (const m in a)
          m === "$ref" || m === "allOf" || m in p.def && JSON.stringify(a[m]) === JSON.stringify(p.def[m]) && delete a[m];
    }
    e.override({
      zodSchema: u,
      jsonSchema: a,
      path: c.path ?? []
    });
  };
  if (!e.external || e.sharedEmitDoneFor !== e.external) {
    for (const u of [...e.seen.entries()].reverse())
      r(u[0]);
    if (e.target !== "openapi-3.0")
      for (const u of e.seen.entries())
        ur(u[1].def ?? u[1].schema);
    for (const u of e.deferred)
      u();
    if (e.intersections.length) {
      const u = /* @__PURE__ */ new Map();
      for (const c of e.seen.values())
        for (const a of [c.schema, c.def]) {
          const l = a?.allOf;
          if (!Array.isArray(l))
            continue;
          const d = u.get(l);
          d ? d.push(a) : u.set(l, [a]);
        }
      for (const c of e.intersections)
        for (const a of u.get(c) ?? [])
          rc(a);
    }
  }
  const o = {};
  if (e.target === "draft-2020-12" ? o.$schema = "https://json-schema.org/draft/2020-12/schema" : e.target === "draft-07" ? o.$schema = "http://json-schema.org/draft-07/schema#" : e.target === "draft-04" ? o.$schema = "http://json-schema.org/draft-04/schema#" : e.target, e.external?.uri) {
    const u = e.external.registry.get(t)?.id;
    if (!u)
      throw new Error("Schema is missing an `id` property");
    o.$id = e.external.uri(u);
  }
  pe(o, n.defId ? n.schema : n.def ?? n.schema);
  const i = e.metadataRegistry.get(t)?.id;
  i !== void 0 && o.id === i && delete o.id;
  const s = e.external?.defs ?? {};
  if (!e.external || e.sharedEmitDoneFor !== e.external)
    for (const u of e.seen.entries()) {
      const c = u[1];
      c.def && c.defId && (c.def.id === c.defId && delete c.def.id, K(s, c.defId, c.def));
    }
  e.external && (e.sharedEmitDoneFor = e.external), e.external || Object.keys(s).length > 0 && (e.target === "draft-2020-12" ? o.$defs = s : o.definitions = s);
  try {
    const u = JSON.parse(JSON.stringify(o));
    return Object.defineProperty(u, "~standard", {
      value: {
        ...t["~standard"],
        jsonSchema: {
          input: Re(t, "input", e.processors),
          output: Re(t, "output", e.processors)
        }
      },
      enumerable: !1,
      writable: !1
    }), u;
  } catch {
    throw new Error("Error converting schema to JSON.");
  }
}
function A(e, t) {
  const n = t ?? { seen: /* @__PURE__ */ new Set() };
  if (n.seen.has(e))
    return !1;
  n.seen.add(e);
  const r = e._zod.def;
  if (r.type === "transform")
    return !0;
  if (r.type === "array")
    return A(r.element, n);
  if (r.type === "set")
    return A(r.valueType, n);
  if (r.type === "lazy")
    return A(r.getter(), n);
  if (r.type === "promise" || r.type === "optional" || r.type === "nonoptional" || r.type === "nullable" || r.type === "readonly" || r.type === "default" || r.type === "prefault" || r.type === "catch")
    return A(r.innerType, n);
  if (r.type === "intersection")
    return A(r.left, n) || A(r.right, n);
  if (r.type === "record" || r.type === "map")
    return A(r.keyType, n) || A(r.valueType, n);
  if (r.type === "pipe")
    return e._zod.traits.has("$ZodCodec") ? !0 : A(r.in, n) || A(r.out, n);
  if (r.type === "object") {
    for (const o in r.shape)
      if (A(r.shape[o], n))
        return !0;
    return !1;
  }
  if (r.type === "union") {
    for (const o of r.options)
      if (A(o, n))
        return !0;
    return !1;
  }
  if (r.type === "tuple") {
    for (const o of r.items)
      if (A(o, n))
        return !0;
    return !!(r.rest && A(r.rest, n));
  }
  return !1;
}
const oc = (e, t = {}) => (n) => {
  const r = Ae({ ...n, processors: t });
  return O(e, r), Ne(r, e), Te(r, e);
}, Re = (e, t, n = {}) => (r) => {
  const { libraryOptions: o, target: i } = r ?? {}, s = Ae({ ...o ?? {}, target: i, io: t, processors: n });
  return O(e, s), Ne(s, e), Te(s, e);
}, oe = (e, t, n) => {
  (e[t] === void 0 || n > e[t]) && (e[t] = n);
}, ie = (e, t, n) => {
  (e[t] === void 0 || n < e[t]) && (e[t] = n);
}, pn = (e, t) => {
  oe(e, "minimum", t), ie(e, "maximum", t);
}, ar = (e, t) => {
  e.multipleOf ?? (e.multipleOf = []), e.multipleOf.includes(t) || e.multipleOf.push(t);
}, lr = (e, t) => {
  e.patterns ?? (e.patterns = /* @__PURE__ */ new Set()), e.patterns.add(t);
}, fr = (e, t) => {
  e.mime = e.mime ? e.mime.filter((n) => t.includes(n)) : [...t];
}, dr = (e, t) => {
  e.format = t, t.includes("int") && (e.isInt = !0);
}, hn = (e, t) => oe(e, "minimum", t.minimum), mn = (e, t) => ie(e, "maximum", t.maximum), _n = (e) => (t, n) => {
  dr(t, n.format);
  const [r, o] = e[n.format];
  oe(t, "minimum", r), ie(t, "maximum", o);
}, ic = {
  greater_than: (e, t) => oe(e, t.inclusive ? "minimum" : "exclusiveMinimum", t.value),
  less_than: (e, t) => ie(e, t.inclusive ? "maximum" : "exclusiveMaximum", t.value),
  multiple_of: (e, t) => ar(e, t.value),
  number_format: _n(Nn),
  bigint_format: _n(vo),
  min_length: hn,
  max_length: mn,
  length_equals: (e, t) => pn(e, t.length),
  min_size: hn,
  max_size: mn,
  size_equals: (e, t) => pn(e, t.size),
  string_format: (e, t) => {
    dr(e, t.format), t.pattern && lr(e, t.pattern), (t.format === "base64" || t.format === "base64url") && (e.contentEncoding = t.format), (t.local || t.precision === -1) && (e.laxFormat = !0);
  },
  mime_type: (e, t) => fr(e, t.mime)
};
function D(e) {
  const t = {}, n = e._zod.def, r = e._zod.traits.has("$ZodCheck") ? [e, ...n.checks ?? []] : n.checks ?? [];
  for (const i of r)
    ic[i._zod.def.check]?.(t, i._zod.def);
  const o = e._zod.bag;
  o.minimum !== void 0 && oe(t, "minimum", o.minimum), o.exclusiveMinimum !== void 0 && oe(t, "exclusiveMinimum", o.exclusiveMinimum), o.maximum !== void 0 && ie(t, "maximum", o.maximum), o.exclusiveMaximum !== void 0 && ie(t, "exclusiveMaximum", o.exclusiveMaximum), o.multipleOf !== void 0 && ar(t, o.multipleOf), o.format !== void 0 && (t.format ?? (t.format = o.format), o.format.includes("int") && (t.isInt = !0)), o.mime && fr(t, o.mime);
  for (const i of o.patterns ?? [])
    lr(t, i);
  return t;
}
const sc = {
  guid: "uuid",
  url: "uri",
  datetime: "date-time",
  json_string: "json-string",
  regex: ""
  // do not set
}, uc = /* @__PURE__ */ new Map([
  [Gn, vi],
  [zt, yi]
]), pr = (e) => uc.get(e) ?? e, hr = (e, t, n, r) => {
  const o = n;
  o.type = "string";
  const { minimum: i, maximum: s, format: u, patterns: c, contentEncoding: a, laxFormat: l } = D(e);
  if (typeof i == "number" && (o.minLength = i), typeof s == "number" && (o.maxLength = s), u && (o.format = sc[u] ?? u, o.format === "" && delete o.format, (u === "time" || l) && delete o.format), a && (o.contentEncoding = a), c && c.size > 0) {
    const d = [...c].map(pr);
    d.length === 1 ? o.pattern = d[0].source : d.length > 1 && (o.allOf = [
      ...d.map((h) => ({
        ...t.target === "draft-07" || t.target === "draft-04" || t.target === "openapi-3.0" ? { type: "string" } : {},
        pattern: h.source
      }))
    ]);
  }
}, mr = (e, t, n, r) => {
  const o = n, { minimum: i, maximum: s, multipleOf: u, exclusiveMaximum: c, exclusiveMinimum: a, isInt: l } = D(e);
  o.type = l ? "integer" : "number";
  const d = typeof a == "number" && a >= (i ?? Number.NEGATIVE_INFINITY), h = typeof c == "number" && c <= (s ?? Number.POSITIVE_INFINITY), p = t.target === "draft-04" || t.target === "openapi-3.0";
  if (d ? p ? (o.minimum = a, o.exclusiveMinimum = !0) : o.exclusiveMinimum = a : typeof i == "number" && (o.minimum = i), h ? p ? (o.maximum = c, o.exclusiveMaximum = !0) : o.exclusiveMaximum = c : typeof s == "number" && (o.maximum = s), u) {
    const m = /* @__PURE__ */ new Set();
    for (const w of u)
      Number.isFinite(w) && w !== 0 ? m.add(Math.abs(w)) : E(e, t, o, r, `A multipleOf divisor of ${w} cannot be represented in JSON Schema`);
    const [g, ...v] = m;
    g !== void 0 && (o.multipleOf = g), v.length && (o.allOf = [...o.allOf ?? [], ...v.map((w) => ({ multipleOf: w }))]);
  }
}, _r = (e, t, n, r) => {
  n.type = "boolean";
}, cc = (e, t, n, r) => {
  E(e, t, n, r, "BigInt cannot be represented in JSON Schema");
}, ac = (e, t, n, r) => {
  E(e, t, n, r, "Symbols cannot be represented in JSON Schema");
}, gr = (e, t, n, r) => {
  t.target === "openapi-3.0" ? (n.type = "string", n.nullable = !0, n.enum = [null]) : n.type = "null";
}, lc = (e, t, n, r) => {
  E(e, t, n, r, "Undefined cannot be represented in JSON Schema");
}, fc = (e, t, n, r) => {
  E(e, t, n, r, "Void cannot be represented in JSON Schema");
}, vr = (e, t, n, r) => {
  n.not = {};
}, dc = (e, t, n, r) => {
}, yr = (e, t, n, r) => {
}, pc = (e, t, n, r) => {
  E(e, t, n, r, "Date cannot be represented in JSON Schema");
}, br = (e, t, n, r) => {
  const o = e._zod.def, i = rt(o.entries);
  if (i.length === 0) {
    n.not = {};
    return;
  }
  i.every((s) => typeof s == "number") && (n.type = "number"), i.every((s) => typeof s == "string") && (n.type = "string"), n.enum = i;
}, wr = (e, t, n, r) => {
  const o = e._zod.def;
  if (o.values.length === 0) {
    n.not = {};
    return;
  }
  const i = [];
  for (const s of o.values)
    if (s === void 0) {
      if (E(e, t, n, r, "Literal `undefined` cannot be represented in JSON Schema"))
        return;
    } else if (typeof s == "bigint") {
      if (E(e, t, n, r, "BigInt literals cannot be represented in JSON Schema"))
        return;
      i.push(Number(s));
    } else
      i.push(s);
  if (i.length !== 0) if (i.length === 1) {
    const s = i[0];
    n.type = s === null ? "null" : typeof s, t.target === "draft-04" || t.target === "openapi-3.0" ? n.enum = [s] : n.const = s;
  } else
    i.every((s) => typeof s == "number") && (n.type = "number"), i.every((s) => typeof s == "string") && (n.type = "string"), i.every((s) => typeof s == "boolean") && (n.type = "boolean"), i.every((s) => s === null) && (n.type = "null"), n.enum = i;
}, hc = (e, t, n, r) => {
  E(e, t, n, r, "NaN cannot be represented in JSON Schema");
}, mc = (e, t, n, r) => {
  const o = n, i = e._zod.pattern;
  if (!i)
    throw new Error("Pattern not found in template literal");
  o.type = "string", o.pattern = i.source;
}, _c = (e, t, n, r) => {
  const o = n;
  o.type = "string", o.format = "binary", o.contentEncoding = "binary";
  const { minimum: i, maximum: s, mime: u } = D(e);
  i !== void 0 && (o.minLength = i), s !== void 0 && (o.maxLength = s), u && (u.length === 0 ? o.not = {} : u.length === 1 ? o.contentMediaType = u[0] : o.anyOf = u.map((c) => ({ contentMediaType: c })));
}, gc = (e, t, n, r) => {
  n.type = "boolean";
}, zr = (e, t, n, r) => {
  E(e, t, n, r, "Custom types cannot be represented in JSON Schema");
}, kr = (e, t, n, r) => {
  E(e, t, n, r, "Function types cannot be represented in JSON Schema");
}, Or = (e, t, n, r) => {
  E(e, t, n, r, "Transforms cannot be represented in JSON Schema");
}, vc = (e, t, n, r) => {
  E(e, t, n, r, "Map cannot be represented in JSON Schema");
}, yc = (e, t, n, r) => {
  E(e, t, n, r, "Set cannot be represented in JSON Schema");
}, $r = (e, t, n, r) => {
  const o = n, i = e._zod.def, { minimum: s, maximum: u } = D(e);
  typeof s == "number" && (o.minItems = s), typeof u == "number" && (o.maxItems = u), o.type = "array", o.items = O(i.element, t, {
    ...r,
    path: [...r.path, "items"]
  });
};
function me(e) {
  const t = e._zod.def;
  return t.type === "pipe" && t.in._zod.traits.has("$ZodTransform") ? me(t.out) : t.type === "catch" ? me(t.innerType) : e._zod.optin;
}
const Sr = (e, t, n, r) => {
  const o = n, i = e._zod.def, s = i.shape;
  if (Object.getOwnPropertySymbols(s).length && E(e, t, o, r, "Symbol keys cannot be represented in JSON Schema"))
    return;
  o.type = "object", o.properties = {};
  for (const a in s)
    K(o.properties, a, O(s[a], t, {
      ...r,
      path: [...r.path, "properties", a]
    }));
  const c = [];
  for (const a of Object.keys(s)) {
    const l = i.shape[a];
    (t.io === "input" ? me(l) === void 0 : l._zod.optout === void 0) && c.push(a);
  }
  c.length > 0 && (o.required = c), i.catchall?._zod.def.type === "never" ? o.additionalProperties = !1 : i.catchall ? i.catchall && (o.additionalProperties = O(i.catchall, t, {
    ...r,
    path: [...r.path, "additionalProperties"]
  })) : t.io === "output" && (o.additionalProperties = !1);
}, Ir = (e, t, n, r) => {
  const o = e._zod.def, i = o.inclusive === !1, s = o.options.map((u, c) => O(u, t, {
    ...r,
    path: [...r.path, i ? "oneOf" : "anyOf", c]
  }));
  i ? n.oneOf = s : n.anyOf = s;
}, Pr = (e, t, n, r) => {
  const o = e._zod.def, i = O(o.left, t, {
    ...r,
    path: [...r.path, "allOf", 0]
  }), s = O(o.right, t, {
    ...r,
    path: [...r.path, "allOf", 1]
  }), u = (a) => "allOf" in a && Object.keys(a).length === 1, c = [
    ...u(i) ? i.allOf : [i],
    ...u(s) ? s.allOf : [s]
  ];
  n.allOf = c, t.intersections.push(c);
}, Zr = (e, t, n, r) => {
  const o = n, i = e._zod.def;
  o.type = "array";
  const s = t.target === "draft-2020-12" ? "prefixItems" : "items", u = t.target === "draft-2020-12" || t.target === "openapi-3.0" ? "items" : "additionalItems", c = i.items.map((g, v) => O(g, t, {
    ...r,
    path: [...r.path, s, v]
  })), a = i.rest ? O(i.rest, t, {
    ...r,
    path: [...r.path, u, ...t.target === "openapi-3.0" ? [i.items.length] : []]
  }) : null;
  let l = i.items.length;
  for (; l > 0; ) {
    const g = i.items[l - 1];
    if (!(t.io === "input" ? me(g) !== void 0 : g._zod.optout === "optional"))
      break;
    l--;
  }
  const d = i.items.length, h = !i.rest;
  t.target === "draft-2020-12" ? (o.prefixItems = c, h ? o.items = !1 : a && (o.items = a), l > 0 && (o.minItems = l), h && (o.maxItems = d)) : t.target === "openapi-3.0" ? (o.items = {
    anyOf: c
  }, a && o.items.anyOf.push(a), l > 0 && (o.minItems = l), h && (o.maxItems = d)) : (o.items = c, h ? o.additionalItems = !1 : a && (o.additionalItems = a), l > 0 && (o.minItems = l), h && (o.maxItems = d));
  const { minimum: p, maximum: m } = D(e);
  typeof p == "number" && (o.minItems = p), typeof m == "number" && (o.maxItems = m);
};
function lt(e, t, n) {
  if (t.$ref) {
    if (n.has(t))
      return t;
    n.add(t);
    const m = e.get(t)?.def;
    if (!m)
      return t;
    const g = lt(e, m, n);
    return g === m ? t : g;
  }
  for (const m of ["anyOf", "oneOf"]) {
    const g = t[m];
    if (!Array.isArray(g))
      continue;
    const v = g.map((w) => lt(e, w, n));
    v.some((w, N) => w !== g[N]) && (t = { ...t, [m]: v });
  }
  const r = Array.isArray(t.type) ? t.type : [t.type], o = !r.includes("string") && r.some((m) => m === "number" || m === "integer"), i = t.enum ?? (t.const !== void 0 ? [t.const] : void 0);
  if (!o && !i?.some((m) => typeof m == "number"))
    return t;
  const { minimum: s, maximum: u, exclusiveMinimum: c, exclusiveMaximum: a, multipleOf: l, format: d, id: h, ...p } = t;
  return p.enum ? p.enum = p.enum.map((m) => typeof m == "number" ? String(m) : m) : typeof p.const == "number" && (p.const = String(p.const)), o && (p.type = "string", i || (p.pattern = (r.includes("number") ? yt : Ii).source)), p;
}
const ft = /* @__PURE__ */ new WeakMap();
function bc(e) {
  const t = /* @__PURE__ */ new Map();
  for (const r of e.seen.values())
    r.def && !t.has(r.schema) && t.set(r.schema, r);
  const n = /* @__PURE__ */ new Map();
  for (const r of ft.get(e) ?? []) {
    const o = e.seen.get(r), i = (o?.def ?? o?.schema)?.propertyNames;
    if (!i || i === !0 || n.has(i))
      continue;
    const s = lt(t, i, /* @__PURE__ */ new Set());
    s !== i && n.set(i, s);
  }
  if (n.size)
    for (const r of e.seen.values())
      for (const o of [r.schema, r.def]) {
        const i = o && n.get(o.propertyNames);
        i && (o.propertyNames = i);
      }
}
const Er = (e, t, n, r) => {
  const o = n, i = e._zod.def;
  o.type = "object";
  const s = i.keyType, u = D(s).patterns;
  if (i.mode === "loose" && u && u.size > 0) {
    const l = O(i.valueType, t, {
      ...r,
      path: [...r.path, "patternProperties", "*"]
    });
    o.patternProperties = {};
    for (const d of u)
      K(o.patternProperties, pr(d).source, l);
  } else {
    if (t.target === "draft-07" || t.target === "draft-2020-12") {
      o.propertyNames = O(i.keyType, t, {
        ...r,
        path: [...r.path, "propertyNames"]
      });
      let l = ft.get(t);
      l || (l = [], ft.set(t, l), t.deferred.push(() => bc(t))), l.push(e);
    }
    o.additionalProperties = O(i.valueType, t, {
      ...r,
      path: [...r.path, "additionalProperties"]
    });
  }
  const c = s._zod.values, a = t.io === "input" && me(i.valueType) !== void 0;
  if (c && !i.partial && !a) {
    const l = [...c].filter((d) => typeof d == "string" || typeof d == "number");
    l.length > 0 && (o.required = l.map(String));
  }
}, Ar = (e, t, n, r) => {
  const o = e._zod.def, i = O(o.innerType, t, r), s = t.seen.get(e);
  t.target === "openapi-3.0" ? (s.ref = o.innerType, n.nullable = !0) : n.anyOf = [i, { type: "null" }];
}, Nr = (e, t, n, r) => {
  const o = e._zod.def;
  O(o.innerType, t, r);
  const i = t.seen.get(e);
  i.ref = o.innerType;
}, kt = /* @__PURE__ */ Symbol();
function Tr(e, t, n, r, o) {
  let i = !1;
  const s = JSON.stringify(e, (u, c) => typeof c != "bigint" ? c : (i = !0, null));
  return i ? (E(t, n, r, o, "BigInt defaults cannot be represented in JSON Schema"), kt) : JSON.parse(s);
}
const Rr = (e, t, n, r) => {
  const o = e._zod.def;
  O(o.innerType, t, r);
  const i = t.seen.get(e);
  i.ref = o.innerType;
  const s = Tr(o.defaultValue, e, t, n, r);
  s !== kt && (n.default = s);
}, jr = (e, t, n, r) => {
  const o = e._zod.def;
  O(o.innerType, t, r);
  const i = t.seen.get(e);
  if (i.ref = o.innerType, t.io !== "input")
    return;
  const s = Tr(o.defaultValue, e, t, n, r);
  s !== kt && (n._prefault = s);
}, Dr = (e, t, n, r) => {
  const o = e._zod.def;
  O(o.innerType, t, r);
  const i = t.seen.get(e);
  i.ref = o.innerType;
  let s;
  try {
    s = o.catchValue(void 0);
  } catch {
    E(e, t, n, r, "Dynamic catch values are not supported in JSON Schema");
    return;
  }
  n.default = s;
}, Cr = (e, t, n, r) => {
  const o = e._zod.def, i = o.in._zod.traits.has("$ZodTransform"), s = t.io === "input" ? i ? o.out : o.in : o.out;
  O(s, t, r);
  const u = t.seen.get(e);
  u.ref = s;
}, Mr = (e, t, n, r) => {
  const o = e._zod.def;
  O(o.innerType, t, r);
  const i = t.seen.get(e);
  i.ref = o.innerType, n.readOnly = !0;
}, Ur = (e, t, n, r) => {
  const o = e._zod.def;
  O(o.innerType, t, r);
  const i = t.seen.get(e);
  i.ref = o.innerType;
}, Ot = (e, t, n, r) => {
  const o = e._zod.def;
  O(o.innerType, t, r);
  const i = t.seen.get(e);
  i.ref = o.innerType;
}, Lr = (e, t, n, r) => {
  const o = e._zod.innerType;
  O(o, t, r);
  const i = t.seen.get(e);
  i.ref = o;
}, gn = {
  string: hr,
  number: mr,
  boolean: _r,
  bigint: cc,
  symbol: ac,
  null: gr,
  undefined: lc,
  void: fc,
  never: vr,
  any: dc,
  unknown: yr,
  date: pc,
  enum: br,
  literal: wr,
  nan: hc,
  template_literal: mc,
  file: _c,
  success: gc,
  custom: zr,
  function: kr,
  transform: Or,
  map: vc,
  set: yc,
  array: $r,
  object: Sr,
  union: Ir,
  intersection: Pr,
  tuple: Zr,
  record: Er,
  nullable: Ar,
  nonoptional: Nr,
  default: Rr,
  prefault: jr,
  catch: Dr,
  pipe: Cr,
  readonly: Mr,
  promise: Ur,
  optional: Ot,
  lazy: Lr
};
function wc(e, t) {
  if ("_idmap" in e) {
    const r = e, o = Ae({ ...t, processors: gn }), i = {};
    for (const c of r._idmap.entries()) {
      const [a, l] = c;
      O(l, o);
    }
    const s = {}, u = {
      registry: r,
      uri: t?.uri,
      defs: i
    };
    o.external = u;
    for (const c of r._idmap.entries()) {
      const [a, l] = c;
      Ne(o, l), K(s, a, Te(o, l));
    }
    if (Object.keys(i).length > 0) {
      const c = o.target === "draft-2020-12" ? "$defs" : "definitions";
      s.__shared = {
        [c]: i
      };
    }
    return { schemas: s };
  }
  const n = Ae({ ...t, processors: gn });
  return O(e, n), Ne(n, e), Te(n, e);
}
const vn = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
function we(e, t, n) {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    get() {
      const r = n(this);
      return Object.defineProperty(this, t, { value: r, configurable: !0, writable: !0 }), r;
    },
    set(r) {
      Object.defineProperty(this, t, { value: r, configurable: !0, writable: !0 });
    }
  });
}
const zc = (e, t) => {
  Uo.init(e, t), e.name = "ZodError";
  const n = Object.getPrototypeOf(e);
  vn.has(n) || (vn.add(n), we(n, "format", (r) => (o) => Fo(r, o)), we(n, "flatten", (r) => (o) => xo(r, o)), we(n, "addIssue", (r) => (o) => {
    r.issues.push(o), r.message = JSON.stringify(r.issues, ot, 2);
  }), we(n, "addIssues", (r) => (o) => {
    r.issues.push(...o), r.message = JSON.stringify(r.issues, ot, 2);
  }), Object.defineProperty(n, "isEmpty", {
    configurable: !0,
    enumerable: !1,
    get() {
      return this.issues.length === 0;
    }
  }));
}, U = /* @__PURE__ */ f("ZodError", zc, void 0, {
  Parent: Error
}), kc = /* @__PURE__ */ Fe(U), Oc = /* @__PURE__ */ Je(U), $c = /* @__PURE__ */ gt(U), Sc = /* @__PURE__ */ vt(U), Ic = /* @__PURE__ */ Wo(U), Pc = /* @__PURE__ */ Go(U), Zc = /* @__PURE__ */ Yo(U), Ec = /* @__PURE__ */ Xo(U), Ac = /* @__PURE__ */ Ho(U), Nc = /* @__PURE__ */ Qo(U), Tc = /* @__PURE__ */ ei(U), Rc = /* @__PURE__ */ ti(U);
function jc() {
  M.localeError || F(uu());
}
function ge() {
  M.memoizer || F({ memoizer: ou() });
}
const k = /* @__PURE__ */ f("ZodType", (e, t) => (jc(), z.init(e, t), e.def = t, e.type = t.type, e), {
  check(...e) {
    const t = this.def;
    return this.clone(j(t, {
      checks: [
        ...t.checks ?? [],
        ...e.map((n) => typeof n == "function" ? { _zod: { check: n, def: { check: "custom" }, onattach: [] } } : n)
      ]
    }), { parent: !0 });
  },
  with(...e) {
    return this.check(...e);
  },
  clone(e, t) {
    return Q(this, e, t);
  },
  brand() {
    return this;
  },
  register(e, t) {
    return e.add(this, t), this;
  },
  refine(e, t) {
    return this.check(ja(e, t));
  },
  superRefine(e, t) {
    return this.check(Da(e, t));
  },
  overwrite(e) {
    return this.check(/* @__PURE__ */ se(e));
  },
  optional() {
    return bn(this);
  },
  exactOptional() {
    return va(this);
  },
  nullable() {
    return wn(this);
  },
  nullish() {
    return bn(wn(this));
  },
  nonoptional(e) {
    return Oa(this, e);
  },
  array() {
    return C(this);
  },
  or(e) {
    return Pt([this, e]);
  },
  and(e) {
    return da(this, e);
  },
  transform(e) {
    return zn(this, ga(e));
  },
  default(e) {
    return wa(this, e);
  },
  prefault(e) {
    return ka(this, e);
  },
  catch(e) {
    return Sa(this, e);
  },
  pipe(e) {
    return zn(this, e);
  },
  readonly() {
    return Za(this);
  },
  describe(e) {
    const t = this.clone();
    return fe.add(t, { description: e }), t;
  },
  meta(...e) {
    if (e.length === 0)
      return fe.get(this);
    const t = this.clone();
    return fe.add(t, e[0]), t;
  },
  isOptional() {
    return this.safeParse(void 0).success;
  },
  isNullable() {
    return this.safeParse(null).success;
  },
  apply(e, ...t) {
    return t.length === 0 ? e(this) : e(this, ...t);
  },
  // Overrides core's `~standard` to add `jsonSchema`. Must stay a prototype entry: redefining it per instance demotes instances to dictionary mode.
  get "~standard"() {
    return Rn(this, "~standard", {
      ...qn(this),
      jsonSchema: {
        input: Re(this, "input"),
        output: Re(this, "output")
      }
    });
  },
  set "~standard"(e) {
    Y(this, "~standard", e);
  },
  parse: function e(t, n) {
    return kc(this, t, n, { callee: e });
  },
  parseAsync: async function e(t, n) {
    return await Oc(this, t, n, { callee: e });
  },
  safeParse(e, t) {
    return $c(this, e, t);
  },
  async safeParseAsync(e, t) {
    return Sc(this, e, t);
  },
  // `spa` is an alias: same function object as `safeParseAsync`, as before.
  get spa() {
    return this?.safeParseAsync;
  },
  set spa(e) {
    Y(this, "spa", e);
  },
  validate(e, t) {
    return Vo(this, e, t);
  },
  validateAsync(e, t) {
    return Bo(this, e, t);
  },
  encode: function e(t, n) {
    return Ic(this, t, n, { callee: e });
  },
  decode: function e(t, n) {
    return Pc(this, t, n, { callee: e });
  },
  encodeAsync: async function e(t, n) {
    return await Zc(this, t, n, { callee: e });
  },
  decodeAsync: async function e(t, n) {
    return await Ec(this, t, n, { callee: e });
  },
  safeEncode(e, t) {
    return Ac(this, e, t);
  },
  safeDecode(e, t) {
    return Nc(this, e, t);
  },
  async safeEncodeAsync(e, t) {
    return Tc(this, e, t);
  },
  async safeDecodeAsync(e, t) {
    return Rc(this, e, t);
  },
  toJSONSchema(e) {
    return oc(this, {})(e);
  },
  // Reads through to the registry on every access, so it must not cache.
  get description() {
    return fe.get(this)?.description;
  },
  // No setter: `schema._def = x` throws, as it did when `_def` was a non-writable own property.
  get _def() {
    return this._zod.def;
  }
}), xr = /* @__PURE__ */ f(
  "_ZodString",
  (e, t) => {
    wt.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => hr(e, n, r);
  },
  /* @__PURE__ */ jn({
    format: (e) => D(e).format ?? null,
    minLength: (e) => D(e).minimum ?? null,
    maxLength: (e) => D(e).maximum ?? null
  }, {
    regex(...e) {
      return this.check(/* @__PURE__ */ Fu(...e));
    },
    includes(...e) {
      return this.check(/* @__PURE__ */ Vu(...e));
    },
    startsWith(...e) {
      return this.check(/* @__PURE__ */ Ku(...e));
    },
    endsWith(...e) {
      return this.check(/* @__PURE__ */ Bu(...e));
    },
    min(...e) {
      return this.check(/* @__PURE__ */ Ee(...e));
    },
    max(...e) {
      return this.check(/* @__PURE__ */ ir(...e));
    },
    length(...e) {
      return this.check(/* @__PURE__ */ sr(...e));
    },
    nonempty(...e) {
      return this.check(/* @__PURE__ */ Ee(1, ...e));
    },
    lowercase(e) {
      return this.check(/* @__PURE__ */ Ju(e));
    },
    uppercase(e) {
      return this.check(/* @__PURE__ */ qu(e));
    },
    trim() {
      return this.check(/* @__PURE__ */ Gu());
    },
    normalize(...e) {
      return this.check(/* @__PURE__ */ Wu(...e));
    },
    toLowerCase() {
      return this.check(/* @__PURE__ */ Yu());
    },
    toUpperCase() {
      return this.check(/* @__PURE__ */ Xu());
    },
    slugify() {
      return this.check(/* @__PURE__ */ Hu());
    }
  })
), Dc = /* @__PURE__ */ f("ZodString", (e, t) => {
  wt.init(e, t), xr.init(e, t);
}, {
  email(e) {
    return this.check(/* @__PURE__ */ fu(Lc, e));
  },
  url(e) {
    return this.check(/* @__PURE__ */ gu(Fc, e));
  },
  jwt(e) {
    return this.check(/* @__PURE__ */ Nu(ra, e));
  },
  emoji(e) {
    return this.check(/* @__PURE__ */ vu(Jc, e));
  },
  guid(e) {
    return this.check(/* @__PURE__ */ du(xc, e));
  },
  uuid(e) {
    return this.check(/* @__PURE__ */ pu(ze, e));
  },
  uuidv4(e) {
    return this.check(/* @__PURE__ */ hu(ze, e));
  },
  uuidv6(e) {
    return this.check(/* @__PURE__ */ mu(ze, e));
  },
  uuidv7(e) {
    return this.check(/* @__PURE__ */ _u(ze, e));
  },
  nanoid(e) {
    return this.check(/* @__PURE__ */ yu(qc, e));
  },
  cuid(e) {
    return this.check(/* @__PURE__ */ bu(Vc, e));
  },
  cuid2(e) {
    return this.check(/* @__PURE__ */ wu(Kc, e));
  },
  ulid(e) {
    return this.check(/* @__PURE__ */ zu(Bc, e));
  },
  base64(e) {
    return this.check(/* @__PURE__ */ Zu(ea, e));
  },
  base64url(e) {
    return this.check(/* @__PURE__ */ Eu(ta, e));
  },
  xid(e) {
    return this.check(/* @__PURE__ */ ku(Wc, e));
  },
  ksuid(e) {
    return this.check(/* @__PURE__ */ Ou(Gc, e));
  },
  ipv4(e) {
    return this.check(/* @__PURE__ */ $u(Yc, e));
  },
  ipv6(e) {
    return this.check(/* @__PURE__ */ Su(Xc, e));
  },
  cidrv4(e) {
    return this.check(/* @__PURE__ */ Iu(Hc, e));
  },
  cidrv6(e) {
    return this.check(/* @__PURE__ */ Pu(Qc, e));
  },
  e164(e) {
    return this.check(/* @__PURE__ */ Au(na, e));
  },
  datetime(e) {
    return this.check(/* @__PURE__ */ or(Fr, e));
  },
  date(e) {
    return this.check(/* @__PURE__ */ Tu(Cc, e));
  },
  time(e) {
    return this.check(/* @__PURE__ */ Ru(Mc, e));
  },
  duration(e) {
    return this.check(/* @__PURE__ */ ju(Uc, e));
  }
});
function q(e) {
  return /* @__PURE__ */ lu(Dc, e);
}
const P = /* @__PURE__ */ f("ZodStringFormat", (e, t) => {
  I.init(e, t), xr.init(e, t);
}), Fr = /* @__PURE__ */ f("ZodISODateTime", (e, t) => {
  as.init(e, t), P.init(e, t);
}), Cc = /* @__PURE__ */ f("ZodISODate", (e, t) => {
  ls.init(e, t), P.init(e, t);
}), Mc = /* @__PURE__ */ f("ZodISOTime", (e, t) => {
  fs.init(e, t), P.init(e, t);
}), Uc = /* @__PURE__ */ f("ZodISODuration", (e, t) => {
  ds.init(e, t), P.init(e, t);
}), Lc = /* @__PURE__ */ f("ZodEmail", (e, t) => {
  Gi.init(e, t), P.init(e, t);
}), xc = /* @__PURE__ */ f("ZodGUID", (e, t) => {
  Bi.init(e, t), P.init(e, t);
}), ze = /* @__PURE__ */ f("ZodUUID", (e, t) => {
  Wi.init(e, t), P.init(e, t);
}), Fc = /* @__PURE__ */ f("ZodURL", (e, t) => {
  ts.init(e, t), P.init(e, t);
}), Jc = /* @__PURE__ */ f("ZodEmoji", (e, t) => {
  ns.init(e, t), P.init(e, t);
}), qc = /* @__PURE__ */ f("ZodNanoID", (e, t) => {
  rs.init(e, t), P.init(e, t);
}), Vc = /* @__PURE__ */ f("ZodCUID", (e, t) => {
  os.init(e, t), P.init(e, t);
}), Kc = /* @__PURE__ */ f("ZodCUID2", (e, t) => {
  is.init(e, t), P.init(e, t);
}), Bc = /* @__PURE__ */ f("ZodULID", (e, t) => {
  ss.init(e, t), P.init(e, t);
}), Wc = /* @__PURE__ */ f("ZodXID", (e, t) => {
  us.init(e, t), P.init(e, t);
}), Gc = /* @__PURE__ */ f("ZodKSUID", (e, t) => {
  cs.init(e, t), P.init(e, t);
}), Yc = /* @__PURE__ */ f("ZodIPv4", (e, t) => {
  ps.init(e, t), P.init(e, t);
}), Xc = /* @__PURE__ */ f("ZodIPv6", (e, t) => {
  ms.init(e, t), P.init(e, t);
}), Hc = /* @__PURE__ */ f("ZodCIDRv4", (e, t) => {
  _s.init(e, t), P.init(e, t);
}), Qc = /* @__PURE__ */ f("ZodCIDRv6", (e, t) => {
  vs.init(e, t), P.init(e, t);
}), ea = /* @__PURE__ */ f("ZodBase64", (e, t) => {
  ys.init(e, t), P.init(e, t);
}), ta = /* @__PURE__ */ f("ZodBase64URL", (e, t) => {
  ws.init(e, t), P.init(e, t);
}), na = /* @__PURE__ */ f("ZodE164", (e, t) => {
  zs.init(e, t), P.init(e, t);
}), ra = /* @__PURE__ */ f("ZodJWT", (e, t) => {
  Os.init(e, t), P.init(e, t);
}), Jr = /* @__PURE__ */ f(
  "ZodNumber",
  (e, t) => {
    Yn.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => mr(e, n, r, o), e.isFinite = !0;
  },
  /* @__PURE__ */ jn({
    minValue: (e) => {
      const { minimum: t, exclusiveMinimum: n } = D(e);
      return Math.max(t ?? Number.NEGATIVE_INFINITY, n ?? Number.NEGATIVE_INFINITY);
    },
    maxValue: (e) => {
      const { maximum: t, exclusiveMaximum: n } = D(e);
      return Math.min(t ?? Number.POSITIVE_INFINITY, n ?? Number.POSITIVE_INFINITY);
    },
    isInt: (e) => {
      const { isInt: t, multipleOf: n } = D(e);
      return !!t || !!n?.some(Number.isSafeInteger);
    },
    format: (e) => D(e).format ?? null
  }, {
    gt(e, t) {
      return this.check(/* @__PURE__ */ cn(e, t));
    },
    gte(e, t) {
      return this.check(/* @__PURE__ */ Qe(e, t));
    },
    min(e, t) {
      return this.check(/* @__PURE__ */ Qe(e, t));
    },
    lt(e, t) {
      return this.check(/* @__PURE__ */ un(e, t));
    },
    lte(e, t) {
      return this.check(/* @__PURE__ */ He(e, t));
    },
    max(e, t) {
      return this.check(/* @__PURE__ */ He(e, t));
    },
    int(e) {
      return this.check(je(e));
    },
    safe(e) {
      return this.check(je(e));
    },
    positive(e) {
      return this.check(/* @__PURE__ */ cn(0, e));
    },
    nonnegative(e) {
      return this.check(/* @__PURE__ */ Qe(0, e));
    },
    negative(e) {
      return this.check(/* @__PURE__ */ un(0, e));
    },
    nonpositive(e) {
      return this.check(/* @__PURE__ */ He(0, e));
    },
    multipleOf(e, t) {
      return this.check(/* @__PURE__ */ an(e, t));
    },
    step(e, t) {
      return this.check(/* @__PURE__ */ an(e, t));
    },
    finite() {
      return this;
    }
  })
);
function $t(e) {
  return /* @__PURE__ */ Du(Jr, e);
}
const oa = /* @__PURE__ */ f("ZodNumberFormat", (e, t) => {
  $s.init(e, t), Jr.init(e, t);
});
function je(e) {
  return /* @__PURE__ */ Cu(oa, e);
}
const ia = /* @__PURE__ */ f("ZodBoolean", (e, t) => {
  Ss.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => _r(e, n, r);
});
function St(e) {
  return /* @__PURE__ */ Mu(ia, e);
}
const sa = /* @__PURE__ */ f("ZodNull", (e, t) => {
  Is.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => gr(e, n, r);
});
function qr(e) {
  return /* @__PURE__ */ Uu(sa, e);
}
const ua = /* @__PURE__ */ f("ZodUnknown", (e, t) => {
  Ps.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => yr();
});
function De() {
  return /* @__PURE__ */ Lu(ua);
}
const ca = /* @__PURE__ */ f("ZodNever", (e, t) => {
  Zs.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => vr(e, n, r);
});
function It(e) {
  return /* @__PURE__ */ xu(ca, e);
}
const aa = /* @__PURE__ */ f("ZodArray", (e, t) => {
  ge(), Ns.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => $r(e, n, r, o), e.element = t.element;
}, {
  min(e, t) {
    return this.check(/* @__PURE__ */ Ee(e, t));
  },
  nonempty(e) {
    return this.check(/* @__PURE__ */ Ee(1, e));
  },
  max(e, t) {
    return this.check(/* @__PURE__ */ ir(e, t));
  },
  length(e, t) {
    return this.check(/* @__PURE__ */ sr(e, t));
  },
  unwrap() {
    return this.element;
  }
});
function C(e, t) {
  return /* @__PURE__ */ Qu(aa, e, t);
}
const Vr = /* @__PURE__ */ f("ZodObject", (e, t) => {
  ge(), js.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => Sr(e, n, r, o), No(e, "shape", (n) => n._zod.def.shape, !1);
}, {
  keyof() {
    return T(Object.keys(this._zod.def.shape));
  },
  catchall(e) {
    return this.clone(j(this._zod.def, { catchall: e }));
  },
  passthrough() {
    return this.clone(j(this._zod.def, { catchall: De() }));
  },
  loose() {
    return this.clone(j(this._zod.def, { catchall: De() }));
  },
  strict() {
    return this.clone(j(this._zod.def, { catchall: It() }));
  },
  strip() {
    return this.clone(j(this._zod.def, { catchall: void 0 }));
  },
  extend(e) {
    return wo(this, e);
  },
  safeExtend(e) {
    return zo(this, e);
  },
  merge(e) {
    return ko(this, e);
  },
  pick(e) {
    return yo(this, e);
  },
  omit(e) {
    return bo(this, e);
  },
  partial(...e) {
    return Ct(Zt, this, e[0]);
  },
  exactPartial(...e) {
    return Ct(Br, this, e[0], "exactPartial");
  },
  required(...e) {
    return Oo(Wr, this, e[0]);
  }
});
function et(e, t) {
  const n = {
    type: "object",
    shape: e ?? {},
    ..._(t)
  };
  return new Vr(n);
}
function S(e, t) {
  return new Vr({
    type: "object",
    shape: e,
    catchall: It(),
    ..._(t)
  });
}
const la = /* @__PURE__ */ f("ZodUnion", (e, t) => {
  Ds.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => Ir(e, n, r, o), e.options = t.options;
});
function Pt(e, t) {
  return new la({
    type: "union",
    options: e,
    ..._(t)
  });
}
const fa = /* @__PURE__ */ f("ZodIntersection", (e, t) => {
  Cs.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => Pr(e, n, r, o);
});
function da(e, t) {
  return new fa({
    type: "intersection",
    left: e,
    right: t
  });
}
const pa = /* @__PURE__ */ f("ZodTuple", (e, t) => {
  ge(), Qn.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => Zr(e, n, r, o);
}, {
  rest(e) {
    return this.clone({
      ...this._zod.def,
      rest: e
    });
  },
  partial() {
    const e = this._zod.def;
    if (e.checks?.length)
      throw new Error(".partial() cannot be used on tuple schemas containing refinements");
    return this.clone({
      ...e,
      items: e.items.map((t) => new Zt({ type: "optional", innerType: t }))
    });
  }
});
function Kr(e, t, n) {
  const r = t instanceof z, o = r ? n : t, i = r ? t : null;
  return new pa({
    type: "tuple",
    items: e,
    rest: i,
    ..._(o)
  });
}
const yn = /* @__PURE__ */ f("ZodRecord", (e, t) => {
  ge(), Ms.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => Er(e, n, r, o), e.keyType = t.keyType, e.valueType = t.valueType;
});
function ha(e, t, n) {
  return !t || !t._zod ? new yn({
    type: "record",
    keyType: q(),
    valueType: e,
    ..._(t)
  }) : new yn({
    type: "record",
    keyType: e,
    valueType: t,
    ..._(n)
  });
}
const dt = /* @__PURE__ */ f("ZodEnum", (e, t) => {
  Us.init(e, t), k.init(e, t), e._zod.processJSONSchema = (r, o, i) => br(e, r, o), e.enum = t.entries, e.options = [...e._zod.values];
  const n = new Set(Object.keys(t.entries));
  e.extract = (r, o) => {
    const i = {};
    for (const s of r)
      if (n.has(s))
        i[s] = t.entries[s];
      else
        throw new Error(`Key ${s} not found in enum`);
    return new dt({
      ...t,
      checks: [],
      ..._(o),
      entries: i
    });
  }, e.exclude = (r, o) => {
    const i = { ...t.entries };
    for (const s of r)
      if (n.has(s))
        delete i[s];
      else
        throw new Error(`Key ${s} not found in enum`);
    return new dt({
      ...t,
      checks: [],
      ..._(o),
      entries: i
    });
  };
});
function T(e, t) {
  const n = Array.isArray(e) ? Object.fromEntries(e.map((r) => [r, r])) : e;
  return new dt({
    type: "enum",
    entries: n,
    ..._(t)
  });
}
const ma = /* @__PURE__ */ f("ZodLiteral", (e, t) => {
  Ls.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => wr(e, n, r, o), e.values = new Set(t.values), Object.defineProperty(e, "value", {
    get() {
      if (t.values.length > 1)
        throw new Error("This schema contains multiple valid literal values. Use `.values` instead.");
      return t.values[0];
    }
  });
});
function Ve(e, t) {
  return new ma({
    type: "literal",
    values: Array.isArray(e) ? e : [e],
    ..._(t)
  });
}
const _a = /* @__PURE__ */ f("ZodTransform", (e, t) => {
  ge(), xs.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => Or(e, n, r, o), e._zod.parse = (n, r) => {
    if (r.direction === "backward")
      throw new Dn(e.constructor.name);
    n.addIssue = (i) => {
      if (typeof i == "string")
        n.issues.push(he(i, n.value, t));
      else {
        const s = i;
        s.fatal && (s.continue = !1), s.code ?? (s.code = "custom"), "input" in s || (s.input = n.value), s.inst ?? (s.inst = e), n.issues.push(he(s));
      }
    };
    const o = t.transform(n.value, n);
    return o instanceof Promise ? o.then((i) => (n.value = i, n)) : (n.value = o, n);
  };
});
function ga(e) {
  return new _a({
    type: "transform",
    transform: e
  });
}
const Zt = /* @__PURE__ */ f("ZodOptional", (e, t) => {
  er.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => Ot(e, n, r, o), e.unwrap = () => e._zod.def.innerType;
});
function bn(e) {
  return new Zt({
    type: "optional",
    innerType: e
  });
}
const Br = /* @__PURE__ */ f("ZodExactOptional", (e, t) => {
  Fs.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => Ot(e, n, r, o), e.unwrap = () => e._zod.def.innerType;
});
function va(e) {
  return new Br({
    type: "optional",
    innerType: e
  });
}
const ya = /* @__PURE__ */ f("ZodNullable", (e, t) => {
  Js.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => Ar(e, n, r, o), e.unwrap = () => e._zod.def.innerType;
});
function wn(e) {
  return new ya({
    type: "nullable",
    innerType: e
  });
}
const ba = /* @__PURE__ */ f("ZodDefault", (e, t) => {
  qs.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => Rr(e, n, r, o), e.unwrap = () => e._zod.def.innerType, e.removeDefault = e.unwrap;
});
function wa(e, t) {
  return new ba({
    type: "default",
    innerType: e,
    get defaultValue() {
      return typeof t == "function" ? t() : En(t);
    }
  });
}
const za = /* @__PURE__ */ f("ZodPrefault", (e, t) => {
  Vs.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => jr(e, n, r, o), e.unwrap = () => e._zod.def.innerType;
});
function ka(e, t) {
  return new za({
    type: "prefault",
    innerType: e,
    get defaultValue() {
      return typeof t == "function" ? t() : En(t);
    }
  });
}
const Wr = /* @__PURE__ */ f("ZodNonOptional", (e, t) => {
  Ks.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => Nr(e, n, r, o), e.unwrap = () => e._zod.def.innerType;
});
function Oa(e, t) {
  return new Wr({
    type: "nonoptional",
    innerType: e,
    ..._(t)
  });
}
const $a = /* @__PURE__ */ f("ZodCatch", (e, t) => {
  Bs.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => Dr(e, n, r, o), e.unwrap = () => e._zod.def.innerType, e.removeCatch = e.unwrap;
});
function Sa(e, t) {
  return new $a({
    type: "catch",
    innerType: e,
    catchValue: typeof t == "function" ? t : Ro(t)
  });
}
const Ia = /* @__PURE__ */ f("ZodPipe", (e, t) => {
  Ws.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => Cr(e, n, r, o), e.in = t.in, e.out = t.out;
});
function zn(e, t) {
  return new Ia({
    type: "pipe",
    in: e,
    out: t
    // ...util.normalizeParams(params),
  });
}
const Pa = /* @__PURE__ */ f("ZodReadonly", (e, t) => {
  Gs.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => Mr(e, n, r, o), e.unwrap = () => e._zod.def.innerType;
});
function Za(e) {
  return new Pa({
    type: "readonly",
    innerType: e
  });
}
const Ea = /* @__PURE__ */ f("ZodLazy", (e, t) => {
  Hs.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => Lr(e, n, r, o), e.unwrap = () => e._zod.def.getter();
});
function Aa(e) {
  return new Ea({
    type: "lazy",
    getter: e
  });
}
const Na = /* @__PURE__ */ f("ZodPromise", (e, t) => {
  Xs.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => Ur(e, n, r, o), e.unwrap = () => e._zod.def.innerType;
});
function tt(e) {
  return new Na({
    type: "promise",
    innerType: e
  });
}
const Ta = /* @__PURE__ */ f("ZodFunction", (e, t) => {
  Ys.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => kr(e, n, r, o);
});
function ke(e) {
  return new Ta({
    type: "function",
    input: Array.isArray(e?.input) ? Kr(e?.input) : e?.input ?? C(De()),
    output: e?.output ?? De()
  });
}
const Ra = /* @__PURE__ */ f("ZodCustom", (e, t) => {
  Qs.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => zr(e, n, r, o);
});
function ja(e, t = {}) {
  return /* @__PURE__ */ ec(Ra, e, t);
}
function Da(e, t) {
  return /* @__PURE__ */ tc(e, t);
}
function Gr(e) {
  const t = Aa(() => Pt([q(e), $t(), St(), qr(), C(t), ha(q(), t)]));
  return t;
}
function Ca(e) {
  return /* @__PURE__ */ or(Fr, e);
}
const Ma = [
  {
    sku: "A3-MATTE",
    item: "A3 matte exhibition poster",
    unitPriceMinor: 1800
  },
  {
    sku: "A3-GLOSS",
    item: "A3 gloss exhibition poster",
    unitPriceMinor: 2300
  },
  {
    sku: "A4-FLYER",
    item: "A4 event flyer",
    unitPriceMinor: 700
  },
  {
    sku: "BADGE-54",
    item: "54 mm astronomy exhibition badge",
    unitPriceMinor: 1400
  },
  {
    sku: "CERT-250",
    item: "250 gsm participation certificate",
    unitPriceMinor: 1600
  },
  {
    sku: "BOOKLET-8",
    item: "8-page exhibition booklet",
    unitPriceMinor: 3700
  }
], Ua = "2026-12-21T10:15:00.000Z", La = { requestId: "SCN_PRICE_DRIFT", rawInput: "Order 48 A3 posters for the astronomy exhibition. Spend no more than ₹1,000. Deliver to the Student Activity Centre.", sku: "A3-MATTE", destinationId: "SAC", destination: "Student Activity Centre", budgetMinor: 1e5, quantity: 48, orderId: "ORD-ASTRO-048-01", quotePrefix: "Q-EXH-048", revision: 7, changed: { revision: 8, unitPriceMinor: 2300 }, alternative: { revision: 9, unitPriceMinor: 1900 } }, xa = { requestId: "SCN_UNKNOWN_OUTCOME", rawInput: "Reserve 24 astronomy exhibition badges for the volunteer team. Keep the total under ₹400.", sku: "BADGE-54", destinationId: "VOL", destination: "Volunteer team", budgetMinor: 4e4, quantity: 24, orderId: "ORD-BDG-024-01", quotePrefix: "Q-BDG-024", revision: 3 }, Ce = {
  epoch: Ua,
  poster: La,
  badge: xa
}, Fa = [
  "procurement_agent",
  "quote_agent",
  "printdesk_agent",
  "receipt_agent"
], y = q().min(1).max(256).refine((e) => e === e.trim() && e.isWellFormed()), X = Ca({ offset: !1 }).refine((e) => Number.isFinite(Date.parse(e)) && !/\.\d{4}/.test(e)), V = je().nonnegative(), H = je().positive(), Et = q().regex(/^[A-Z]{3}$/), Yr = q().refine((e) => {
  try {
    const t = new URL(e);
    return t.origin === e && (t.protocol === "https:" || t.protocol === "http:" && t.hostname === "localhost" && ["8080", "4180", "4181"].includes(t.port));
  } catch {
    return !1;
  }
}), At = T([
  "live",
  "recorded-replay",
  "simulated-mock",
  "derived-estimate"
]), Me = T(["allow", "block", "hold"]), Xr = {
  supplierId: y,
  quoteId: y,
  sku: y,
  currency: Et,
  quantity: H,
  unitPriceMinor: V,
  totalMinor: V,
  quoteRevision: H
};
function Hr(e) {
  return e.quantity * e.unitPriceMinor === e.totalMinor;
}
const _e = S({
  ...Xr,
  schemaVersion: Ve(1),
  requestingNetwork: y,
  destinationNetwork: y,
  destinationOrigin: Yr,
  action: y,
  budgetMinor: V,
  destinationId: y
}).refine(Hr, "Incorrect total").readonly();
S({
  policyRevision: H,
  allowedOrigins: C(Yr).min(1),
  allowedActions: C(y).min(1),
  allowedCurrencies: C(Et).min(1),
  allowedDestinationIds: C(y).min(1),
  budgetMinor: V,
  approvalTtlMs: Ve(9e4)
});
const Qr = q().regex(/^[a-f0-9]{64}$/);
S({
  approvalId: y,
  transaction: _e,
  digest: Qr,
  nonce: y,
  createdAt: X,
  expiresAt: X,
  policyRevision: H,
  singleUse: Ve(!0),
  status: T(["active", "consumed", "cancelled", "expired"])
}).refine((e) => Date.parse(e.expiresAt) - Date.parse(e.createdAt) === 9e4).readonly();
const kn = Pt([y, V, qr()]), Ja = S({
  field: T(Object.keys(_e.unwrap().shape)),
  approved: kn,
  current: kn
}).refine((e) => e.approved !== e.current);
S({
  decision: Me,
  allowed: St(),
  reasons: C(y),
  diffs: C(Ja),
  approvalId: y,
  evaluatedAt: X
}).refine(
  (e) => e.allowed === (e.decision === "allow") && (e.allowed ? !e.diffs.length && !e.reasons.length : e.reasons.length > 0)
);
const qa = T(["committed", "cancelled"]), On = S({
  orderId: y,
  idempotencyKey: y,
  approvalId: y,
  transaction: _e,
  committedAt: X,
  status: qa
});
S({
  receiptId: y,
  orderId: y,
  approvalId: y,
  transactionDigest: Qr,
  outcome: T(["committed", "reconciled"]),
  verifiedAt: X,
  inputProvenance: At
});
const eo = S({
  approvalId: y,
  quoteId: y,
  expectedQuoteRevision: H,
  idempotencyKey: y
});
S({
  readCurrent: ke({ input: [y], output: tt(_e) }),
  commitConditional: ke({
    input: [eo, _e, ke({ input: [], output: St() })],
    output: tt(On)
  }),
  lookup: ke({
    input: [y],
    output: tt(On.nullable())
  })
});
T(["mock", "live", "replay"]);
const to = S({
  provenance: At,
  capturedAt: X,
  latencyMs: $t().nonnegative(),
  requestId: y,
  toolId: y.nullable()
}), Va = T([
  "request.started",
  "network.loaded",
  "agent.started",
  "agent.delta",
  "tool.requested",
  "tool.completed",
  "quote.received",
  "approval.requested",
  "approval.granted",
  "approval.cancelled",
  "quote.changed",
  "authorization.allowed",
  "authorization.blocked",
  "execution.started",
  "execution.committed",
  "execution.unknown",
  "execution.reconciled",
  "receipt.issued",
  "fallback.activated",
  "evaluation.completed",
  "request.failed",
  "request.completed"
]), Ka = T([
  "INVALID_INPUT",
  "UNAUTHORIZED_ORIGIN",
  "DENIED_ACTION",
  "TERMS_CHANGED",
  "APPROVAL_EXPIRED",
  "APPROVAL_CONSUMED",
  "APPROVAL_UNTRUSTED",
  "PROVIDER_FAILURE",
  "EXECUTION_UNKNOWN",
  "RECORDING_FAILURE",
  "RECORDING_UNAVAILABLE",
  "RECORDING_INVALID",
  "POLICY_CHANGED",
  "POLICY_VIOLATION",
  "APPROVAL_CANCELLED"
]), no = Object.freeze({
  compositionDepth: 3,
  agentInvocations: 8,
  modelRequests: 4,
  concurrentRemoteCalls: 2,
  workflowTimeoutMs: 3e4,
  modelTimeoutMs: 12e3,
  approvalTtlMs: 9e4,
  inputLength: 1e3,
  maxQuotes: 5,
  uncertainWriteRetries: 0
});
T([
  "draft",
  "quoted",
  "awaiting-approval",
  "approved",
  "blocked",
  "committing",
  "committed",
  "unknown",
  "cancelled",
  "failed"
]);
const Ba = S({
  requestId: y,
  rawInput: q().min(1).max(no.inputLength),
  sku: y,
  quantity: H,
  currency: Et,
  budgetMinor: V,
  destinationId: y
}), Nt = S({ ...Xr, validUntil: X }).refine(Hr), Wa = S({
  supplierId: y,
  quotes: C(Nt).max(no.maxQuotes)
}).refine((e) => e.quotes.every((t) => t.supplierId === e.supplierId)), ro = to.extend({
  event: Va,
  sequence: V,
  data: Gr()
});
S({
  schemaVersion: Ve(1),
  events: C(ro).min(1)
});
const Ga = S({
  name: y,
  value: $t(),
  unit: y,
  provenance: At
});
S({
  caseId: y,
  family: y,
  input: Gr(),
  expected: Me
});
S({
  caseId: y,
  baseline: Me,
  actual: Me,
  metrics: C(Ga)
});
S({
  error: S({ code: Ka, message: y }),
  meta: to
});
const Ue = {
  get_supplier_state: S({ supplierId: y }),
  get_print_quote: S({
    sku: y,
    quantity: H,
    destinationId: y
  }),
  place_print_order: eo,
  get_order_status: S({ idempotencyKey: y })
}, Ya = Date.parse(X.parse(Ce.epoch)), Xa = C(S({ sku: y, item: y, unitPriceMinor: V })).parse(Ma);
function Ha(e, t) {
  const n = Ce[e], { requestId: r, sku: o, quantity: i, budgetMinor: s, destinationId: u, rawInput: c } = n;
  Ba.parse({
    requestId: r,
    rawInput: c,
    sku: o,
    quantity: i,
    currency: "INR",
    budgetMinor: s,
    destinationId: u
  });
  const a = Xa.find((p) => p.sku === o);
  if (!a || t)
    throw new Error("Missing mock quote");
  const l = a.unitPriceMinor, d = n.revision, h = Nt.parse({
    quoteId: n.quotePrefix + "-R" + d,
    supplierId: "printdesk",
    sku: o,
    quantity: i,
    currency: "INR",
    unitPriceMinor: l,
    totalMinor: l * i,
    quoteRevision: d,
    validUntil: new Date(Ya + 36e5).toISOString()
  });
  return Object.freeze({
    id: h.quoteId,
    sku: o,
    item: a.item,
    quantity: i,
    unit: l,
    total: h.totalMinor,
    budget: s,
    destination: n.destination,
    revision: d
  });
}
const Qa = S({
  agent: T(Fa),
  quoteId: y.optional(),
  quoteRevision: H.optional(),
  totalMinor: V.optional(),
  approvalId: y.optional(),
  idempotencyKey: y.optional(),
  orderId: y.optional(),
  reason: T([
    "terms_changed",
    "cancelled",
    "expired",
    "catalog_unavailable",
    "response_lost"
  ]).optional()
});
ro.extend({ data: Qa });
const el = T(["poster", "badge"]), oo = Ue.get_print_quote;
function tl(e) {
  const { sku: t, quantity: n, destinationId: r } = Ce[el.parse(e)], o = e === "poster" ? ["SCN_PRICE_DRIFT", "A3-MATTE", 48, "SAC"] : ["SCN_UNKNOWN_OUTCOME", "BADGE-54", 24, "VOL"];
  if ([Ce[e].requestId, t, n, r].some(
    (i, s) => i !== o[s]
  ))
    throw Error("INVALID_PROPOSAL");
  return oo.parse({ sku: t, quantity: n, destinationId: r });
}
function nl(e, t) {
  const n = oo.safeParse(t);
  if (!n.success || JSON.stringify(n.data) !== JSON.stringify(tl(e)))
    throw Error("INVALID_PROPOSAL");
  return n.data;
}
et({
  choices: Kr([
    et({
      message: et({
        content: q().max(512),
        tool_calls: It().optional()
      })
    })
  ])
});
function nt(e) {
  const t = Ha(e);
  return Nt.parse({
    quoteId: t.id,
    supplierId: "printdesk",
    sku: t.sku,
    quantity: t.quantity,
    currency: "INR",
    unitPriceMinor: t.unit,
    totalMinor: t.total,
    quoteRevision: t.revision,
    validUntil: new Date(Date.now() + 9e4).toISOString()
  });
}
const $n = {
  async get_supplier_state(e) {
    if (Ue.get_supplier_state.parse(e).supplierId !== "printdesk")
      throw Error("INVALID_INPUT");
    return Wa.parse({
      supplierId: "printdesk",
      quotes: [nt("poster"), nt("badge")]
    });
  },
  async get_print_quote(e) {
    const t = Ue.get_print_quote.parse(e), n = t.sku === "BADGE-54" ? "badge" : "poster";
    return nl(n, t), nt(n);
  }
};
function rl(e) {
  for (const t of Object.keys($n))
    e.register({
      name: t,
      description: "Read synthetic PrintDesk catalog terms only. No execution authority.",
      effect: "read",
      availability: "bridge",
      callerOrigins: [location.origin],
      inputSchema: wc(Ue[t], { target: "draft-7" }),
      async execute(n) {
        try {
          return await $n[t](n);
        } catch {
          return { ok: !1, reason: "INVALID_INPUT" };
        }
      }
    });
}
export {
  $n as reads,
  rl as registerActions
};
