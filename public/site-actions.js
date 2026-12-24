function ot(e) {
  const t = Object.values(e).filter((r) => typeof r == "number");
  return Object.entries(e).filter(([r, o]) => t.indexOf(+r) === -1).map(([r, o]) => o);
}
function Ct(e, t = "|") {
  return e.map((n) => Tn(n)).join(t);
}
function it(e, t) {
  return typeof t == "bigint" ? t.toString() : t;
}
class ao {
  constructor(t) {
    this._getter = t, this._value = void 0;
  }
  get value() {
    const t = this._getter;
    return t !== void 0 && (this._value = t(), this._getter = void 0), this._value;
  }
}
function mt(e) {
  return new ao(e);
}
function fo(e) {
  return e == null;
}
function _t(e) {
  const t = e.startsWith("^") ? 1 : 0, n = e.endsWith("$") ? e.length - 1 : e.length;
  return e.slice(t, n);
}
function lo(e, t) {
  const n = e / t, r = Math.round(n), o = 4 * Number.EPSILON * Math.max(Math.abs(n), 1);
  return Math.abs(n - r) < o ? 0 : n - r;
}
const Mt = /* @__PURE__ */ Symbol("evaluating");
function po(e, t, n) {
  let r;
  Object.defineProperty(e, t, {
    get() {
      if (r !== Mt)
        return r === void 0 && (r = Mt, r = n()), r;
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
function Pn(e) {
  const t = Object.getOwnPropertyDescriptor(e, "shape");
  return t?.get ? t.get.raw : t?.value;
}
function J(e) {
  return Pn(e._zod.def) ?? e._zod.def.shape;
}
function Zn(e, t, n) {
  Object.defineProperty(e, t, {
    get() {
      const r = n();
      return K(this, t, r), r;
    },
    enumerable: !0,
    configurable: !0
  });
}
function En(e, t, n) {
  t in e ? K(e, t, n) : e[t] = n;
}
function te(e, t, n, r) {
  const o = J(t);
  for (const i of n) {
    const s = Object.getOwnPropertyDescriptor(o, i);
    s.enumerable && (s.get ? Zn(e, i, () => {
      const u = t._zod.def.shape[i];
      return r ? r(u, i) : u;
    }) : En(e, i, r ? r(s.value, i) : s.value));
  }
}
function ho(e, t) {
  for (const n of Reflect.ownKeys(t)) {
    const r = Object.getOwnPropertyDescriptor(t, n);
    r.enumerable && (r.get ? Zn(e, n, () => t[n]) : En(e, n, r.value));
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
function mo(e) {
  return JSON.stringify(e);
}
function _o(e) {
  return e.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}
const An = "captureStackTrace" in Error ? Error.captureStackTrace : (...e) => {
};
function Pe(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
const go = /* @__PURE__ */ mt(() => {
  if (M.jitless || typeof navigator < "u" && navigator?.userAgent?.includes("Cloudflare"))
    return !1;
  try {
    const e = Function;
    return new e(""), !0;
  } catch {
    return !1;
  }
});
function re(e) {
  if (Pe(e) === !1)
    return !1;
  const t = e.constructor;
  if (t === void 0 || typeof t != "function")
    return !0;
  const n = t.prototype;
  return !(Pe(n) === !1 || Object.prototype.hasOwnProperty.call(n, "isPrototypeOf") === !1);
}
function Nn(e) {
  return re(e) ? { ...e } : Array.isArray(e) ? [...e] : e instanceof Map ? new Map(e) : e instanceof Set ? new Set(e) : e;
}
const vo = /* @__PURE__ */ new Set(["string", "number", "symbol"]);
function oe(e) {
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
function Tn(e) {
  return typeof e == "bigint" ? e.toString() + "n" : typeof e == "string" ? `"${e}"` : `${e}`;
}
function yo(e) {
  return Object.keys(e).filter((t) => e[t]._zod.optin !== void 0 && e[t]._zod.optout === "optional");
}
const Rn = {
  safeint: [Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER],
  int32: [-2147483648, 2147483647],
  uint32: [0, 4294967295],
  float32: [-34028234663852886e22, 34028234663852886e22],
  float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
}, bo = {
  int64: [/* @__PURE__ */ BigInt("-9223372036854775808"), /* @__PURE__ */ BigInt("9223372036854775807")],
  uint64: [/* @__PURE__ */ BigInt(0), /* @__PURE__ */ BigInt("18446744073709551615")]
};
function wo(e, t) {
  const n = e._zod.def, r = n.checks;
  if (r && r.length > 0)
    throw new Error(".pick() cannot be used on object schemas containing refinements");
  const i = {};
  return te(i, e, xe(e, t)), Q(e, j(n, { shape: i, checks: [] }));
}
function xe(e, t) {
  const n = J(e), r = [];
  for (const o of Reflect.ownKeys(t)) {
    if (!Object.getOwnPropertyDescriptor(n, o)?.enumerable)
      throw new Error(`Unrecognized key: "${String(o)}"`);
    t[o] && r.push(o);
  }
  return r;
}
function zo(e, t) {
  const n = e._zod.def, r = n.checks;
  if (r && r.length > 0)
    throw new Error(".omit() cannot be used on object schemas containing refinements");
  const i = new Set(xe(e, t)), s = {};
  return te(s, e, Reflect.ownKeys(J(e)).filter((u) => !i.has(u))), Q(e, j(n, { shape: s, checks: [] }));
}
function ko(e, t) {
  if (!re(t))
    throw new Error("Invalid input to extend: expected a plain object");
  const n = e._zod.def.checks;
  if (n && n.length > 0) {
    const o = J(e);
    for (const i of Reflect.ownKeys(t))
      if (Object.getOwnPropertyDescriptor(o, i) !== void 0)
        throw new Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
  }
  return Q(e, j(e._zod.def, { shape: jn(e, t) }));
}
function jn(e, t) {
  const n = {};
  return te(n, e, Reflect.ownKeys(J(e))), ho(n, t), n;
}
function Oo(e, t) {
  if (!re(t))
    throw new Error("Invalid input to safeExtend: expected a plain object");
  return Q(e, j(e._zod.def, { shape: jn(e, t) }));
}
function $o(e, t) {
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
function Lt(e, t, n, r = "partial") {
  const i = t._zod.def.checks;
  if (i && i.length > 0)
    throw new Error(`.${r}() cannot be used on object schemas containing refinements`);
  const u = n ? new Set(xe(t, n)) : void 0, c = {};
  return te(c, t, Reflect.ownKeys(J(t)), e && ((a, f) => u && !u.has(f) ? a : new e({ type: "optional", innerType: a }))), Q(t, j(t._zod.def, { shape: c, checks: [] }));
}
function So(e, t, n) {
  const r = n ? new Set(xe(t, n)) : void 0, o = {};
  return te(o, t, Reflect.ownKeys(J(t)), (i, s) => (
    // overwrite with non-optional
    r && !r.has(s) ? i : new e({ type: "nonoptional", innerType: i })
  )), Q(t, j(t._zod.def, { shape: o }));
}
function U(e, t = 0) {
  if (e.aborted === !0)
    return !0;
  for (let n = t; n < e.issues.length; n++)
    if (e.issues[n]?.continue !== !0)
      return !0;
  return !1;
}
function Io(e, t = 0) {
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
function fe(e) {
  return typeof e == "string" ? e : e?.message;
}
function Ut(e) {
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
function st(e, t, n) {
  var r;
  for (let o = t; o < e.length; o++)
    (r = e[o]).schema ?? (r.schema = n);
}
function G(e, t, n) {
  var r;
  const o = e.inst?._zod?.traits;
  o?.has("$ZodType") && (o.has("$ZodCheck") ? (r = e).schema ?? (r.schema = e.inst) : e.schema = e.inst);
  const i = e.schema !== e.inst ? e.schema?._zod.def?.error : void 0, s = e.message ? e.message : fe(e.inst?._zod.def?.error?.(e)) ?? fe(i?.(e)) ?? fe(t?.error?.(e)) ?? fe(n.customError?.(e)) ?? fe(n.localeError?.(e)) ?? "Invalid input", u = {};
  for (const c of Object.keys(e))
    c === "inst" || c === "schema" || c === "continue" || c === "input" || c === "__proto__" || (u[c] = e[c]);
  return u.path ?? (u.path = []), u.message = s, t?.reportInput && (u.input = e.input), u;
}
const Po = /[\uD800-\uDBFF]/;
function gt(e) {
  const t = e.length;
  if (!Po.test(e))
    return t;
  let n = t;
  for (let r = 0; r < t - 1; r++)
    (e.charCodeAt(r) & 64512) === 55296 && (e.charCodeAt(r + 1) & 64512) === 56320 && (n--, r++);
  return n;
}
function vt(e) {
  return Array.isArray(e) ? "array" : typeof e == "string" ? "string" : "unknown";
}
function Zo(e) {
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
function me(...e) {
  const [t, n, r] = e;
  return typeof t == "string" ? {
    message: t,
    code: "custom",
    input: n,
    inst: r
  } : { ...t };
}
function Eo(e, t) {
  for (const n in t) {
    const r = Object.getOwnPropertyDescriptor(t, n);
    r.get ? Object.defineProperty(e, n, { ...r, enumerable: !1 }) : Ao(e, n, r.value);
  }
}
function Y(e, t, n, r = !0) {
  return Object.defineProperty(e, t, { configurable: !0, writable: !0, enumerable: r, value: n }), n;
}
function Dn(e, t, n) {
  return Y(e, t, n, !1);
}
function Cn(e, t) {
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
function Ao(e, t, n) {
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
function No(e, t) {
  const n = Object.getPrototypeOf(e);
  return t in n ? void 0 : n;
}
let Ge, B = !1;
const To = {
  configurable: !0,
  get() {
    B = !0;
  }
};
function b(e, t, n) {
  const r = Object.getPrototypeOf(e._zod);
  if (t in r && Ge !== e._zod) {
    Ge = void 0;
    return;
  }
  Ge = e._zod, Object.defineProperty(r, t, {
    configurable: !0,
    get() {
      Object.defineProperty(this, t, To);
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
function Ro(e, t, n, r) {
  const o = No(e, t);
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
const jo = "~constantCatch";
function Do(e) {
  const t = () => e;
  return t[jo] = !0, t;
}
var xt;
const Ye = { value: void 0, enumerable: !1 };
let Ft = "captureStackTrace" in Error ? Error : null;
function Co(e) {
  const t = Ft;
  if (t) {
    const n = t.stackTraceLimit;
    if (typeof n == "number") {
      try {
        t.stackTraceLimit = 0;
      } catch {
        return Ft = null, new e();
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
function l(e, t, n, r) {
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
      Ye.value = new i(p);
      try {
        Object.defineProperty(h, "_zod", Ye);
      } finally {
        Ye.value = void 0;
      }
    }
    if (h._zod.traits.add(e), t(h, p), u) {
      const g = Object.getPrototypeOf(h), v = h._zod.constr.prototype;
      let w = g;
      for (; w && w !== v; )
        w = Object.getPrototypeOf(w);
      const N = w ?? g;
      u.has(N) || (u.add(N), Eo(N, s));
    }
    const m = d.prototype;
    for (const g in m)
      Object.prototype.hasOwnProperty.call(m, g) && (g in h || (h[g] = m[g].bind(h)));
  }
  const a = r?.Parent ?? Object;
  class f extends a {
  }
  Object.defineProperty(f, "name", { value: e });
  function d(h) {
    const p = r?.Parent ? Co(f) : this;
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
class Mn extends Error {
  constructor(t) {
    super(`Encountered unidirectional transform during encode: ${t}`), this.name = "ZodEncodeError";
  }
}
(xt = globalThis).__zod_globalConfig ?? (xt.__zod_globalConfig = {});
const M = globalThis.__zod_globalConfig;
function F(e) {
  return e && Object.assign(M, e), M;
}
function Mo() {
  const e = this._zod;
  return e.message ?? (e.message = JSON.stringify(e.def, it, 2)), e.message;
}
function Lo(e) {
  this._zod.message = e;
}
const Uo = {
  get: Mo,
  set: Lo,
  enumerable: !0,
  configurable: !0
}, Xe = { value: void 0, enumerable: !1 }, Jt = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]), Ln = (e, t) => {
  e.name = "$ZodError", Xe.value = t, Object.defineProperty(e, "issues", Xe), Xe.value = void 0, Object.defineProperty(e, "message", Uo);
  const n = Object.getPrototypeOf(e);
  Jt.has(n) || (Jt.add(n), Object.defineProperty(n, "toString", {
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
}, xo = l("$ZodError", Ln), Un = l("$ZodError", Ln, void 0, {
  Parent: Error
});
function Fo(e, t, n) {
  return Object.prototype.hasOwnProperty.call(e, t) || (t === "__proto__" ? Object.defineProperty(e, t, { value: n(), writable: !0, enumerable: !0, configurable: !0 }) : e[t] = n()), e[t];
}
function Jo(e, t = (n) => n.message) {
  const n = {}, r = [];
  for (const o of e.issues)
    o.path.length > 0 ? Fo(n, o.path[0], () => []).push(t(o)) : r.push(t(o));
  return { formErrors: r, fieldErrors: n };
}
function qo(e, t = (n) => n.message) {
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
            const f = u[a], d = a === u.length - 1;
            if (f === "_errors") {
              d && c._errors.push(t(s)), a++;
              continue;
            }
            Object.prototype.hasOwnProperty.call(c, f) || Object.defineProperty(c, f, {
              value: { _errors: [] },
              enumerable: !0,
              writable: !0,
              configurable: !0
            });
            const h = c[f];
            d && h._errors.push(t(s)), c = h, a++;
          }
        }
      }
  };
  return r(e), n;
}
function Fe(e, t) {
  return { callee: t?.callee ?? e, Err: t?.Err };
}
const Je = (e) => {
  const t = (n, r, o, i) => {
    const s = o ? { ...o, async: !1 } : { async: !1 }, u = n._zod.run({ value: r, issues: [] }, s);
    if (u instanceof Promise)
      throw new ee();
    if (u.issues.length) {
      const c = new (i?.Err ?? e)(u.issues.map((a) => G(a, s, F())));
      throw An(c, i?.callee ?? t), c;
    }
    return u.value;
  };
  return t;
}, qt = /* @__PURE__ */ Je(Un), qe = (e) => {
  const t = async (n, r, o, i) => {
    const s = o ? { ...o, async: !0 } : { async: !0 };
    let u = n._zod.run({ value: r, issues: [] }, s);
    if (u instanceof Promise && (u = await u), u.issues.length) {
      const c = new (i?.Err ?? e)(u.issues.map((a) => G(a, s, F())));
      throw An(c, i?.callee ?? t), c;
    }
    return u.value;
  };
  return t;
}, Vt = /* @__PURE__ */ qe(Un), yt = (e) => (t, n, r) => {
  const o = r ? { ...r, async: !1 } : { async: !1 }, i = t._zod.run({ value: n, issues: [] }, o);
  if (i instanceof Promise)
    throw new ee();
  return i.issues.length ? xn(e, i.issues, o) : { success: !0, data: i.value };
};
function xn(e, t, n) {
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
const bt = (e) => async (t, n, r) => {
  const o = r ? { ...r, async: !0 } : { async: !0 };
  let i = t._zod.run({ value: n, issues: [] }, o);
  return i instanceof Promise && (i = await i), i.issues.length ? xn(e, i.issues, o) : { success: !0, data: i.value };
}, Vo = /* @__PURE__ */ Symbol.for("zod.compile.invalid"), Ko = /* @__PURE__ */ Symbol.for("zod.compile.fallback"), Bo = ((e, t, n) => {
  const r = e._zod.bag.validator;
  if (r !== void 0) {
    if (r(t) !== Vo)
      return !0;
    if (r.definite === !0 && n === void 0)
      return !1;
  }
  return Wo(e, t, n);
});
function Wo(e, t, n) {
  const r = n ? { ...n, async: !1, abortEarly: !0 } : { async: !1, abortEarly: !0 }, o = e._zod.bag.fallbackRun;
  let i;
  if (o ? (r[Ko] = !0, i = o({ value: t, issues: [] }, r)) : i = e._zod.run({ value: t, issues: [] }, r), i instanceof Promise)
    throw new ee();
  return i.issues.length === 0;
}
const Go = async (e, t, n) => {
  const r = n ? { ...n, async: !0, abortEarly: !0 } : { async: !0, abortEarly: !0 };
  let o = e._zod.run({ value: t, issues: [] }, r);
  return o instanceof Promise && (o = await o), o.issues.length === 0;
}, Yo = (e) => {
  const t = Je(e), n = (r, o, i, s) => {
    const u = i ? { ...i, direction: "backward" } : { direction: "backward" };
    return t(r, o, u, Fe(n, s));
  };
  return n;
}, Xo = (e) => {
  const t = Je(e), n = (r, o, i, s) => t(r, o, i, Fe(n, s));
  return n;
}, Ho = (e) => {
  const t = qe(e), n = async (r, o, i, s) => {
    const u = i ? { ...i, direction: "backward" } : { direction: "backward" };
    return await t(r, o, u, Fe(n, s));
  };
  return n;
}, Qo = (e) => {
  const t = qe(e), n = async (r, o, i, s) => await t(r, o, i, Fe(n, s));
  return n;
}, ei = (e) => (t, n, r) => {
  const o = r ? { ...r, direction: "backward" } : { direction: "backward" };
  return yt(e)(t, n, o);
}, ti = (e) => (t, n, r) => yt(e)(t, n, r), ni = (e) => async (t, n, r) => {
  const o = r ? { ...r, direction: "backward" } : { direction: "backward" };
  return bt(e)(t, n, o);
}, ri = (e) => async (t, n, r) => bt(e)(t, n, r), oi = /^[cC][0-9a-z]{6,}$/, ii = /^[0-9a-z]+$/, si = /^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/, ui = /^[0-9a-vA-V]{20}$/, ci = /^[A-Za-z0-9]{27}$/, ai = /^[a-zA-Z0-9_-]{21}$/;
function fi(e) {
  return new RegExp(`^[a-zA-Z0-9_-]{${e}}$`);
}
const li = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/, di = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/, Kt = (e) => e ? new RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${e}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`) : /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/, pi = /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/, hi = "^(?=[\\s\\S]*[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\u20E3])[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$";
function mi() {
  return new RegExp(hi, "u");
}
const _i = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/, gi = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/, vi = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/, yi = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/, bi = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/, wi = /^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/, zi = /^https?$/, ki = /^\+[1-9]\d{6,14}$/, Fn = "(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))";
function Oi(e) {
  return new RegExp(`^${e}$`);
}
const $i = /* @__PURE__ */ Oi(Fn);
function ut(e) {
  const t = "(?:[01]\\d|2[0-3]):[0-5]\\d";
  return typeof e.precision == "number" ? e.precision === -1 ? `${t}` : e.precision === 0 ? `${t}:[0-5]\\d` : `${t}:[0-5]\\d\\.\\d{${e.precision}}` : e.seconds ? `${t}:[0-5]\\d(?:\\.\\d+)?` : `${t}(?::[0-5]\\d(?:\\.\\d+)?)?`;
}
function Si(e) {
  return new RegExp(`^${ut(e)}$`);
}
function Ii(e) {
  const t = ["Z"];
  e.offset && t.push("([+-](?:[01]\\d|2[0-3]):[0-5]\\d)");
  const n = `${ut({ precision: e.precision, seconds: !0 })}(?:${t.join("|")})`, r = e.local ? `${n}|${ut({ precision: e.precision })}` : n;
  return new RegExp(`^${Fn}T(?:${r})$`);
}
const Pi = /^[\s\S]{0,}$/, Zi = /^-?\d+$/, wt = /^-?\d+(?:\.\d+)?$/, Ei = /^(?:true|false)$/i, Ai = /^null$/i, Ni = /^[^A-Z]*$/, Ti = /^[^a-z]*$/, R = /* @__PURE__ */ l("$ZodCheck", (e, t) => {
  var n;
  e._zod ?? (e._zod = {}), e._zod.def = t, (n = e._zod).onattach ?? (n.onattach = []);
}), zt = (e) => {
  const t = e.value;
  return !fo(t) && t.length !== void 0;
}, Ze = {
  number: "number",
  bigint: "bigint",
  object: "date"
}, Jn = /* @__PURE__ */ l("$ZodCheckLessThan", (e, t) => {
  R.init(e, t);
  const n = Ze[typeof t.value];
  e._zod.check = (r) => {
    (t.inclusive ? r.value <= t.value : r.value < t.value) || r.issues.push({
      origin: Ze[typeof r.value] ?? n,
      code: "too_big",
      maximum: typeof t.value == "object" ? t.value.getTime() : t.value,
      input: r.value,
      inclusive: t.inclusive,
      inst: e,
      continue: !t.abort
    });
  };
}), qn = /* @__PURE__ */ l("$ZodCheckGreaterThan", (e, t) => {
  R.init(e, t);
  const n = Ze[typeof t.value];
  e._zod.check = (r) => {
    (t.inclusive ? r.value >= t.value : r.value > t.value) || r.issues.push({
      origin: Ze[typeof r.value] ?? n,
      code: "too_small",
      minimum: typeof t.value == "object" ? t.value.getTime() : t.value,
      input: r.value,
      inclusive: t.inclusive,
      inst: e,
      continue: !t.abort
    });
  };
}), Ri = /* @__PURE__ */ l("$ZodCheckMultipleOf", (e, t) => {
  R.init(e, t), e._zod.check = (n) => {
    if (typeof n.value != typeof t.value)
      throw new Error("Cannot mix number and bigint in multiple_of check.");
    (typeof n.value == "bigint" ? (
      // `value % 0n` throws, and nothing is a multiple of zero — the number branch already fails this way via NaN
      t.value !== BigInt(0) && n.value % t.value === BigInt(0)
    ) : lo(n.value, t.value) === 0) || n.issues.push({
      origin: typeof n.value,
      code: "not_multiple_of",
      divisor: t.value,
      input: n.value,
      inst: e,
      continue: !t.abort
    });
  };
}), ji = /* @__PURE__ */ l("$ZodCheckNumberFormat", (e, t) => {
  R.init(e, t), t.format = t.format || "float64";
  const n = t.format?.includes("int"), r = n ? "int" : "number", [o, i] = Rn[t.format];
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
}), Di = /* @__PURE__ */ l("$ZodCheckMaxLength", (e, t) => {
  var n;
  R.init(e, t), (n = e._zod.def).when ?? (n.when = zt), e._zod.check = (r) => {
    const o = r.value, i = o.length;
    if ((typeof o == "string" && i > t.maximum ? gt(o) : i) <= t.maximum)
      return;
    const u = vt(o);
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
}), Ci = /* @__PURE__ */ l("$ZodCheckMinLength", (e, t) => {
  var n;
  R.init(e, t), (n = e._zod.def).when ?? (n.when = zt), e._zod.check = (r) => {
    const o = r.value, i = o.length;
    if ((typeof o == "string" && i >= t.minimum && i < t.minimum * 2 ? gt(o) : i) >= t.minimum)
      return;
    const u = vt(o);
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
}), Mi = /* @__PURE__ */ l("$ZodCheckLengthEquals", (e, t) => {
  var n;
  R.init(e, t), (n = e._zod.def).when ?? (n.when = zt), e._zod.check = (r) => {
    const o = r.value, i = o.length, s = typeof o == "string" && i >= t.length && i <= t.length * 2 ? gt(o) : i;
    if (s === t.length)
      return;
    const u = vt(o), c = s > t.length;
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
}), Ve = /* @__PURE__ */ l("$ZodCheckStringFormat", (e, t) => {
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
}), Li = /* @__PURE__ */ l("$ZodCheckRegex", (e, t) => {
  Ve.init(e, t), e._zod.check = (n) => {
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
}), Ui = /* @__PURE__ */ l("$ZodCheckLowerCase", (e, t) => {
  t.pattern ?? (t.pattern = Ni), Ve.init(e, t);
}), xi = /* @__PURE__ */ l("$ZodCheckUpperCase", (e, t) => {
  t.pattern ?? (t.pattern = Ti), Ve.init(e, t);
}), Fi = /* @__PURE__ */ l("$ZodCheckIncludes", (e, t) => {
  R.init(e, t);
  const n = oe(t.includes), r = new RegExp(typeof t.position == "number" ? `^.{${t.position},}${n}` : n);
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
}), Ji = /* @__PURE__ */ l("$ZodCheckStartsWith", (e, t) => {
  R.init(e, t);
  const n = new RegExp(`^${oe(t.prefix)}.*`);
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
}), qi = /* @__PURE__ */ l("$ZodCheckEndsWith", (e, t) => {
  R.init(e, t);
  const n = new RegExp(`.*${oe(t.suffix)}$`);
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
}), Vi = /* @__PURE__ */ l("$ZodCheckOverwrite", (e, t) => {
  R.init(e, t), e._zod.check = (n) => {
    n.value = t.tx(n.value);
  };
});
class Ki {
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
const Bi = {
  major: 4,
  minor: 6,
  patch: 7
}, z = /* @__PURE__ */ l("$ZodType", (e, t) => {
  var n;
  e ?? (e = {}), e._zod.def = t, e._zod.bag = e._zod.bag || {}, e._zod.version = Bi;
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
      let f = U(u), d;
      for (const h of c) {
        if (h._zod.def.when) {
          if (Io(u) || !h._zod.def.when(u))
            continue;
        } else if (f)
          continue;
        const p = u.issues.length, m = h._zod.check(u);
        if (m instanceof Promise && a?.async === !1)
          throw new ee();
        if (d || m instanceof Promise)
          d = (d ?? Promise.resolve()).then(async () => {
            await m, u.issues.length !== p && (st(u.issues, p, e), f || (f = U(u, p)));
          });
        else {
          if (u.issues.length === p)
            continue;
          st(u.issues, p, e), f || (f = U(u, p));
        }
      }
      return d ? d.then(() => u) : u;
    }, s = (u, c, a) => {
      if (U(u))
        return u.aborted = !0, u;
      const f = i(c, o, a);
      if (f instanceof Promise) {
        if (a.async === !1)
          throw new ee();
        return f.then((d) => e._zod.parse(d, a));
      }
      return e._zod.parse(f, a);
    };
    e._zod.run = (u, c) => {
      if (c.skipChecks)
        return e._zod.parse(u, c);
      if (c.direction === "backward") {
        const f = e._zod.parse({ value: u.value, issues: [] }, { ...c, skipChecks: !0 });
        return f instanceof Promise ? f.then((d) => s(d, u, c)) : s(f, u, c);
      }
      const a = e._zod.parse(u, c);
      if (a instanceof Promise) {
        if (c.async === !1)
          throw new ee();
        return a.then((f) => i(f, o, c));
      }
      return i(a, o, c);
    };
  }
}, {
  // Wrappers extend this by installing a richer factory over it; reading it eagerly would defeat the laziness.
  get "~standard"() {
    return Dn(this, "~standard", Kn(this));
  },
  set "~standard"(e) {
    Y(this, "~standard", e);
  }
}), Vn = (e, t) => e.issues.length ? { issues: e.issues.map((n) => G(n, t, F())) } : { value: e.value };
async function Wi(e, t) {
  const n = { async: !0 };
  return Vn(await e._zod.run({ value: t, issues: [] }, n), n);
}
function Kn(e) {
  return {
    validate: (t) => {
      const n = { async: !1 };
      try {
        const r = e._zod.run({ value: t, issues: [] }, n);
        if (!(r instanceof Promise))
          return Vn(r, n);
      } catch {
      }
      return Wi(e, t);
    },
    vendor: "zod",
    version: 1
  };
}
const kt = /* @__PURE__ */ l("$ZodString", (e, t) => {
  z.init(e, t), e._zod.pattern = t.pattern ?? Pi, e._zod.parse = (n, r) => {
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
}), I = /* @__PURE__ */ l("$ZodStringFormat", (e, t) => {
  Ve.init(e, t), kt.init(e, t);
}), Gi = /* @__PURE__ */ l("$ZodGUID", (e, t) => {
  t.pattern ?? (t.pattern = di), I.init(e, t);
}), Yi = /* @__PURE__ */ l("$ZodUUID", (e, t) => {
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
    t.pattern ?? (t.pattern = Kt(r));
  } else
    t.pattern ?? (t.pattern = Kt());
  I.init(e, t);
}), Xi = /* @__PURE__ */ l("$ZodEmail", (e, t) => {
  t.pattern ?? (t.pattern = pi), I.init(e, t);
}), Bn = 1, Ee = 2;
function Wn(e) {
  try {
    return typeof URL < "u" && typeof URL.canParse == "function" ? URL.canParse(e) : (new URL(e), !0);
  } catch {
    return !1;
  }
}
function Hi(e, t) {
  return !("normalize" in t) && !("hostname" in t) && !("protocol" in t) ? Wn(e) || Ee : Qi(e, t);
}
function Qi(e, t) {
  if (!t.normalize && t.protocol?.source === zi.source && !/^https?:\/\//i.test(e))
    return Bn;
  try {
    if (typeof URL < "u") {
      const n = URL;
      if (typeof n.parse == "function")
        return n.parse(e) ?? Ee;
    }
    return new URL(e);
  } catch {
    return Ee;
  }
}
const es = /[\t\n\r]/g;
function Bt(e) {
  return e.replace(es, "");
}
function ts(e, t) {
  return t.lastIndex = 0, t.test(e.hostname);
}
function ns(e, t) {
  return t.lastIndex = 0, t.test(e.protocol.endsWith(":") ? e.protocol.slice(0, -1) : e.protocol);
}
const rs = /* @__PURE__ */ l("$ZodURL", (e, t) => {
  I.init(e, t), e._zod.check = (n) => {
    try {
      const r = n.value.trim(), o = Hi(r, t);
      if (o === Bn) {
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
      if (o === Ee) {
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
        n.value = Bt(r);
        return;
      }
      t.hostname && !ts(o, t.hostname) && n.issues.push({
        code: "invalid_format",
        format: "url",
        note: "Invalid hostname",
        pattern: t.hostname.source,
        input: n.value,
        inst: e,
        continue: !t.abort
      }), t.protocol && !ns(o, t.protocol) && n.issues.push({
        code: "invalid_format",
        format: "url",
        note: "Invalid protocol",
        pattern: t.protocol.source,
        input: n.value,
        inst: e,
        continue: !t.abort
      }), n.value = t.normalize ? o.href : Bt(r);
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
}), os = /* @__PURE__ */ l("$ZodEmoji", (e, t) => {
  t.pattern ?? (t.pattern = mi()), I.init(e, t);
}), is = /* @__PURE__ */ l("$ZodNanoID", (e, t) => {
  if (t.length !== void 0 && (!Number.isInteger(t.length) || t.length < 1))
    throw new Error(`Invalid nanoid length: ${t.length}`);
  t.pattern ?? (t.pattern = t.length === void 0 ? ai : fi(t.length)), I.init(e, t);
}), ss = /* @__PURE__ */ l("$ZodCUID", (e, t) => {
  t.pattern ?? (t.pattern = oi), I.init(e, t);
}), us = /* @__PURE__ */ l("$ZodCUID2", (e, t) => {
  t.pattern ?? (t.pattern = ii), I.init(e, t);
}), cs = /* @__PURE__ */ l("$ZodULID", (e, t) => {
  t.pattern ?? (t.pattern = si), I.init(e, t);
}), as = /* @__PURE__ */ l("$ZodXID", (e, t) => {
  t.pattern ?? (t.pattern = ui), I.init(e, t);
}), fs = /* @__PURE__ */ l("$ZodKSUID", (e, t) => {
  t.pattern ?? (t.pattern = ci), I.init(e, t);
}), ls = /* @__PURE__ */ l("$ZodISODateTime", (e, t) => {
  t.pattern ?? (t.pattern = Ii(t)), I.init(e, t);
}), ds = /* @__PURE__ */ l("$ZodISODate", (e, t) => {
  t.pattern ?? (t.pattern = $i), I.init(e, t);
}), ps = /* @__PURE__ */ l("$ZodISOTime", (e, t) => {
  t.pattern ?? (t.pattern = Si(t)), I.init(e, t);
}), hs = /* @__PURE__ */ l("$ZodISODuration", (e, t) => {
  t.pattern ?? (t.pattern = li), I.init(e, t);
}), ms = /* @__PURE__ */ l("$ZodIPv4", (e, t) => {
  t.pattern ?? (t.pattern = _i), I.init(e, t);
}), _s = /^[0-9a-fA-F:.]+$/;
function Gn(e) {
  return _s.test(e) ? Wn(`http://[${e}]`) : !1;
}
const gs = /* @__PURE__ */ l("$ZodIPv6", (e, t) => {
  t.pattern ?? (t.pattern = gi), I.init(e, t), e._zod.check = (n) => {
    Gn(n.value) || n.issues.push({
      code: "invalid_format",
      format: "ipv6",
      input: n.value,
      inst: e,
      continue: !t.abort
    });
  };
}), vs = /* @__PURE__ */ l("$ZodCIDRv4", (e, t) => {
  t.pattern ?? (t.pattern = vi), I.init(e, t);
});
function ys(e) {
  const t = e.split("/");
  if (t.length !== 2)
    return !1;
  const [n, r] = t;
  if (!r)
    return !1;
  const o = Number(r);
  return `${o}` !== r || o < 0 || o > 128 ? !1 : Gn(n);
}
const bs = /* @__PURE__ */ l("$ZodCIDRv6", (e, t) => {
  t.pattern ?? (t.pattern = yi), I.init(e, t), e._zod.check = (n) => {
    ys(n.value) || n.issues.push({
      code: "invalid_format",
      format: "cidrv6",
      input: n.value,
      inst: e,
      continue: !t.abort
    });
  };
});
function Yn(e) {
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
const Xn = /^[0-9a-zA-Z+/]*={0,2}$/, ws = /* @__PURE__ */ l("$ZodBase64", (e, t) => {
  t.pattern ?? (t.pattern = Xn), I.init(e, t), e._zod.check = (n) => {
    Yn(n.value) || n.issues.push({
      code: "invalid_format",
      format: "base64",
      input: n.value,
      inst: e,
      continue: !t.abort
    });
  };
}), Ot = /^[A-Za-z0-9_-]*$/;
function zs(e) {
  if (!Ot.test(e))
    return !1;
  const t = e.replace(/[-_]/g, (r) => r === "-" ? "+" : "/"), n = t.padEnd(Math.ceil(t.length / 4) * 4, "=");
  return Yn(n);
}
const ks = /* @__PURE__ */ l("$ZodBase64URL", (e, t) => {
  t.pattern ?? (t.pattern = Ot), I.init(e, t), e._zod.check = (n) => {
    zs(n.value) || n.issues.push({
      code: "invalid_format",
      format: "base64url",
      input: n.value,
      inst: e,
      continue: !t.abort
    });
  };
}), Os = /* @__PURE__ */ l("$ZodE164", (e, t) => {
  t.pattern ?? (t.pattern = ki), I.init(e, t);
});
function $s(e, t = null) {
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
const Ss = /* @__PURE__ */ l("$ZodJWT", (e, t) => {
  I.init(e, t), e._zod.check = (n) => {
    $s(n.value, t.alg) || n.issues.push({
      code: "invalid_format",
      format: "jwt",
      input: n.value,
      inst: e,
      continue: !t.abort
    });
  };
}), Hn = /* @__PURE__ */ l("$ZodNumber", (e, t) => {
  z.init(e, t), e._zod.pattern = wt, e._zod.parse = (n, r) => {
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
}), Is = /* @__PURE__ */ l("$ZodNumberFormat", (e, t) => {
  ji.init(e, t), Hn.init(e, t);
}), Ps = /* @__PURE__ */ l("$ZodBoolean", (e, t) => {
  z.init(e, t), e._zod.pattern = Ei, e._zod.parse = (n, r) => {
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
}), Zs = /* @__PURE__ */ l("$ZodNull", (e, t) => {
  z.init(e, t), e._zod.pattern = Ai, e._zod.values = /* @__PURE__ */ new Set([null]), e._zod.parse = (n, r) => {
    const o = n.value;
    return o === null || n.issues.push({
      expected: "null",
      code: "invalid_type",
      input: o,
      inst: e
    }), n;
  };
}), Es = /* @__PURE__ */ l("$ZodUnknown", (e, t) => {
  z.init(e, t), e._zod.parse = (n) => n;
}), As = /* @__PURE__ */ l("$ZodNever", (e, t) => {
  z.init(e, t), e._zod.parse = (n, r) => (n.issues.push({
    expected: "never",
    code: "invalid_type",
    input: n.value,
    inst: e
  }), n);
});
function Ns(e, t) {
  const n = Ut(e._zod.def.checks);
  if (!n.length)
    return;
  const r = Math.min(...n.map((i) => i[0])), o = e._zod.parse;
  e._zod.parse = (i, s) => {
    const u = t(i.value);
    if (u > r && !s?.skipChecks && s?.direction !== "backward") {
      for (const [c, a] of Ut(e._zod.def.checks))
        if (u > c && a._zod.def.when(i)) {
          const f = i.issues.length;
          return a._zod.check(i), i.issues[f].continue = !1, st(i.issues, f, e), i;
        }
    }
    return o(i, s);
  };
}
const Ts = (e) => Array.isArray(e) ? e.length : -1;
function Wt(e, t, n) {
  e.issues.length && t.issues.push(...W(n, e.issues)), t.value[n] = e.value;
}
const Rs = /* @__PURE__ */ l("$ZodArray", (e, t) => {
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
      const a = i[c], f = t.element._zod.run({
        value: a,
        issues: []
      }, o);
      if (f instanceof Promise)
        s.push(f.then((d) => Wt(d, r, c)));
      else if (Wt(f, r, c), u && f.issues.length !== 0 && U(f))
        break;
    }
    return s.length ? Promise.all(s).then(() => r) : r;
  }, Ns(e, Ts);
});
function Ae(e, t, n, r, o, i) {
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
const js = [];
function Qn(e) {
  const t = Object.keys(e.shape), n = Object.getOwnPropertySymbols(e.shape), r = n.length ? n : js, o = r.length ? [...t, ...r] : t;
  for (const s of o)
    if (!e.shape?.[s]?._zod?.traits?.has("$ZodType"))
      throw new Error(`Invalid element at key "${String(s)}": expected a Zod schema`);
  const i = yo(e.shape);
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
function er(e, t, n, r, o, i, s) {
  const u = [], c = o.keySet, a = o.catchall._zod, f = a.def.type, d = a.optin, h = a.optout;
  let p = 0;
  for (const m in t) {
    if (s && n.issues.length !== p) {
      if (U(n, p))
        break;
      p = n.issues.length;
    }
    if (c.has(m))
      continue;
    if (m === "__proto__") {
      f === "never" && u.push(m);
      continue;
    }
    if (f === "never") {
      u.push(m);
      continue;
    }
    const g = a.run({ value: t[m], issues: [] }, r);
    g instanceof Promise ? e.push(g.then((v) => Ae(v, n, m, t, d, h))) : Ae(g, n, m, t, d, h);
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
const Ds = /* @__PURE__ */ l("$ZodObject", (e, t) => {
  z.init(e, t);
  const n = Object.getOwnPropertyDescriptor(t, "shape"), r = n?.get ? n.get.raw : t.shape ?? {};
  if (r) {
    const a = () => {
      const f = { ...r };
      return Object.defineProperty(t, "shape", { value: f }), a.raw = f, f;
    };
    a.raw = r, Object.defineProperty(t, "shape", { get: a });
  }
  const o = mt(() => Qn(t));
  b(e, "propValues", (a) => {
    const f = a.def.shape, d = {};
    for (const h in f) {
      const p = f[h]._zod;
      if (p.values) {
        Object.prototype.hasOwnProperty.call(d, h) || K(d, h, /* @__PURE__ */ new Set());
        for (const m of p.values)
          d[h].add(m);
        p.optin !== void 0 && d[h].add(void 0);
      }
    }
    return d;
  });
  const i = Pe, s = t.catchall;
  let u;
  const c = M.memoizer;
  c?.attach(e), e._zod.parse = (a, f) => {
    u ?? (u = o.value);
    const d = a.value;
    if (!i(d))
      return a.issues.push({
        expected: "object",
        code: "invalid_type",
        input: d,
        inst: e
      }), a;
    a.value = c ? c.alloc(e, a, {}, f) : {};
    const h = [], p = u.shape, m = f?.abortEarly;
    let g = a.issues.length;
    for (const v of u.allKeys) {
      if (m && a.issues.length !== g) {
        if (U(a, g))
          break;
        g = a.issues.length;
      }
      if (v === "__proto__")
        continue;
      const w = p[v], N = w._zod.optin, ce = w._zod.optout, ae = w._zod.run({ value: d[v], issues: [] }, f);
      ae instanceof Promise ? h.push(ae.then((Z) => Ae(Z, a, v, d, N, ce))) : Ae(ae, a, v, d, N, ce);
    }
    return s ? er(h, d, a, f, o.value, e, m === !0) : h.length ? Promise.all(h).then(() => a) : a;
  };
}), Cs = /* @__PURE__ */ l("$ZodObjectJIT", (e, t) => {
  Ds.init(e, t);
  const n = e._zod.parse, r = mt(() => Qn(t)), o = M.memoizer, i = (p) => {
    const m = r.value, g = m.symbolKeys, v = new Ki(["payload", "ctx"], { shape: p, inst: e, memo: o, syms: g }), w = (Z) => `shape[${Z}]._zod.run({ value: input[${Z}], issues: [] }, ctx)`, N = (Z, $) => `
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
    const ce = /* @__PURE__ */ Object.create(null);
    let ae = 0;
    for (const Z of m.allKeys)
      ce[Z] = `key_${ae++}`;
    v.write(o ? "const newResult = memo.alloc(inst, payload, {}, ctx);" : "const newResult = {};");
    for (const Z of m.allKeys) {
      if (Z === "__proto__")
        continue;
      const $ = ce[Z], x = typeof Z == "symbol" ? `syms[${g.indexOf(Z)}]` : mo(Z), Be = `${x} in input`, jt = p[Z], We = jt?._zod?.optin, Dt = We !== void 0, uo = jt?._zod?.optout === "optional";
      if (v.write(`const ${$} = ${w(x)};`), Dt && uo) {
        const co = We === "optional" ? `${$}_present` : `${$}.value !== undefined || ${$}_present`;
        v.write(`
        const ${$}_present = ${Be};
        if (!${$}.issues.length || ${$}_present) {
          if (${$}.issues.length) {${N($, x)}
          }

          if (${co}) {
            newResult[${x}] = ${$}.value;
          }
        }

      `);
      } else Dt ? (v.write(`
        if (${$}.issues.length) {${N($, x)}
        }
      `), We === "defaulted" ? v.write(`newResult[${x}] = ${$}.value;`) : v.write(`
        if (${$}.value !== undefined || ${Be}) {
          newResult[${x}] = ${$}.value;
        }
      `)) : v.write(`
        const ${$}_present = ${Be};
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
  const u = Pe, c = !M.jitless, f = c && go.value, d = t.catchall;
  let h;
  e._zod.parse = (p, m) => {
    h ?? (h = r.value);
    const g = p.value;
    return u(g) ? c && f && m?.async === !1 && m.jitless !== !0 ? (s || (s = i(t.shape)), p = s(p, m), d ? er([], g, p, m, h, e, m?.abortEarly === !0) : p) : n(p, m) : (p.issues.push({
      expected: "object",
      code: "invalid_type",
      input: g,
      inst: e
    }), p);
  };
});
function Gt(e, t, n, r) {
  for (const i of e)
    if (i.issues.length === 0)
      return t.value = i.value, t;
  const o = e.filter((i) => !U(i));
  return o.length === 1 ? (t.value = o[0].value, o[0]) : (t.issues.push({
    code: "invalid_union",
    input: t.value,
    inst: n,
    errors: e.map((i) => i.issues.map((s) => G(s, r, F())))
  }), t);
}
const Ms = /* @__PURE__ */ l("$ZodUnion", (e, t) => {
  z.init(e, t), b(e, "optin", (r) => r.def.options.some((o) => o._zod.optin === "defaulted") ? "defaulted" : r.def.options.some((o) => o._zod.optin !== void 0) ? "optional" : void 0), b(e, "optout", (r) => r.def.options.some((o) => o._zod.optout === "optional") ? "optional" : void 0), b(e, "values", (r) => {
    if (r.def.options.every((o) => o._zod.values))
      return new Set(r.def.options.flatMap((o) => Array.from(o._zod.values)));
  }), b(e, "pattern", (r) => {
    if (r.def.options.every((o) => o._zod.pattern)) {
      const o = r.def.options.map((i) => i._zod.pattern);
      return new RegExp(`^(${o.map((i) => _t(i.source)).join("|")})$`);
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
    return i ? Promise.all(s).then((u) => Gt(u, r, e, o)) : Gt(s, r, e, o);
  };
}), Ls = /* @__PURE__ */ l("$ZodIntersection", (e, t) => {
  z.init(e, t), e._zod.parse = (n, r) => {
    const o = n.value, i = t.left._zod.run({ value: o, issues: [] }, r), s = t.right._zod.run({ value: o, issues: [] }, r);
    return i instanceof Promise || s instanceof Promise ? Promise.all([i, s]).then(([c, a]) => Yt(n, c, a)) : Yt(n, i, s);
  };
});
function ct(e, t) {
  if (e === t)
    return { valid: !0, data: e };
  if (e instanceof Date && t instanceof Date && +e == +t)
    return { valid: !0, data: e };
  if (re(e) && re(t)) {
    const n = Object.keys(t), r = Object.keys(e).filter((i) => n.indexOf(i) !== -1), o = { ...e, ...t };
    Object.prototype.hasOwnProperty.call(o, "__proto__") && delete o.__proto__;
    for (const i of r) {
      if (i === "__proto__")
        continue;
      const s = ct(e[i], t[i]);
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
      const o = e[r], i = t[r], s = ct(o, i);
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
function Yt(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  let o;
  const i = /* @__PURE__ */ new Map(), s = (a, f) => {
    let d;
    if (a.code === "unrecognized_keys" && !a.path?.length)
      o ?? (o = a), d = a.keys;
    else if (a.code === "invalid_key" && a.origin === "record" && a.path?.length === 1) {
      const h = String(a.path[0]);
      i.has(h) || i.set(h, a), d = [h];
    } else
      return !1;
    for (const h of d)
      r.has(h) || r.set(h, {}), r.get(h)[f] = !0;
    return !0;
  };
  for (const a of t.issues)
    s(a, "l") || e.issues.push(a);
  for (const a of n.issues)
    s(a, "r") || e.issues.push(a);
  const u = [...r].filter(([, a]) => a.l && a.r).map(([a]) => a);
  if (u.length) {
    const a = o ? u.filter((f) => o.keys.includes(f)) : [];
    a.length && e.issues.push({ ...o, keys: a });
    for (const f of u)
      !a.includes(f) && i.has(f) && e.issues.push(i.get(f));
  }
  const c = ct(t.value, n.value);
  if (!c.valid) {
    if (U(e))
      return e;
    throw new Error(`Unmergable intersection. Error path: ${JSON.stringify(c.mergeErrorPath)}`);
  }
  return e.value = c.data, e;
}
const tr = /* @__PURE__ */ l("$ZodTuple", (e, t) => {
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
    const u = [], c = Xt(n, "optin"), a = Xt(n, "optout");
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
    const f = new Array(n.length), d = t.rest ? i?.abortEarly : void 0;
    let h = !1;
    for (let p = 0; p < n.length; p++) {
      const m = n[p]._zod.run({ value: s[p], issues: [] }, i);
      m instanceof Promise ? u.push(m.then((g) => {
        f[p] = g;
      })) : (f[p] = m, d && !h && m.issues.length && (h = U(m)));
    }
    if (t.rest && !h) {
      let p = n.length - 1;
      const m = s.slice(n.length);
      let g = o.issues.length;
      for (const v of m) {
        if (d && o.issues.length !== g) {
          if (U(o, g))
            break;
          g = o.issues.length;
        }
        p++;
        const w = t.rest._zod.run({ value: v, issues: [] }, i);
        w instanceof Promise ? u.push(w.then((N) => Ht(N, o, p))) : Ht(w, o, p);
      }
    }
    return u.length ? Promise.all(u).then(() => Qt(f, o, n, s, a)) : Qt(f, o, n, s, a);
  };
});
function Xt(e, t) {
  for (let n = e.length - 1; n >= 0; n--)
    if (!(t === "optin" ? e[n]._zod.optin !== void 0 : e[n]._zod.optout === "optional"))
      return n + 1;
  return 0;
}
function Ht(e, t, n) {
  e.issues.length && t.issues.push(...W(n, e.issues)), t.value[n] = e.value;
}
function Qt(e, t, n, r, o) {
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
const Us = /* @__PURE__ */ l("$ZodRecord", (e, t) => {
  z.init(e, t);
  const n = M.memoizer;
  n?.attach(e), e._zod.parse = (r, o) => {
    const i = r.value;
    if (!re(i))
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
      for (const f of u)
        if (typeof f == "string" || typeof f == "number" || typeof f == "symbol") {
          if (c.add(typeof f == "number" ? f.toString() : f), f === "__proto__")
            continue;
          const d = t.keyType._zod.run({ value: f, issues: [] }, o);
          if (d instanceof Promise)
            throw new Error("Async schemas not supported in object keys currently");
          if (d.issues.length) {
            r.issues.push({
              code: "invalid_key",
              origin: "record",
              issues: d.issues.map((m) => G(m, o, F())),
              input: f,
              path: [f],
              inst: e
            });
            continue;
          }
          const h = d.value;
          if (h === "__proto__")
            continue;
          const p = t.valueType._zod.run({ value: i[f], issues: [] }, o);
          p instanceof Promise ? s.push(p.then((m) => {
            m.issues.length && r.issues.push(...W(f, m.issues)), r.value[h] = m.value;
          })) : (p.issues.length && r.issues.push(...W(f, p.issues)), r.value[h] = p.value);
        }
      let a;
      for (const f in i)
        if (!c.has(f))
          if (t.mode === "loose") {
            if (f === "__proto__")
              continue;
            r.value[f] = i[f];
          } else
            a = a ?? [], a.push(f);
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
        let f = t.keyType._zod.run({ value: a, issues: [] }, o);
        if (f instanceof Promise)
          throw new Error("Async schemas not supported in object keys currently");
        if (typeof a == "string" && wt.test(a) && f.issues.length) {
          const m = t.keyType._zod.run({ value: Number(a), issues: [] }, o);
          if (m instanceof Promise)
            throw new Error("Async schemas not supported in object keys currently");
          m.issues.length === 0 && (f = m);
        }
        if (f.issues.length) {
          t.mode === "loose" ? r.value[a] = i[a] : u ? (c = c ?? [], c.push(a)) : r.issues.push({
            code: "invalid_key",
            origin: "record",
            issues: f.issues.map((m) => G(m, o, F())),
            input: a,
            path: [a],
            inst: e
          });
          continue;
        }
        const h = f.value;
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
}), xs = /* @__PURE__ */ l("$ZodEnum", (e, t) => {
  z.init(e, t);
  const n = ot(t.entries), r = new Set(n);
  e._zod.values = r, b(e, "pattern", (o) => {
    const i = ot(o.def.entries).filter((s) => vo.has(typeof s));
    return new RegExp(i.length ? `^(${i.map((s) => oe(s.toString())).join("|")})$` : "^[^\\s\\S]$");
  }), e._zod.parse = (o, i) => {
    const s = o.value;
    return r.has(s) || o.issues.push({
      code: "invalid_value",
      values: n,
      input: s,
      inst: e
    }), o;
  };
}), Fs = /* @__PURE__ */ l("$ZodLiteral", (e, t) => {
  z.init(e, t);
  const n = new Set(t.values);
  e._zod.values = n, b(e, "pattern", (r) => {
    const o = r.def.values;
    return new RegExp(o.length ? `^(${o.map((i) => typeof i == "string" ? oe(i) : i ? oe(i.toString()) : String(i)).join("|")})$` : "^[^\\s\\S]$");
  }), e._zod.parse = (r, o) => {
    const i = r.value;
    return n.has(i) || r.issues.push({
      code: "invalid_value",
      values: t.values,
      input: i,
      inst: e
    }), r;
  };
}), Js = /* @__PURE__ */ l("$ZodTransform", (e, t) => {
  z.init(e, t), e._zod.optin = "optional", M.memoizer?.guard(e), e._zod.parse = (n, r) => {
    if (r.direction === "backward")
      throw new Mn(e.constructor.name);
    const o = t.transform(n.value, n);
    if (r.async)
      return (o instanceof Promise ? o : Promise.resolve(o)).then((s) => (n.value = s, n));
    if (o instanceof Promise)
      throw new ee();
    return n.value = o, n;
  };
});
function en(e, t) {
  return e.value = t.issues.length ? void 0 : t.value, e;
}
const nr = /* @__PURE__ */ l("$ZodOptional", (e, t) => {
  z.init(e, t), b(e, "optin", (n) => n.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional"), e._zod.optout = "optional", b(e, "values", (n) => {
    const r = n.def.innerType._zod.values;
    return r ? /* @__PURE__ */ new Set([...r, void 0]) : void 0;
  }), b(e, "pattern", (n) => {
    const r = n.def.innerType._zod.pattern;
    return r ? new RegExp(`^(${_t(r.source)})?$`) : void 0;
  }), e._zod.parse = (n, r) => {
    if (n.value === void 0) {
      if (t.innerType._zod.optin !== "defaulted")
        return n;
      const o = t.innerType._zod.run({ value: n.value, issues: [] }, r);
      return o instanceof Promise ? o.then((i) => en(n, i)) : en(n, o);
    }
    return t.innerType._zod.run(n, r);
  };
}), qs = /* @__PURE__ */ l("$ZodExactOptional", (e, t) => {
  nr.init(e, t), b(e, "values", (n) => n.def.innerType._zod.values), b(e, "pattern", (n) => n.def.innerType._zod.pattern), e._zod.parse = (n, r) => t.innerType._zod.run(n, r);
}), Vs = /* @__PURE__ */ l("$ZodNullable", (e, t) => {
  z.init(e, t), b(e, "optin", (n) => n.def.innerType._zod.optin), b(e, "optout", (n) => n.def.innerType._zod.optout), b(e, "pattern", (n) => {
    const r = n.def.innerType._zod.pattern;
    return r ? new RegExp(`^(${_t(r.source)}|null)$`) : void 0;
  }), b(e, "values", (n) => n.def.innerType._zod.values ? /* @__PURE__ */ new Set([...n.def.innerType._zod.values, null]) : void 0), e._zod.parse = (n, r) => n.value === null ? n : t.innerType._zod.run(n, r);
}), Ks = /* @__PURE__ */ l("$ZodDefault", (e, t) => {
  z.init(e, t), e._zod.optin = "defaulted", b(e, "values", (n) => n.def.innerType._zod.values), e._zod.parse = (n, r) => {
    if (r.direction === "backward")
      return t.innerType._zod.run(n, r);
    if (n.value === void 0)
      return n.value = t.defaultValue, n;
    const o = t.innerType._zod.run(n, r);
    return o instanceof Promise ? o.then((i) => tn(i, t)) : tn(o, t);
  };
});
function tn(e, t) {
  return e.value === void 0 && (e.value = t.defaultValue), e;
}
const Bs = /* @__PURE__ */ l("$ZodPrefault", (e, t) => {
  z.init(e, t), e._zod.optin = "defaulted", b(e, "values", (n) => n.def.innerType._zod.values), e._zod.parse = (n, r) => (r.direction === "backward" || n.value === void 0 && (n.value = t.defaultValue), t.innerType._zod.run(n, r));
}), Ws = /* @__PURE__ */ l("$ZodNonOptional", (e, t) => {
  z.init(e, t), b(e, "values", (n) => {
    const r = n.def.innerType._zod.values;
    return r ? new Set([...r].filter((o) => o !== void 0)) : void 0;
  }), e._zod.parse = (n, r) => {
    const o = t.innerType._zod.run(n, r);
    return o instanceof Promise ? o.then((i) => nn(i, e)) : nn(o, e);
  };
});
function nn(e, t) {
  return !e.issues.length && e.value === void 0 && e.issues.push({
    code: "invalid_type",
    expected: "nonoptional",
    input: e.value,
    inst: t
  }), e;
}
function rn(e, t, n, r) {
  return t.issues.length ? (e.value = n.catchValue({
    ...t,
    value: e.value,
    error: {
      issues: t.issues.map((o) => G(o, r, F()))
    },
    input: e.value
  }), e) : (e.value = t.value, t.memo && (e.memo = !0), e);
}
const Gs = /* @__PURE__ */ l("$ZodCatch", (e, t) => {
  z.init(e, t), b(e, "optin", (n) => n.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional"), b(e, "optout", (n) => n.def.innerType._zod.optout), b(e, "values", (n) => n.def.innerType._zod.values), e._zod.parse = (n, r) => {
    if (r.direction === "backward")
      return t.innerType._zod.run(n, r);
    const o = t.innerType._zod.run({ value: n.value, issues: [] }, r);
    return o instanceof Promise ? o.then((i) => rn(n, i, t, r)) : rn(n, o, t, r);
  };
}), Ys = /* @__PURE__ */ l("$ZodPipe", (e, t) => {
  z.init(e, t), b(e, "values", (n) => n.def.in._zod.values), b(e, "optin", (n) => n.def.in._zod.optin), b(e, "optout", (n) => n.def.out._zod.optout), b(e, "propValues", (n) => n.def.in._zod.propValues), e._zod.parse = (n, r) => {
    if (r.direction === "backward") {
      const i = t.out._zod.run(n, r);
      return i instanceof Promise ? i.then((s) => be(s, t.in, r)) : be(i, t.in, r);
    }
    const o = t.in._zod.run(n, r);
    return o instanceof Promise ? o.then((i) => be(i, t.out, r)) : be(o, t.out, r);
  };
});
function be(e, t, n) {
  return e.issues.some((r) => r.code !== "unrecognized_keys") ? (e.aborted = !0, e) : t._zod.run({ value: e.value, issues: e.issues }, n);
}
const Xs = /* @__PURE__ */ l("$ZodReadonly", (e, t) => {
  z.init(e, t), b(e, "propValues", (n) => n.def.innerType._zod.propValues), b(e, "values", (n) => n.def.innerType._zod.values), b(e, "optin", (n) => n.def.innerType?._zod?.optin), b(e, "optout", (n) => n.def.innerType?._zod?.optout), e._zod.parse = (n, r) => {
    if (r.direction === "backward")
      return t.innerType._zod.run(n, r);
    const o = t.innerType._zod.run(n, r);
    return o instanceof Promise ? o.then(on) : on(o);
  };
});
function on(e) {
  return e.memo || (e.value = Object.freeze(e.value)), e;
}
const Hs = /* @__PURE__ */ l("$ZodFunction", (e, t) => (z.init(e, t), Object.defineProperty(e, "_def", { value: t }), e._zod.def = t, e.implement = (n) => {
  if (typeof n != "function")
    throw new Error("implement() must be called with a function");
  return Object.defineProperty(function(...r) {
    const o = e._def.input ? qt(e._def.input, r) : r, i = Reflect.apply(n, this, o);
    return e._def.output ? qt(e._def.output, i) : i;
  }, "_zod", { value: e._zod, enumerable: !1 });
}, e.implementAsync = (n) => {
  if (typeof n != "function")
    throw new Error("implementAsync() must be called with a function");
  return Object.defineProperty(async function(...r) {
    const o = e._def.input ? await Vt(e._def.input, r) : r, i = await Reflect.apply(n, this, o);
    return e._def.output ? await Vt(e._def.output, i) : i;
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
    input: new tr({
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
}, e)), Qs = /* @__PURE__ */ l("$ZodPromise", (e, t) => {
  z.init(e, t), e._zod.parse = (n, r) => Promise.resolve(n.value).then((o) => t.innerType._zod.run({ value: o, issues: [] }, r));
}), eu = /* @__PURE__ */ l("$ZodLazy", (e, t) => {
  z.init(e, t), po(e._zod, "innerType", () => {
    const n = t;
    return n._cachedInner || (n._cachedInner = t.getter()), n._cachedInner;
  }), b(e, "pattern", (n) => n.innerType?._zod?.pattern), b(e, "propValues", (n) => n.innerType?._zod?.propValues), b(e, "optin", (n) => n.innerType?._zod?.optin ?? void 0), b(e, "optout", (n) => n.innerType?._zod?.optout ?? void 0), e._zod.parse = (n, r) => e._zod.innerType._zod.run(n, r);
}), tu = /* @__PURE__ */ l("$ZodCustom", (e, t) => {
  R.init(e, t), z.init(e, t), e._zod.parse = (n, r) => n, e._zod.check = (n) => {
    const r = n.value, o = t.fn(r);
    if (o instanceof Promise)
      return o.then((i) => sn(i, n, r, e));
    sn(o, n, r, e);
  };
});
function sn(e, t, n, r) {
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
    r._zod.def.params && (o.params = r._zod.def.params), t.issues.push(me(o));
  }
}
class nu extends Error {
  constructor() {
    super("Cannot parse a reference cycle that closes through a transform"), this.name = "ZodCyclicError";
  }
}
const at = "~memo", un = [];
function rr(e) {
  return e !== null && typeof e == "object";
}
function He(e) {
  return e.map((t) => t.path ? { ...t, path: t.path.slice() } : { ...t });
}
const or = /* @__PURE__ */ new WeakMap(), le = 0, Se = 1, pe = 2;
function Ie(e, t, n) {
  const r = or.get(e);
  if (r !== void 0)
    return r ? pe : le;
  if (t.has(e))
    return pe;
  t.add(e);
  let o = le;
  const i = (f) => {
    if (o !== pe && f?._zod) {
      const d = Ie(f, t);
      d > o && (o = d);
    }
  }, s = (f, d) => {
    let h = le;
    for (const p of Reflect.ownKeys(f)) {
      const m = Object.getOwnPropertyDescriptor(f, p);
      if (!m.enumerable)
        continue;
      const g = m.get ? Se : m.value?._zod ? Ie(m.value, t) : le;
      g > h && (h = g);
    }
    return h;
  }, u = (f) => {
    f > o && (o = f);
  }, c = e._zod.def;
  switch (c.type) {
    case "object": {
      const f = Pn(c);
      u(f ? s(f) : Se), i(c.catchall);
      break;
    }
    case "array":
      i(c.element);
      break;
    case "tuple":
      for (const f of c.items)
        i(f);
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
      for (const f of c.options)
        i(f);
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
      const f = c._cachedInner ?? void 0;
      u(f ? Ie(f, t) : Se);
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
      for (const f in c) {
        const d = Object.getOwnPropertyDescriptor(c, f);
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
  return t.delete(e), ru(e, o);
}
function ru(e, t) {
  return t !== Se && or.set(e, t === pe), t;
}
function ou(e, t) {
  let n = e.buckets.get(t);
  return n || (n = /* @__PURE__ */ new WeakMap(), e.buckets.set(t, n)), n;
}
let we;
const ze = [], iu = {
  alloc(e, t, n) {
    const r = we;
    if (!r)
      return n;
    we = void 0;
    const o = { value: n, issues: null };
    return r.set(t.value, o), ze.push(o), n;
  },
  guard(e) {
    var t;
    (t = e._zod).deferred ?? (t.deferred = []), e._zod.deferred.push(() => {
      const n = e._zod.parse, r = (o, i) => {
        if (i.direction !== "backward" && uu(i, o.value))
          throw new nu();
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
          const w = Ie(e, /* @__PURE__ */ new Set());
          if (w === le)
            return e._zod.parse = s, e._zod.run === u && (e._zod.run = s), s(c, a);
          w === pe || r ? n = !0 : r = !0;
        }
        const f = c.value;
        if (!rr(f))
          return s(c, a);
        let d = a[at];
        d || (d = { buckets: /* @__PURE__ */ new WeakMap(), backEdges: void 0 }, a[at] = d);
        let h;
        o === a ? h = i : (h = ou(d, e), o = a, i = h);
        const p = h.get(f);
        if (p)
          return c.value = p.value, p.issues ? p.issues.length && c.issues.push(...He(p.issues)) : (c.memo = !0, d.backEdges ?? (d.backEdges = /* @__PURE__ */ new WeakSet()), d.backEdges.add(p.value)), c;
        we = h;
        const m = ze.length, g = s(c, a);
        we = void 0;
        const v = ze.length > m ? ze.pop() : void 0;
        return g instanceof Promise ? g.then((w) => (v && (v.issues = w.issues.length ? He(w.issues) : un), w)) : (v && (v.issues = g.issues.length ? He(g.issues) : un), g);
      };
      e._zod.parse = u, e._zod.run === s && (e._zod.run = u);
    });
  }
};
function su() {
  return iu;
}
function uu(e, t) {
  const n = e[at]?.backEdges;
  return n !== void 0 && rr(t) && n.has(t);
}
const cu = () => {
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
        const s = o(i.expected), u = Zo(i.input), c = o(u, i.input);
        return `Invalid input: expected ${s}, received ${c}`;
      }
      case "invalid_value":
        return i.values.length === 1 ? `Invalid input: expected ${Tn(i.values[0])}` : `Invalid option: expected one of ${Ct(i.values, "|")}`;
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
        return `Unrecognized key${i.keys.length > 1 ? "s" : ""}: ${Ct(i.keys, ", ")}`;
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
function au() {
  return {
    localeError: cu()
  };
}
var cn;
class fu {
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
function lu() {
  return new fu();
}
(cn = globalThis).__zod_globalRegistry ?? (cn.__zod_globalRegistry = lu());
const de = globalThis.__zod_globalRegistry;
function ir(e) {
  return e.checks && (e.checks = [...e.checks]), e;
}
// @__NO_SIDE_EFFECTS__
function du(e, t) {
  return new e(ir({ type: "string", ..._(t) }));
}
// @__NO_SIDE_EFFECTS__
function pu(e, t) {
  return new e({
    type: "string",
    format: "email",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function hu(e, t) {
  return new e({
    type: "string",
    format: "guid",
    check: "string_format",
    abort: !1,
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
    version: "v4",
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function gu(e, t) {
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
function vu(e, t) {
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
function yu(e, t) {
  return new e({
    type: "string",
    format: "url",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function bu(e, t) {
  return new e({
    type: "string",
    format: "emoji",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function wu(e, t) {
  return new e({
    type: "string",
    format: "nanoid",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function zu(e, t) {
  return new e({
    type: "string",
    format: "cuid",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function ku(e, t) {
  return new e({
    type: "string",
    format: "cuid2",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function Ou(e, t) {
  return new e({
    type: "string",
    format: "ulid",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function $u(e, t) {
  return new e({
    type: "string",
    format: "xid",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function Su(e, t) {
  return new e({
    type: "string",
    format: "ksuid",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function Iu(e, t) {
  return new e({
    type: "string",
    format: "ipv4",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function Pu(e, t) {
  return new e({
    type: "string",
    format: "ipv6",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function Zu(e, t) {
  return new e({
    type: "string",
    format: "cidrv4",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function Eu(e, t) {
  return new e({
    type: "string",
    format: "cidrv6",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function Au(e, t) {
  return new e({
    type: "string",
    format: "base64",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function Nu(e, t) {
  return new e({
    type: "string",
    format: "base64url",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function Tu(e, t) {
  return new e({
    type: "string",
    format: "e164",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function Ru(e, t) {
  return new e({
    type: "string",
    format: "jwt",
    check: "string_format",
    abort: !1,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function sr(e, t) {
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
function ju(e, t) {
  return new e({
    type: "string",
    format: "date",
    check: "string_format",
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function Du(e, t) {
  return new e({
    type: "string",
    format: "time",
    check: "string_format",
    precision: null,
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function Cu(e, t) {
  return new e({
    type: "string",
    format: "duration",
    check: "string_format",
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function Mu(e, t) {
  return new e(ir({ type: "number", checks: [], ..._(t) }));
}
// @__NO_SIDE_EFFECTS__
function Lu(e, t) {
  return new e({
    type: "number",
    check: "number_format",
    abort: !1,
    format: "safeint",
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function Uu(e, t) {
  return new e({
    type: "boolean",
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function xu(e, t) {
  return new e({
    type: "null",
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function Fu(e) {
  return new e({
    type: "unknown"
  });
}
// @__NO_SIDE_EFFECTS__
function Ju(e, t) {
  return new e({
    type: "never",
    ..._(t)
  });
}
// @__NO_SIDE_EFFECTS__
function an(e, t) {
  return new Jn({
    check: "less_than",
    ..._(t),
    value: e,
    inclusive: !1
  });
}
// @__NO_SIDE_EFFECTS__
function Qe(e, t) {
  return new Jn({
    check: "less_than",
    ..._(t),
    value: e,
    inclusive: !0
  });
}
// @__NO_SIDE_EFFECTS__
function fn(e, t) {
  return new qn({
    check: "greater_than",
    ..._(t),
    value: e,
    inclusive: !1
  });
}
// @__NO_SIDE_EFFECTS__
function et(e, t) {
  return new qn({
    check: "greater_than",
    ..._(t),
    value: e,
    inclusive: !0
  });
}
// @__NO_SIDE_EFFECTS__
function ln(e, t) {
  return new Ri({
    check: "multiple_of",
    ..._(t),
    value: e
  });
}
// @__NO_SIDE_EFFECTS__
function ur(e, t) {
  return new Di({
    check: "max_length",
    ..._(t),
    maximum: e
  });
}
// @__NO_SIDE_EFFECTS__
function Ne(e, t) {
  return new Ci({
    check: "min_length",
    ..._(t),
    minimum: e
  });
}
// @__NO_SIDE_EFFECTS__
function cr(e, t) {
  return new Mi({
    check: "length_equals",
    ..._(t),
    length: e
  });
}
// @__NO_SIDE_EFFECTS__
function qu(e, t) {
  return new Li({
    check: "string_format",
    format: "regex",
    ..._(t),
    pattern: e
  });
}
// @__NO_SIDE_EFFECTS__
function Vu(e) {
  return new Ui({
    check: "string_format",
    format: "lowercase",
    ..._(e)
  });
}
// @__NO_SIDE_EFFECTS__
function Ku(e) {
  return new xi({
    check: "string_format",
    format: "uppercase",
    ..._(e)
  });
}
// @__NO_SIDE_EFFECTS__
function Bu(e, t) {
  return new Fi({
    check: "string_format",
    format: "includes",
    ..._(t),
    includes: e
  });
}
// @__NO_SIDE_EFFECTS__
function Wu(e, t) {
  return new Ji({
    check: "string_format",
    format: "starts_with",
    ..._(t),
    prefix: e
  });
}
// @__NO_SIDE_EFFECTS__
function Gu(e, t) {
  return new qi({
    check: "string_format",
    format: "ends_with",
    ..._(t),
    suffix: e
  });
}
// @__NO_SIDE_EFFECTS__
function ue(e) {
  return new Vi({
    check: "overwrite",
    tx: e
  });
}
// @__NO_SIDE_EFFECTS__
function Yu(e) {
  return /* @__PURE__ */ ue((t) => t.normalize(e));
}
// @__NO_SIDE_EFFECTS__
function Xu() {
  return /* @__PURE__ */ ue((e) => e.trim());
}
// @__NO_SIDE_EFFECTS__
function Hu() {
  return /* @__PURE__ */ ue((e) => e.toLowerCase());
}
// @__NO_SIDE_EFFECTS__
function Qu() {
  return /* @__PURE__ */ ue((e) => e.toUpperCase());
}
// @__NO_SIDE_EFFECTS__
function ec() {
  return /* @__PURE__ */ ue((e) => _o(e));
}
// @__NO_SIDE_EFFECTS__
function tc(e, t, n) {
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
function nc(e, t, n) {
  return new e({
    type: "custom",
    check: "custom",
    fn: t,
    ..._(n)
  });
}
// @__NO_SIDE_EFFECTS__
function rc(e, t) {
  const n = /* @__PURE__ */ oc((r) => (r.addIssue = (o) => {
    if (typeof o == "string")
      r.issues.push(me(o, r.value, n._zod.def));
    else {
      const i = o;
      i.fatal && (i.continue = !1), i.code ?? (i.code = "custom"), "input" in i || (i.input = r.value), i.inst ?? (i.inst = n), i.continue ?? (i.continue = !n._zod.def.abort), r.issues.push(me(i));
    }
  }, e(r.value, r)), t);
  return n;
}
// @__NO_SIDE_EFFECTS__
function oc(e, t) {
  const n = new R({
    check: "custom",
    ..._(t)
  });
  return n._zod.check = e, n;
}
function he(e, ...t) {
  for (const n of t)
    for (const r of Reflect.ownKeys(n))
      Object.prototype.propertyIsEnumerable.call(n, r) && K(e, r, n[r]);
  return e;
}
function Te(e) {
  let t = e?.target ?? "draft-2020-12";
  return t === "draft-4" && (t = "draft-04"), t === "draft-7" && (t = "draft-07"), {
    processors: e.processors ?? {},
    metadataRegistry: e?.metadata ?? de,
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
    const f = {
      ...n,
      schemaPath: [...n.schemaPath, e],
      path: n.path
    };
    if (e._zod.processJSONSchema)
      e._zod.processJSONSchema(t, s.schema, f);
    else {
      const h = s.schema, p = t.processors[o.type];
      if (!p)
        throw new Error(`[toJSONSchema]: Non-representable type encountered: ${o.type}`);
      p(e, t, h, f);
    }
    const d = e._zod.parent;
    d && (s.ref || (s.ref = d), O(d, t, f), t.seen.get(d).isParent = !0);
  }
  const c = t.metadataRegistry.get(e);
  return c && he(s.schema, c), t.io === "input" && A(e) && (delete s.schema.examples, delete s.schema.default), t.io === "input" && "_prefault" in s.schema && ((r = s.schema).default ?? (r.default = s.schema._prefault)), delete s.schema._prefault, t.seen.get(e).schema;
}
function dn(e) {
  return e.replace(/~/g, "~0").replace(/\//g, "~1");
}
function Re(e, t) {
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
      return s[1].defId = p, { defId: p, ref: `${h("__shared")}#/${u}/${dn(p)}` };
    }
    const c = "#", a = `${c}/${u}/`;
    if (s[1] === n && !s[1].schema.id)
      return { ref: c };
    const f = s[1].schema.id ?? `__schema${e.counter++}`;
    return { defId: f, ref: a + dn(f) };
  }, i = (s) => {
    if (s[1].schema.$ref)
      return;
    const u = s[1], { ref: c, defId: a } = o(s);
    u.def = { ...u.schema }, a && (u.defId = a);
    const f = u.schema;
    for (const d in f)
      delete f[d];
    f.$ref = c;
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
function ar(e) {
  const t = e.anyOf;
  if (!Array.isArray(t) || t.length === 0 || e.type !== void 0)
    return;
  const n = [];
  for (const r of t) {
    if (!r || typeof r != "object")
      return;
    ar(r);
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
const fr = /* @__PURE__ */ new Set(["type", "properties", "required", "additionalProperties"]), pn = ["oneOf", "anyOf"];
function hn(e) {
  const t = e.additionalProperties;
  return t === void 0 || t === !1 || typeof t != "object" || t === null ? null : Object.keys(t).length ? t : null;
}
function ft(e) {
  const t = [];
  for (const i of e) {
    if (typeof i != "object" || i.type !== "object")
      return null;
    for (const s in i)
      if (!fr.has(s))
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
        const f = a.properties?.[s] ?? hn(a);
        f != null && (u.some((d) => JSON.stringify(d) === JSON.stringify(f)) || u.push(f));
      }
      const c = u.length === 1 ? u[0] : ft(u) ?? { allOf: u };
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
      const u = hn(s);
      u && !i.some((c) => JSON.stringify(c) === JSON.stringify(u)) && i.push(u);
    }
    i.length === 1 ? o.additionalProperties = i[0] : i.length > 1 && (o.additionalProperties = { allOf: i });
  }
  return o;
}
function ic(e) {
  const t = e.allOf;
  if (!Array.isArray(t) || t.length < 2)
    return;
  for (const o of fr)
    if (o in e)
      return;
  const n = t.filter((o) => pn.some((i) => Array.isArray(o[i])));
  let r = null;
  if (!n.length)
    r = ft(t);
  else {
    const o = n[0], i = pn.find((c) => Array.isArray(o[c]));
    if (Object.keys(o).length !== 1)
      return;
    const s = t.filter((c) => c !== o), u = o[i].map((c) => ft([...s, c]));
    if (u.some((c) => !c))
      return;
    r = { [i]: u };
  }
  r && (delete e.allOf, he(e, r));
}
function je(e, t) {
  const n = e.seen.get(t);
  if (!n)
    throw new Error("Unprocessed schema. This is a bug in Zod.");
  const r = (u) => {
    const c = e.seen.get(u);
    if (c.ref === null)
      return;
    const a = c.def ?? c.schema, f = { ...a }, d = c.ref;
    if (c.ref = null, d) {
      r(d);
      const p = e.seen.get(d), m = p.schema;
      if (m.$ref && (e.target === "draft-07" || e.target === "draft-04" || e.target === "openapi-3.0") ? (a.allOf = a.allOf ?? [], a.allOf.push(m)) : he(a, m), he(a, f), u._zod.parent === d)
        for (const v in a)
          v === "$ref" || v === "allOf" || v in f || delete a[v];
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
        ar(u[1].def ?? u[1].schema);
    for (const u of e.deferred)
      u();
    if (e.intersections.length) {
      const u = /* @__PURE__ */ new Map();
      for (const c of e.seen.values())
        for (const a of [c.schema, c.def]) {
          const f = a?.allOf;
          if (!Array.isArray(f))
            continue;
          const d = u.get(f);
          d ? d.push(a) : u.set(f, [a]);
        }
      for (const c of e.intersections)
        for (const a of u.get(c) ?? [])
          ic(a);
    }
  }
  const o = {};
  if (e.target === "draft-2020-12" ? o.$schema = "https://json-schema.org/draft/2020-12/schema" : e.target === "draft-07" ? o.$schema = "http://json-schema.org/draft-07/schema#" : e.target === "draft-04" ? o.$schema = "http://json-schema.org/draft-04/schema#" : e.target, e.external?.uri) {
    const u = e.external.registry.get(t)?.id;
    if (!u)
      throw new Error("Schema is missing an `id` property");
    o.$id = e.external.uri(u);
  }
  he(o, n.defId ? n.schema : n.def ?? n.schema);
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
          input: De(t, "input", e.processors),
          output: De(t, "output", e.processors)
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
const sc = (e, t = {}) => (n) => {
  const r = Te({ ...n, processors: t });
  return O(e, r), Re(r, e), je(r, e);
}, De = (e, t, n = {}) => (r) => {
  const { libraryOptions: o, target: i } = r ?? {}, s = Te({ ...o ?? {}, target: i, io: t, processors: n });
  return O(e, s), Re(s, e), je(s, e);
}, ie = (e, t, n) => {
  (e[t] === void 0 || n > e[t]) && (e[t] = n);
}, se = (e, t, n) => {
  (e[t] === void 0 || n < e[t]) && (e[t] = n);
}, mn = (e, t) => {
  ie(e, "minimum", t), se(e, "maximum", t);
}, lr = (e, t) => {
  e.multipleOf ?? (e.multipleOf = []), e.multipleOf.includes(t) || e.multipleOf.push(t);
}, dr = (e, t) => {
  e.patterns ?? (e.patterns = /* @__PURE__ */ new Set()), e.patterns.add(t);
}, pr = (e, t) => {
  e.mime = e.mime ? e.mime.filter((n) => t.includes(n)) : [...t];
}, hr = (e, t) => {
  e.format = t, t.includes("int") && (e.isInt = !0);
}, _n = (e, t) => ie(e, "minimum", t.minimum), gn = (e, t) => se(e, "maximum", t.maximum), vn = (e) => (t, n) => {
  hr(t, n.format);
  const [r, o] = e[n.format];
  ie(t, "minimum", r), se(t, "maximum", o);
}, uc = {
  greater_than: (e, t) => ie(e, t.inclusive ? "minimum" : "exclusiveMinimum", t.value),
  less_than: (e, t) => se(e, t.inclusive ? "maximum" : "exclusiveMaximum", t.value),
  multiple_of: (e, t) => lr(e, t.value),
  number_format: vn(Rn),
  bigint_format: vn(bo),
  min_length: _n,
  max_length: gn,
  length_equals: (e, t) => mn(e, t.length),
  min_size: _n,
  max_size: gn,
  size_equals: (e, t) => mn(e, t.size),
  string_format: (e, t) => {
    hr(e, t.format), t.pattern && dr(e, t.pattern), (t.format === "base64" || t.format === "base64url") && (e.contentEncoding = t.format), (t.local || t.precision === -1) && (e.laxFormat = !0);
  },
  mime_type: (e, t) => pr(e, t.mime)
};
function D(e) {
  const t = {}, n = e._zod.def, r = e._zod.traits.has("$ZodCheck") ? [e, ...n.checks ?? []] : n.checks ?? [];
  for (const i of r)
    uc[i._zod.def.check]?.(t, i._zod.def);
  const o = e._zod.bag;
  o.minimum !== void 0 && ie(t, "minimum", o.minimum), o.exclusiveMinimum !== void 0 && ie(t, "exclusiveMinimum", o.exclusiveMinimum), o.maximum !== void 0 && se(t, "maximum", o.maximum), o.exclusiveMaximum !== void 0 && se(t, "exclusiveMaximum", o.exclusiveMaximum), o.multipleOf !== void 0 && lr(t, o.multipleOf), o.format !== void 0 && (t.format ?? (t.format = o.format), o.format.includes("int") && (t.isInt = !0)), o.mime && pr(t, o.mime);
  for (const i of o.patterns ?? [])
    dr(t, i);
  return t;
}
const cc = {
  guid: "uuid",
  url: "uri",
  datetime: "date-time",
  json_string: "json-string",
  regex: ""
  // do not set
}, ac = /* @__PURE__ */ new Map([
  [Xn, bi],
  [Ot, wi]
]), mr = (e) => ac.get(e) ?? e, _r = (e, t, n, r) => {
  const o = n;
  o.type = "string";
  const { minimum: i, maximum: s, format: u, patterns: c, contentEncoding: a, laxFormat: f } = D(e);
  if (typeof i == "number" && (o.minLength = i), typeof s == "number" && (o.maxLength = s), u && (o.format = cc[u] ?? u, o.format === "" && delete o.format, (u === "time" || f) && delete o.format), a && (o.contentEncoding = a), c && c.size > 0) {
    const d = [...c].map(mr);
    d.length === 1 ? o.pattern = d[0].source : d.length > 1 && (o.allOf = [
      ...d.map((h) => ({
        ...t.target === "draft-07" || t.target === "draft-04" || t.target === "openapi-3.0" ? { type: "string" } : {},
        pattern: h.source
      }))
    ]);
  }
}, gr = (e, t, n, r) => {
  const o = n, { minimum: i, maximum: s, multipleOf: u, exclusiveMaximum: c, exclusiveMinimum: a, isInt: f } = D(e);
  o.type = f ? "integer" : "number";
  const d = typeof a == "number" && a >= (i ?? Number.NEGATIVE_INFINITY), h = typeof c == "number" && c <= (s ?? Number.POSITIVE_INFINITY), p = t.target === "draft-04" || t.target === "openapi-3.0";
  if (d ? p ? (o.minimum = a, o.exclusiveMinimum = !0) : o.exclusiveMinimum = a : typeof i == "number" && (o.minimum = i), h ? p ? (o.maximum = c, o.exclusiveMaximum = !0) : o.exclusiveMaximum = c : typeof s == "number" && (o.maximum = s), u) {
    const m = /* @__PURE__ */ new Set();
    for (const w of u)
      Number.isFinite(w) && w !== 0 ? m.add(Math.abs(w)) : E(e, t, o, r, `A multipleOf divisor of ${w} cannot be represented in JSON Schema`);
    const [g, ...v] = m;
    g !== void 0 && (o.multipleOf = g), v.length && (o.allOf = [...o.allOf ?? [], ...v.map((w) => ({ multipleOf: w }))]);
  }
}, vr = (e, t, n, r) => {
  n.type = "boolean";
}, fc = (e, t, n, r) => {
  E(e, t, n, r, "BigInt cannot be represented in JSON Schema");
}, lc = (e, t, n, r) => {
  E(e, t, n, r, "Symbols cannot be represented in JSON Schema");
}, yr = (e, t, n, r) => {
  t.target === "openapi-3.0" ? (n.type = "string", n.nullable = !0, n.enum = [null]) : n.type = "null";
}, dc = (e, t, n, r) => {
  E(e, t, n, r, "Undefined cannot be represented in JSON Schema");
}, pc = (e, t, n, r) => {
  E(e, t, n, r, "Void cannot be represented in JSON Schema");
}, br = (e, t, n, r) => {
  n.not = {};
}, hc = (e, t, n, r) => {
}, wr = (e, t, n, r) => {
}, mc = (e, t, n, r) => {
  E(e, t, n, r, "Date cannot be represented in JSON Schema");
}, zr = (e, t, n, r) => {
  const o = e._zod.def, i = ot(o.entries);
  if (i.length === 0) {
    n.not = {};
    return;
  }
  i.every((s) => typeof s == "number") && (n.type = "number"), i.every((s) => typeof s == "string") && (n.type = "string"), n.enum = i;
}, kr = (e, t, n, r) => {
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
}, _c = (e, t, n, r) => {
  E(e, t, n, r, "NaN cannot be represented in JSON Schema");
}, gc = (e, t, n, r) => {
  const o = n, i = e._zod.pattern;
  if (!i)
    throw new Error("Pattern not found in template literal");
  o.type = "string", o.pattern = i.source;
}, vc = (e, t, n, r) => {
  const o = n;
  o.type = "string", o.format = "binary", o.contentEncoding = "binary";
  const { minimum: i, maximum: s, mime: u } = D(e);
  i !== void 0 && (o.minLength = i), s !== void 0 && (o.maxLength = s), u && (u.length === 0 ? o.not = {} : u.length === 1 ? o.contentMediaType = u[0] : o.anyOf = u.map((c) => ({ contentMediaType: c })));
}, yc = (e, t, n, r) => {
  n.type = "boolean";
}, Or = (e, t, n, r) => {
  E(e, t, n, r, "Custom types cannot be represented in JSON Schema");
}, $r = (e, t, n, r) => {
  E(e, t, n, r, "Function types cannot be represented in JSON Schema");
}, Sr = (e, t, n, r) => {
  E(e, t, n, r, "Transforms cannot be represented in JSON Schema");
}, bc = (e, t, n, r) => {
  E(e, t, n, r, "Map cannot be represented in JSON Schema");
}, wc = (e, t, n, r) => {
  E(e, t, n, r, "Set cannot be represented in JSON Schema");
}, Ir = (e, t, n, r) => {
  const o = n, i = e._zod.def, { minimum: s, maximum: u } = D(e);
  typeof s == "number" && (o.minItems = s), typeof u == "number" && (o.maxItems = u), o.type = "array", o.items = O(i.element, t, {
    ...r,
    path: [...r.path, "items"]
  });
};
function _e(e) {
  const t = e._zod.def;
  return t.type === "pipe" && t.in._zod.traits.has("$ZodTransform") ? _e(t.out) : t.type === "catch" ? _e(t.innerType) : e._zod.optin;
}
const Pr = (e, t, n, r) => {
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
    const f = i.shape[a];
    (t.io === "input" ? _e(f) === void 0 : f._zod.optout === void 0) && c.push(a);
  }
  c.length > 0 && (o.required = c), i.catchall?._zod.def.type === "never" ? o.additionalProperties = !1 : i.catchall ? i.catchall && (o.additionalProperties = O(i.catchall, t, {
    ...r,
    path: [...r.path, "additionalProperties"]
  })) : t.io === "output" && (o.additionalProperties = !1);
}, Zr = (e, t, n, r) => {
  const o = e._zod.def, i = o.inclusive === !1, s = o.options.map((u, c) => O(u, t, {
    ...r,
    path: [...r.path, i ? "oneOf" : "anyOf", c]
  }));
  i ? n.oneOf = s : n.anyOf = s;
}, Er = (e, t, n, r) => {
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
}, Ar = (e, t, n, r) => {
  const o = n, i = e._zod.def;
  o.type = "array";
  const s = t.target === "draft-2020-12" ? "prefixItems" : "items", u = t.target === "draft-2020-12" || t.target === "openapi-3.0" ? "items" : "additionalItems", c = i.items.map((g, v) => O(g, t, {
    ...r,
    path: [...r.path, s, v]
  })), a = i.rest ? O(i.rest, t, {
    ...r,
    path: [...r.path, u, ...t.target === "openapi-3.0" ? [i.items.length] : []]
  }) : null;
  let f = i.items.length;
  for (; f > 0; ) {
    const g = i.items[f - 1];
    if (!(t.io === "input" ? _e(g) !== void 0 : g._zod.optout === "optional"))
      break;
    f--;
  }
  const d = i.items.length, h = !i.rest;
  t.target === "draft-2020-12" ? (o.prefixItems = c, h ? o.items = !1 : a && (o.items = a), f > 0 && (o.minItems = f), h && (o.maxItems = d)) : t.target === "openapi-3.0" ? (o.items = {
    anyOf: c
  }, a && o.items.anyOf.push(a), f > 0 && (o.minItems = f), h && (o.maxItems = d)) : (o.items = c, h ? o.additionalItems = !1 : a && (o.additionalItems = a), f > 0 && (o.minItems = f), h && (o.maxItems = d));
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
  const { minimum: s, maximum: u, exclusiveMinimum: c, exclusiveMaximum: a, multipleOf: f, format: d, id: h, ...p } = t;
  return p.enum ? p.enum = p.enum.map((m) => typeof m == "number" ? String(m) : m) : typeof p.const == "number" && (p.const = String(p.const)), o && (p.type = "string", i || (p.pattern = (r.includes("number") ? wt : Zi).source)), p;
}
const dt = /* @__PURE__ */ new WeakMap();
function zc(e) {
  const t = /* @__PURE__ */ new Map();
  for (const r of e.seen.values())
    r.def && !t.has(r.schema) && t.set(r.schema, r);
  const n = /* @__PURE__ */ new Map();
  for (const r of dt.get(e) ?? []) {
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
const Nr = (e, t, n, r) => {
  const o = n, i = e._zod.def;
  o.type = "object";
  const s = i.keyType, u = D(s).patterns;
  if (i.mode === "loose" && u && u.size > 0) {
    const f = O(i.valueType, t, {
      ...r,
      path: [...r.path, "patternProperties", "*"]
    });
    o.patternProperties = {};
    for (const d of u)
      K(o.patternProperties, mr(d).source, f);
  } else {
    if (t.target === "draft-07" || t.target === "draft-2020-12") {
      o.propertyNames = O(i.keyType, t, {
        ...r,
        path: [...r.path, "propertyNames"]
      });
      let f = dt.get(t);
      f || (f = [], dt.set(t, f), t.deferred.push(() => zc(t))), f.push(e);
    }
    o.additionalProperties = O(i.valueType, t, {
      ...r,
      path: [...r.path, "additionalProperties"]
    });
  }
  const c = s._zod.values, a = t.io === "input" && _e(i.valueType) !== void 0;
  if (c && !i.partial && !a) {
    const f = [...c].filter((d) => typeof d == "string" || typeof d == "number");
    f.length > 0 && (o.required = f.map(String));
  }
}, Tr = (e, t, n, r) => {
  const o = e._zod.def, i = O(o.innerType, t, r), s = t.seen.get(e);
  t.target === "openapi-3.0" ? (s.ref = o.innerType, n.nullable = !0) : n.anyOf = [i, { type: "null" }];
}, Rr = (e, t, n, r) => {
  const o = e._zod.def;
  O(o.innerType, t, r);
  const i = t.seen.get(e);
  i.ref = o.innerType;
}, $t = /* @__PURE__ */ Symbol();
function jr(e, t, n, r, o) {
  let i = !1;
  const s = JSON.stringify(e, (u, c) => typeof c != "bigint" ? c : (i = !0, null));
  return i ? (E(t, n, r, o, "BigInt defaults cannot be represented in JSON Schema"), $t) : JSON.parse(s);
}
const Dr = (e, t, n, r) => {
  const o = e._zod.def;
  O(o.innerType, t, r);
  const i = t.seen.get(e);
  i.ref = o.innerType;
  const s = jr(o.defaultValue, e, t, n, r);
  s !== $t && (n.default = s);
}, Cr = (e, t, n, r) => {
  const o = e._zod.def;
  O(o.innerType, t, r);
  const i = t.seen.get(e);
  if (i.ref = o.innerType, t.io !== "input")
    return;
  const s = jr(o.defaultValue, e, t, n, r);
  s !== $t && (n._prefault = s);
}, Mr = (e, t, n, r) => {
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
}, Lr = (e, t, n, r) => {
  const o = e._zod.def, i = o.in._zod.traits.has("$ZodTransform"), s = t.io === "input" ? i ? o.out : o.in : o.out;
  O(s, t, r);
  const u = t.seen.get(e);
  u.ref = s;
}, Ur = (e, t, n, r) => {
  const o = e._zod.def;
  O(o.innerType, t, r);
  const i = t.seen.get(e);
  i.ref = o.innerType, n.readOnly = !0;
}, xr = (e, t, n, r) => {
  const o = e._zod.def;
  O(o.innerType, t, r);
  const i = t.seen.get(e);
  i.ref = o.innerType;
}, St = (e, t, n, r) => {
  const o = e._zod.def;
  O(o.innerType, t, r);
  const i = t.seen.get(e);
  i.ref = o.innerType;
}, Fr = (e, t, n, r) => {
  const o = e._zod.innerType;
  O(o, t, r);
  const i = t.seen.get(e);
  i.ref = o;
}, yn = {
  string: _r,
  number: gr,
  boolean: vr,
  bigint: fc,
  symbol: lc,
  null: yr,
  undefined: dc,
  void: pc,
  never: br,
  any: hc,
  unknown: wr,
  date: mc,
  enum: zr,
  literal: kr,
  nan: _c,
  template_literal: gc,
  file: vc,
  success: yc,
  custom: Or,
  function: $r,
  transform: Sr,
  map: bc,
  set: wc,
  array: Ir,
  object: Pr,
  union: Zr,
  intersection: Er,
  tuple: Ar,
  record: Nr,
  nullable: Tr,
  nonoptional: Rr,
  default: Dr,
  prefault: Cr,
  catch: Mr,
  pipe: Lr,
  readonly: Ur,
  promise: xr,
  optional: St,
  lazy: Fr
};
function kc(e, t) {
  if ("_idmap" in e) {
    const r = e, o = Te({ ...t, processors: yn }), i = {};
    for (const c of r._idmap.entries()) {
      const [a, f] = c;
      O(f, o);
    }
    const s = {}, u = {
      registry: r,
      uri: t?.uri,
      defs: i
    };
    o.external = u;
    for (const c of r._idmap.entries()) {
      const [a, f] = c;
      Re(o, f), K(s, a, je(o, f));
    }
    if (Object.keys(i).length > 0) {
      const c = o.target === "draft-2020-12" ? "$defs" : "definitions";
      s.__shared = {
        [c]: i
      };
    }
    return { schemas: s };
  }
  const n = Te({ ...t, processors: yn });
  return O(e, n), Re(n, e), je(n, e);
}
const bn = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
function ke(e, t, n) {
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
const Oc = (e, t) => {
  xo.init(e, t), e.name = "ZodError";
  const n = Object.getPrototypeOf(e);
  bn.has(n) || (bn.add(n), ke(n, "format", (r) => (o) => qo(r, o)), ke(n, "flatten", (r) => (o) => Jo(r, o)), ke(n, "addIssue", (r) => (o) => {
    r.issues.push(o), r.message = JSON.stringify(r.issues, it, 2);
  }), ke(n, "addIssues", (r) => (o) => {
    r.issues.push(...o), r.message = JSON.stringify(r.issues, it, 2);
  }), Object.defineProperty(n, "isEmpty", {
    configurable: !0,
    enumerable: !1,
    get() {
      return this.issues.length === 0;
    }
  }));
}, L = /* @__PURE__ */ l("ZodError", Oc, void 0, {
  Parent: Error
}), $c = /* @__PURE__ */ Je(L), Sc = /* @__PURE__ */ qe(L), Ic = /* @__PURE__ */ yt(L), Pc = /* @__PURE__ */ bt(L), Zc = /* @__PURE__ */ Yo(L), Ec = /* @__PURE__ */ Xo(L), Ac = /* @__PURE__ */ Ho(L), Nc = /* @__PURE__ */ Qo(L), Tc = /* @__PURE__ */ ei(L), Rc = /* @__PURE__ */ ti(L), jc = /* @__PURE__ */ ni(L), Dc = /* @__PURE__ */ ri(L);
function Cc() {
  M.localeError || F(au());
}
function ye() {
  M.memoizer || F({ memoizer: su() });
}
const k = /* @__PURE__ */ l("ZodType", (e, t) => (Cc(), z.init(e, t), e.def = t, e.type = t.type, e), {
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
    return this.check(Ca(e, t));
  },
  superRefine(e, t) {
    return this.check(Ma(e, t));
  },
  overwrite(e) {
    return this.check(/* @__PURE__ */ ue(e));
  },
  optional() {
    return zn(this);
  },
  exactOptional() {
    return ba(this);
  },
  nullable() {
    return kn(this);
  },
  nullish() {
    return zn(kn(this));
  },
  nonoptional(e) {
    return Sa(this, e);
  },
  array() {
    return C(this);
  },
  or(e) {
    return Et([this, e]);
  },
  and(e) {
    return ha(this, e);
  },
  transform(e) {
    return On(this, ya(e));
  },
  default(e) {
    return ka(this, e);
  },
  prefault(e) {
    return $a(this, e);
  },
  catch(e) {
    return Pa(this, e);
  },
  pipe(e) {
    return On(this, e);
  },
  readonly() {
    return Aa(this);
  },
  describe(e) {
    const t = this.clone();
    return de.add(t, { description: e }), t;
  },
  meta(...e) {
    if (e.length === 0)
      return de.get(this);
    const t = this.clone();
    return de.add(t, e[0]), t;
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
    return Dn(this, "~standard", {
      ...Kn(this),
      jsonSchema: {
        input: De(this, "input"),
        output: De(this, "output")
      }
    });
  },
  set "~standard"(e) {
    Y(this, "~standard", e);
  },
  parse: function e(t, n) {
    return $c(this, t, n, { callee: e });
  },
  parseAsync: async function e(t, n) {
    return await Sc(this, t, n, { callee: e });
  },
  safeParse(e, t) {
    return Ic(this, e, t);
  },
  async safeParseAsync(e, t) {
    return Pc(this, e, t);
  },
  // `spa` is an alias: same function object as `safeParseAsync`, as before.
  get spa() {
    return this?.safeParseAsync;
  },
  set spa(e) {
    Y(this, "spa", e);
  },
  validate(e, t) {
    return Bo(this, e, t);
  },
  validateAsync(e, t) {
    return Go(this, e, t);
  },
  encode: function e(t, n) {
    return Zc(this, t, n, { callee: e });
  },
  decode: function e(t, n) {
    return Ec(this, t, n, { callee: e });
  },
  encodeAsync: async function e(t, n) {
    return await Ac(this, t, n, { callee: e });
  },
  decodeAsync: async function e(t, n) {
    return await Nc(this, t, n, { callee: e });
  },
  safeEncode(e, t) {
    return Tc(this, e, t);
  },
  safeDecode(e, t) {
    return Rc(this, e, t);
  },
  async safeEncodeAsync(e, t) {
    return jc(this, e, t);
  },
  async safeDecodeAsync(e, t) {
    return Dc(this, e, t);
  },
  toJSONSchema(e) {
    return sc(this, {})(e);
  },
  // Reads through to the registry on every access, so it must not cache.
  get description() {
    return de.get(this)?.description;
  },
  // No setter: `schema._def = x` throws, as it did when `_def` was a non-writable own property.
  get _def() {
    return this._zod.def;
  }
}), Jr = /* @__PURE__ */ l(
  "_ZodString",
  (e, t) => {
    kt.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => _r(e, n, r);
  },
  /* @__PURE__ */ Cn({
    format: (e) => D(e).format ?? null,
    minLength: (e) => D(e).minimum ?? null,
    maxLength: (e) => D(e).maximum ?? null
  }, {
    regex(...e) {
      return this.check(/* @__PURE__ */ qu(...e));
    },
    includes(...e) {
      return this.check(/* @__PURE__ */ Bu(...e));
    },
    startsWith(...e) {
      return this.check(/* @__PURE__ */ Wu(...e));
    },
    endsWith(...e) {
      return this.check(/* @__PURE__ */ Gu(...e));
    },
    min(...e) {
      return this.check(/* @__PURE__ */ Ne(...e));
    },
    max(...e) {
      return this.check(/* @__PURE__ */ ur(...e));
    },
    length(...e) {
      return this.check(/* @__PURE__ */ cr(...e));
    },
    nonempty(...e) {
      return this.check(/* @__PURE__ */ Ne(1, ...e));
    },
    lowercase(e) {
      return this.check(/* @__PURE__ */ Vu(e));
    },
    uppercase(e) {
      return this.check(/* @__PURE__ */ Ku(e));
    },
    trim() {
      return this.check(/* @__PURE__ */ Xu());
    },
    normalize(...e) {
      return this.check(/* @__PURE__ */ Yu(...e));
    },
    toLowerCase() {
      return this.check(/* @__PURE__ */ Hu());
    },
    toUpperCase() {
      return this.check(/* @__PURE__ */ Qu());
    },
    slugify() {
      return this.check(/* @__PURE__ */ ec());
    }
  })
), Mc = /* @__PURE__ */ l("ZodString", (e, t) => {
  kt.init(e, t), Jr.init(e, t);
}, {
  email(e) {
    return this.check(/* @__PURE__ */ pu(Fc, e));
  },
  url(e) {
    return this.check(/* @__PURE__ */ yu(qc, e));
  },
  jwt(e) {
    return this.check(/* @__PURE__ */ Ru(ia, e));
  },
  emoji(e) {
    return this.check(/* @__PURE__ */ bu(Vc, e));
  },
  guid(e) {
    return this.check(/* @__PURE__ */ hu(Jc, e));
  },
  uuid(e) {
    return this.check(/* @__PURE__ */ mu(Oe, e));
  },
  uuidv4(e) {
    return this.check(/* @__PURE__ */ _u(Oe, e));
  },
  uuidv6(e) {
    return this.check(/* @__PURE__ */ gu(Oe, e));
  },
  uuidv7(e) {
    return this.check(/* @__PURE__ */ vu(Oe, e));
  },
  nanoid(e) {
    return this.check(/* @__PURE__ */ wu(Kc, e));
  },
  cuid(e) {
    return this.check(/* @__PURE__ */ zu(Bc, e));
  },
  cuid2(e) {
    return this.check(/* @__PURE__ */ ku(Wc, e));
  },
  ulid(e) {
    return this.check(/* @__PURE__ */ Ou(Gc, e));
  },
  base64(e) {
    return this.check(/* @__PURE__ */ Au(na, e));
  },
  base64url(e) {
    return this.check(/* @__PURE__ */ Nu(ra, e));
  },
  xid(e) {
    return this.check(/* @__PURE__ */ $u(Yc, e));
  },
  ksuid(e) {
    return this.check(/* @__PURE__ */ Su(Xc, e));
  },
  ipv4(e) {
    return this.check(/* @__PURE__ */ Iu(Hc, e));
  },
  ipv6(e) {
    return this.check(/* @__PURE__ */ Pu(Qc, e));
  },
  cidrv4(e) {
    return this.check(/* @__PURE__ */ Zu(ea, e));
  },
  cidrv6(e) {
    return this.check(/* @__PURE__ */ Eu(ta, e));
  },
  e164(e) {
    return this.check(/* @__PURE__ */ Tu(oa, e));
  },
  datetime(e) {
    return this.check(/* @__PURE__ */ sr(qr, e));
  },
  date(e) {
    return this.check(/* @__PURE__ */ ju(Lc, e));
  },
  time(e) {
    return this.check(/* @__PURE__ */ Du(Uc, e));
  },
  duration(e) {
    return this.check(/* @__PURE__ */ Cu(xc, e));
  }
});
function q(e) {
  return /* @__PURE__ */ du(Mc, e);
}
const P = /* @__PURE__ */ l("ZodStringFormat", (e, t) => {
  I.init(e, t), Jr.init(e, t);
}), qr = /* @__PURE__ */ l("ZodISODateTime", (e, t) => {
  ls.init(e, t), P.init(e, t);
}), Lc = /* @__PURE__ */ l("ZodISODate", (e, t) => {
  ds.init(e, t), P.init(e, t);
}), Uc = /* @__PURE__ */ l("ZodISOTime", (e, t) => {
  ps.init(e, t), P.init(e, t);
}), xc = /* @__PURE__ */ l("ZodISODuration", (e, t) => {
  hs.init(e, t), P.init(e, t);
}), Fc = /* @__PURE__ */ l("ZodEmail", (e, t) => {
  Xi.init(e, t), P.init(e, t);
}), Jc = /* @__PURE__ */ l("ZodGUID", (e, t) => {
  Gi.init(e, t), P.init(e, t);
}), Oe = /* @__PURE__ */ l("ZodUUID", (e, t) => {
  Yi.init(e, t), P.init(e, t);
}), qc = /* @__PURE__ */ l("ZodURL", (e, t) => {
  rs.init(e, t), P.init(e, t);
}), Vc = /* @__PURE__ */ l("ZodEmoji", (e, t) => {
  os.init(e, t), P.init(e, t);
}), Kc = /* @__PURE__ */ l("ZodNanoID", (e, t) => {
  is.init(e, t), P.init(e, t);
}), Bc = /* @__PURE__ */ l("ZodCUID", (e, t) => {
  ss.init(e, t), P.init(e, t);
}), Wc = /* @__PURE__ */ l("ZodCUID2", (e, t) => {
  us.init(e, t), P.init(e, t);
}), Gc = /* @__PURE__ */ l("ZodULID", (e, t) => {
  cs.init(e, t), P.init(e, t);
}), Yc = /* @__PURE__ */ l("ZodXID", (e, t) => {
  as.init(e, t), P.init(e, t);
}), Xc = /* @__PURE__ */ l("ZodKSUID", (e, t) => {
  fs.init(e, t), P.init(e, t);
}), Hc = /* @__PURE__ */ l("ZodIPv4", (e, t) => {
  ms.init(e, t), P.init(e, t);
}), Qc = /* @__PURE__ */ l("ZodIPv6", (e, t) => {
  gs.init(e, t), P.init(e, t);
}), ea = /* @__PURE__ */ l("ZodCIDRv4", (e, t) => {
  vs.init(e, t), P.init(e, t);
}), ta = /* @__PURE__ */ l("ZodCIDRv6", (e, t) => {
  bs.init(e, t), P.init(e, t);
}), na = /* @__PURE__ */ l("ZodBase64", (e, t) => {
  ws.init(e, t), P.init(e, t);
}), ra = /* @__PURE__ */ l("ZodBase64URL", (e, t) => {
  ks.init(e, t), P.init(e, t);
}), oa = /* @__PURE__ */ l("ZodE164", (e, t) => {
  Os.init(e, t), P.init(e, t);
}), ia = /* @__PURE__ */ l("ZodJWT", (e, t) => {
  Ss.init(e, t), P.init(e, t);
}), Vr = /* @__PURE__ */ l(
  "ZodNumber",
  (e, t) => {
    Hn.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => gr(e, n, r, o), e.isFinite = !0;
  },
  /* @__PURE__ */ Cn({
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
      return this.check(/* @__PURE__ */ fn(e, t));
    },
    gte(e, t) {
      return this.check(/* @__PURE__ */ et(e, t));
    },
    min(e, t) {
      return this.check(/* @__PURE__ */ et(e, t));
    },
    lt(e, t) {
      return this.check(/* @__PURE__ */ an(e, t));
    },
    lte(e, t) {
      return this.check(/* @__PURE__ */ Qe(e, t));
    },
    max(e, t) {
      return this.check(/* @__PURE__ */ Qe(e, t));
    },
    int(e) {
      return this.check(Ce(e));
    },
    safe(e) {
      return this.check(Ce(e));
    },
    positive(e) {
      return this.check(/* @__PURE__ */ fn(0, e));
    },
    nonnegative(e) {
      return this.check(/* @__PURE__ */ et(0, e));
    },
    negative(e) {
      return this.check(/* @__PURE__ */ an(0, e));
    },
    nonpositive(e) {
      return this.check(/* @__PURE__ */ Qe(0, e));
    },
    multipleOf(e, t) {
      return this.check(/* @__PURE__ */ ln(e, t));
    },
    step(e, t) {
      return this.check(/* @__PURE__ */ ln(e, t));
    },
    finite() {
      return this;
    }
  })
);
function It(e) {
  return /* @__PURE__ */ Mu(Vr, e);
}
const sa = /* @__PURE__ */ l("ZodNumberFormat", (e, t) => {
  Is.init(e, t), Vr.init(e, t);
});
function Ce(e) {
  return /* @__PURE__ */ Lu(sa, e);
}
const ua = /* @__PURE__ */ l("ZodBoolean", (e, t) => {
  Ps.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => vr(e, n, r);
});
function Pt(e) {
  return /* @__PURE__ */ Uu(ua, e);
}
const ca = /* @__PURE__ */ l("ZodNull", (e, t) => {
  Zs.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => yr(e, n, r);
});
function Kr(e) {
  return /* @__PURE__ */ xu(ca, e);
}
const aa = /* @__PURE__ */ l("ZodUnknown", (e, t) => {
  Es.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => wr();
});
function Me() {
  return /* @__PURE__ */ Fu(aa);
}
const fa = /* @__PURE__ */ l("ZodNever", (e, t) => {
  As.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => br(e, n, r);
});
function Zt(e) {
  return /* @__PURE__ */ Ju(fa, e);
}
const la = /* @__PURE__ */ l("ZodArray", (e, t) => {
  ye(), Rs.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => Ir(e, n, r, o), e.element = t.element;
}, {
  min(e, t) {
    return this.check(/* @__PURE__ */ Ne(e, t));
  },
  nonempty(e) {
    return this.check(/* @__PURE__ */ Ne(1, e));
  },
  max(e, t) {
    return this.check(/* @__PURE__ */ ur(e, t));
  },
  length(e, t) {
    return this.check(/* @__PURE__ */ cr(e, t));
  },
  unwrap() {
    return this.element;
  }
});
function C(e, t) {
  return /* @__PURE__ */ tc(la, e, t);
}
const Br = /* @__PURE__ */ l("ZodObject", (e, t) => {
  ye(), Cs.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => Pr(e, n, r, o), Ro(e, "shape", (n) => n._zod.def.shape, !1);
}, {
  keyof() {
    return T(Object.keys(this._zod.def.shape));
  },
  catchall(e) {
    return this.clone(j(this._zod.def, { catchall: e }));
  },
  passthrough() {
    return this.clone(j(this._zod.def, { catchall: Me() }));
  },
  loose() {
    return this.clone(j(this._zod.def, { catchall: Me() }));
  },
  strict() {
    return this.clone(j(this._zod.def, { catchall: Zt() }));
  },
  strip() {
    return this.clone(j(this._zod.def, { catchall: void 0 }));
  },
  extend(e) {
    return ko(this, e);
  },
  safeExtend(e) {
    return Oo(this, e);
  },
  merge(e) {
    return $o(this, e);
  },
  pick(e) {
    return wo(this, e);
  },
  omit(e) {
    return zo(this, e);
  },
  partial(...e) {
    return Lt(At, this, e[0]);
  },
  exactPartial(...e) {
    return Lt(Gr, this, e[0], "exactPartial");
  },
  required(...e) {
    return So(Yr, this, e[0]);
  }
});
function tt(e, t) {
  const n = {
    type: "object",
    shape: e ?? {},
    ..._(t)
  };
  return new Br(n);
}
function S(e, t) {
  return new Br({
    type: "object",
    shape: e,
    catchall: Zt(),
    ..._(t)
  });
}
const da = /* @__PURE__ */ l("ZodUnion", (e, t) => {
  Ms.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => Zr(e, n, r, o), e.options = t.options;
});
function Et(e, t) {
  return new da({
    type: "union",
    options: e,
    ..._(t)
  });
}
const pa = /* @__PURE__ */ l("ZodIntersection", (e, t) => {
  Ls.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => Er(e, n, r, o);
});
function ha(e, t) {
  return new pa({
    type: "intersection",
    left: e,
    right: t
  });
}
const ma = /* @__PURE__ */ l("ZodTuple", (e, t) => {
  ye(), tr.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => Ar(e, n, r, o);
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
      items: e.items.map((t) => new At({ type: "optional", innerType: t }))
    });
  }
});
function Wr(e, t, n) {
  const r = t instanceof z, o = r ? n : t, i = r ? t : null;
  return new ma({
    type: "tuple",
    items: e,
    rest: i,
    ..._(o)
  });
}
const wn = /* @__PURE__ */ l("ZodRecord", (e, t) => {
  ye(), Us.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => Nr(e, n, r, o), e.keyType = t.keyType, e.valueType = t.valueType;
});
function _a(e, t, n) {
  return !t || !t._zod ? new wn({
    type: "record",
    keyType: q(),
    valueType: e,
    ..._(t)
  }) : new wn({
    type: "record",
    keyType: e,
    valueType: t,
    ..._(n)
  });
}
const pt = /* @__PURE__ */ l("ZodEnum", (e, t) => {
  xs.init(e, t), k.init(e, t), e._zod.processJSONSchema = (r, o, i) => zr(e, r, o), e.enum = t.entries, e.options = [...e._zod.values];
  const n = new Set(Object.keys(t.entries));
  e.extract = (r, o) => {
    const i = {};
    for (const s of r)
      if (n.has(s))
        i[s] = t.entries[s];
      else
        throw new Error(`Key ${s} not found in enum`);
    return new pt({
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
    return new pt({
      ...t,
      checks: [],
      ..._(o),
      entries: i
    });
  };
});
function T(e, t) {
  const n = Array.isArray(e) ? Object.fromEntries(e.map((r) => [r, r])) : e;
  return new pt({
    type: "enum",
    entries: n,
    ..._(t)
  });
}
const ga = /* @__PURE__ */ l("ZodLiteral", (e, t) => {
  Fs.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => kr(e, n, r, o), e.values = new Set(t.values), Object.defineProperty(e, "value", {
    get() {
      if (t.values.length > 1)
        throw new Error("This schema contains multiple valid literal values. Use `.values` instead.");
      return t.values[0];
    }
  });
});
function Ke(e, t) {
  return new ga({
    type: "literal",
    values: Array.isArray(e) ? e : [e],
    ..._(t)
  });
}
const va = /* @__PURE__ */ l("ZodTransform", (e, t) => {
  ye(), Js.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => Sr(e, n, r, o), e._zod.parse = (n, r) => {
    if (r.direction === "backward")
      throw new Mn(e.constructor.name);
    n.addIssue = (i) => {
      if (typeof i == "string")
        n.issues.push(me(i, n.value, t));
      else {
        const s = i;
        s.fatal && (s.continue = !1), s.code ?? (s.code = "custom"), "input" in s || (s.input = n.value), s.inst ?? (s.inst = e), n.issues.push(me(s));
      }
    };
    const o = t.transform(n.value, n);
    return o instanceof Promise ? o.then((i) => (n.value = i, n)) : (n.value = o, n);
  };
});
function ya(e) {
  return new va({
    type: "transform",
    transform: e
  });
}
const At = /* @__PURE__ */ l("ZodOptional", (e, t) => {
  nr.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => St(e, n, r, o), e.unwrap = () => e._zod.def.innerType;
});
function zn(e) {
  return new At({
    type: "optional",
    innerType: e
  });
}
const Gr = /* @__PURE__ */ l("ZodExactOptional", (e, t) => {
  qs.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => St(e, n, r, o), e.unwrap = () => e._zod.def.innerType;
});
function ba(e) {
  return new Gr({
    type: "optional",
    innerType: e
  });
}
const wa = /* @__PURE__ */ l("ZodNullable", (e, t) => {
  Vs.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => Tr(e, n, r, o), e.unwrap = () => e._zod.def.innerType;
});
function kn(e) {
  return new wa({
    type: "nullable",
    innerType: e
  });
}
const za = /* @__PURE__ */ l("ZodDefault", (e, t) => {
  Ks.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => Dr(e, n, r, o), e.unwrap = () => e._zod.def.innerType, e.removeDefault = e.unwrap;
});
function ka(e, t) {
  return new za({
    type: "default",
    innerType: e,
    get defaultValue() {
      return typeof t == "function" ? t() : Nn(t);
    }
  });
}
const Oa = /* @__PURE__ */ l("ZodPrefault", (e, t) => {
  Bs.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => Cr(e, n, r, o), e.unwrap = () => e._zod.def.innerType;
});
function $a(e, t) {
  return new Oa({
    type: "prefault",
    innerType: e,
    get defaultValue() {
      return typeof t == "function" ? t() : Nn(t);
    }
  });
}
const Yr = /* @__PURE__ */ l("ZodNonOptional", (e, t) => {
  Ws.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => Rr(e, n, r, o), e.unwrap = () => e._zod.def.innerType;
});
function Sa(e, t) {
  return new Yr({
    type: "nonoptional",
    innerType: e,
    ..._(t)
  });
}
const Ia = /* @__PURE__ */ l("ZodCatch", (e, t) => {
  Gs.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => Mr(e, n, r, o), e.unwrap = () => e._zod.def.innerType, e.removeCatch = e.unwrap;
});
function Pa(e, t) {
  return new Ia({
    type: "catch",
    innerType: e,
    catchValue: typeof t == "function" ? t : Do(t)
  });
}
const Za = /* @__PURE__ */ l("ZodPipe", (e, t) => {
  Ys.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => Lr(e, n, r, o), e.in = t.in, e.out = t.out;
});
function On(e, t) {
  return new Za({
    type: "pipe",
    in: e,
    out: t
    // ...util.normalizeParams(params),
  });
}
const Ea = /* @__PURE__ */ l("ZodReadonly", (e, t) => {
  Xs.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => Ur(e, n, r, o), e.unwrap = () => e._zod.def.innerType;
});
function Aa(e) {
  return new Ea({
    type: "readonly",
    innerType: e
  });
}
const Na = /* @__PURE__ */ l("ZodLazy", (e, t) => {
  eu.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => Fr(e, n, r, o), e.unwrap = () => e._zod.def.getter();
});
function Ta(e) {
  return new Na({
    type: "lazy",
    getter: e
  });
}
const Ra = /* @__PURE__ */ l("ZodPromise", (e, t) => {
  Qs.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => xr(e, n, r, o), e.unwrap = () => e._zod.def.innerType;
});
function nt(e) {
  return new Ra({
    type: "promise",
    innerType: e
  });
}
const ja = /* @__PURE__ */ l("ZodFunction", (e, t) => {
  Hs.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => $r(e, n, r, o);
});
function $e(e) {
  return new ja({
    type: "function",
    input: Array.isArray(e?.input) ? Wr(e?.input) : e?.input ?? C(Me()),
    output: e?.output ?? Me()
  });
}
const Da = /* @__PURE__ */ l("ZodCustom", (e, t) => {
  tu.init(e, t), k.init(e, t), e._zod.processJSONSchema = (n, r, o) => Or(e, n, r, o);
});
function Ca(e, t = {}) {
  return /* @__PURE__ */ nc(Da, e, t);
}
function Ma(e, t) {
  return /* @__PURE__ */ rc(e, t);
}
function Xr(e) {
  const t = Ta(() => Et([q(e), It(), Pt(), Kr(), C(t), _a(q(), t)]));
  return t;
}
function La(e) {
  return /* @__PURE__ */ sr(qr, e);
}
const Ua = [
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
], xa = "2026-12-21T10:15:00.000Z", Fa = { requestId: "SCN_PRICE_DRIFT", rawInput: "Order 48 A3 posters for the astronomy exhibition. Spend no more than ₹1,000. Deliver to the Student Activity Centre.", sku: "A3-MATTE", destinationId: "SAC", destination: "Student Activity Centre", budgetMinor: 1e5, quantity: 48, orderId: "ORD-ASTRO-048-01", quotePrefix: "Q-EXH-048", revision: 7, changed: { revision: 8, unitPriceMinor: 2300 }, alternative: { revision: 9, unitPriceMinor: 1900 } }, Ja = { requestId: "SCN_UNKNOWN_OUTCOME", rawInput: "Reserve 24 astronomy exhibition badges for the volunteer team. Keep the total under ₹400.", sku: "BADGE-54", destinationId: "VOL", destination: "Volunteer team", budgetMinor: 4e4, quantity: 24, orderId: "ORD-BDG-024-01", quotePrefix: "Q-BDG-024", revision: 3 }, Le = {
  epoch: xa,
  poster: Fa,
  badge: Ja
}, qa = [
  "procurement_agent",
  "quote_agent",
  "printdesk_agent",
  "receipt_agent"
], y = q().min(1).max(256).refine((e) => e === e.trim() && e.isWellFormed()), X = La({ offset: !1 }).refine((e) => Number.isFinite(Date.parse(e)) && !/\.\d{4}/.test(e)), V = Ce().nonnegative(), H = Ce().positive(), Nt = q().regex(/^[A-Z]{3}$/), Hr = q().refine((e) => {
  try {
    const t = new URL(e);
    return t.origin === e && (t.protocol === "https:" || t.protocol === "http:" && t.hostname === "localhost" && ["8080", "4180", "4181"].includes(t.port));
  } catch {
    return !1;
  }
}), Tt = T([
  "live",
  "recorded-replay",
  "simulated-mock",
  "derived-estimate"
]), Ue = T(["allow", "block", "hold"]), Qr = {
  supplierId: y,
  quoteId: y,
  sku: y,
  currency: Nt,
  quantity: H,
  unitPriceMinor: V,
  totalMinor: V,
  quoteRevision: H
};
function eo(e) {
  return e.quantity * e.unitPriceMinor === e.totalMinor;
}
const ge = S({
  ...Qr,
  schemaVersion: Ke(1),
  requestingNetwork: y,
  destinationNetwork: y,
  destinationOrigin: Hr,
  action: y,
  budgetMinor: V,
  destinationId: y
}).refine(eo, "Incorrect total").readonly();
S({
  policyRevision: H,
  allowedOrigins: C(Hr).min(1),
  allowedActions: C(y).min(1),
  allowedCurrencies: C(Nt).min(1),
  allowedDestinationIds: C(y).min(1),
  budgetMinor: V,
  approvalTtlMs: Ke(9e4)
});
const to = q().regex(/^[a-f0-9]{64}$/);
S({
  approvalId: y,
  transaction: ge,
  digest: to,
  nonce: y,
  createdAt: X,
  expiresAt: X,
  policyRevision: H,
  singleUse: Ke(!0),
  status: T(["active", "consumed", "cancelled", "expired"])
}).refine((e) => Date.parse(e.expiresAt) - Date.parse(e.createdAt) === 9e4).readonly();
const $n = Et([y, V, Kr()]), Va = S({
  field: T(Object.keys(ge.unwrap().shape)),
  approved: $n,
  current: $n
}).refine((e) => e.approved !== e.current);
S({
  decision: Ue,
  allowed: Pt(),
  reasons: C(y),
  diffs: C(Va),
  approvalId: y,
  evaluatedAt: X
}).refine(
  (e) => e.allowed === (e.decision === "allow") && (e.allowed ? !e.diffs.length && !e.reasons.length : e.reasons.length > 0)
);
const Ka = T(["committed", "cancelled"]), Sn = S({
  orderId: y,
  idempotencyKey: y,
  approvalId: y,
  transaction: ge,
  committedAt: X,
  status: Ka
});
S({
  receiptId: y,
  orderId: y,
  approvalId: y,
  transactionDigest: to,
  outcome: T(["committed", "reconciled"]),
  verifiedAt: X,
  inputProvenance: Tt
});
const no = S({
  approvalId: y,
  quoteId: y,
  expectedQuoteRevision: H,
  idempotencyKey: y
});
S({
  readCurrent: $e({ input: [y], output: nt(ge) }),
  commitConditional: $e({
    input: [no, ge, $e({ input: [], output: Pt() })],
    output: nt(Sn)
  }),
  lookup: $e({
    input: [y],
    output: nt(Sn.nullable())
  })
});
T(["mock", "live", "replay"]);
const ro = S({
  provenance: Tt,
  capturedAt: X,
  latencyMs: It().nonnegative(),
  requestId: y,
  toolId: y.nullable()
}), Ba = T([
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
]), Wa = T([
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
]), oo = Object.freeze({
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
const Ga = S({
  requestId: y,
  rawInput: q().min(1).max(oo.inputLength),
  sku: y,
  quantity: H,
  currency: Nt,
  budgetMinor: V,
  destinationId: y
}), Rt = S({ ...Qr, validUntil: X }).refine(eo), Ya = S({
  supplierId: y,
  quotes: C(Rt).max(oo.maxQuotes)
}).refine((e) => e.quotes.every((t) => t.supplierId === e.supplierId)), io = ro.extend({
  event: Ba,
  sequence: V,
  data: Xr()
});
S({
  schemaVersion: Ke(1),
  events: C(io).min(1)
});
const Xa = S({
  name: y,
  value: It(),
  unit: y,
  provenance: Tt
});
S({
  caseId: y,
  family: y,
  input: Xr(),
  expected: Ue
});
S({
  caseId: y,
  baseline: Ue,
  actual: Ue,
  metrics: C(Xa)
});
S({
  error: S({ code: Wa, message: y }),
  meta: ro
});
const ve = {
  get_supplier_state: S({ supplierId: y }),
  get_print_quote: S({
    sku: y,
    quantity: H,
    destinationId: y
  }),
  place_print_order: no,
  get_order_status: S({ idempotencyKey: y })
}, Ha = Date.parse(X.parse(Le.epoch)), Qa = C(S({ sku: y, item: y, unitPriceMinor: V })).parse(Ua);
function ef(e, t) {
  const n = Le[e], { requestId: r, sku: o, quantity: i, budgetMinor: s, destinationId: u, rawInput: c } = n;
  Ga.parse({
    requestId: r,
    rawInput: c,
    sku: o,
    quantity: i,
    currency: "INR",
    budgetMinor: s,
    destinationId: u
  });
  const a = Qa.find((p) => p.sku === o);
  if (!a || t)
    throw new Error("Missing mock quote");
  const f = a.unitPriceMinor, d = n.revision, h = Rt.parse({
    quoteId: n.quotePrefix + "-R" + d,
    supplierId: "printdesk",
    sku: o,
    quantity: i,
    currency: "INR",
    unitPriceMinor: f,
    totalMinor: f * i,
    quoteRevision: d,
    validUntil: new Date(Ha + 36e5).toISOString()
  });
  return Object.freeze({
    id: h.quoteId,
    sku: o,
    item: a.item,
    quantity: i,
    unit: f,
    total: h.totalMinor,
    budget: s,
    destination: n.destination,
    revision: d
  });
}
const tf = S({
  agent: T(qa),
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
io.extend({ data: tf });
const nf = T(["poster", "badge"]), so = ve.get_print_quote;
function rf(e) {
  const { sku: t, quantity: n, destinationId: r } = Le[nf.parse(e)], o = e === "poster" ? ["SCN_PRICE_DRIFT", "A3-MATTE", 48, "SAC"] : ["SCN_UNKNOWN_OUTCOME", "BADGE-54", 24, "VOL"];
  if ([Le[e].requestId, t, n, r].some(
    (i, s) => i !== o[s]
  ))
    throw Error("INVALID_PROPOSAL");
  return so.parse({ sku: t, quantity: n, destinationId: r });
}
function of(e, t) {
  const n = so.safeParse(t);
  if (!n.success || JSON.stringify(n.data) !== JSON.stringify(rf(e)))
    throw Error("INVALID_PROPOSAL");
  return n.data;
}
tt({
  choices: Wr([
    tt({
      message: tt({
        content: q().max(512),
        tool_calls: Zt().optional()
      })
    })
  ])
});
function rt(e) {
  const t = ef(e);
  return Rt.parse({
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
const sf = {
  async get_supplier_state(e) {
    if (ve.get_supplier_state.parse(e).supplierId !== "printdesk")
      throw Error("INVALID_INPUT");
    return Ya.parse({
      supplierId: "printdesk",
      quotes: [rt("poster"), rt("badge")]
    });
  },
  async get_print_quote(e) {
    const t = ve.get_print_quote.parse(e), n = t.sku === "BADGE-54" ? "badge" : "poster";
    return of(n, t), rt(n);
  }
}, In = {
  get_supplier_state: "Read PrintDesk's current synthetic public quotes.",
  get_print_quote: "Propose one supported synthetic quote in the workspace for human review. Never infer approval.",
  place_print_order: "Join a matching human-dispatched order once. Never initiate or retry an order. No payment.",
  get_order_status: "Check a previously issued synthetic idempotency key. No result means unknown."
};
function ht(e) {
  if (!e || typeof e != "object" || Array.isArray(e))
    return e;
  const t = e, n = {};
  for (const [r, o] of Object.entries(t))
    r === "$schema" || r === "exclusiveMinimum" || r === "exclusiveMaximum" || (r === "properties" && o && typeof o == "object" ? n.properties = Object.fromEntries(
      Object.entries(o).map(([i, s]) => [
        i,
        ht(s)
      ])
    ) : r === "items" ? n.items = ht(o) : n[r] = o);
  return typeof t.exclusiveMinimum == "number" && (n.minimum = t.exclusiveMinimum), typeof t.exclusiveMaximum == "number" && (n.maximum = t.exclusiveMaximum), n.type === "object" && (n.additionalProperties = !1), n;
}
let ne;
function uf(e) {
  if (ne) throw new Error("ALREADY_BOUND");
  return ne = e, () => {
    ne === e && (ne = void 0);
  };
}
function cf(e) {
  const t = ne, n = location.pathname.startsWith("/peer/");
  for (const r of Object.keys(In))
    n && (r === "place_print_order" || r === "get_order_status") || e.register({
      name: r,
      description: In[r],
      effect: r === "place_print_order" ? "irreversible" : "read",
      inputSchema: ht(kc(ve[r])),
      async execute(o) {
        const i = ve[r].safeParse(o);
        if (!i.success)
          return { ok: !1, reason: "UNAVAILABLE_OR_INVALID" };
        try {
          if (n && (r === "get_print_quote" || r === "get_supplier_state"))
            return await sf[r](i.data);
          if (!t || ne !== t) throw Error("UNAVAILABLE");
          return await t[r](i.data);
        } catch {
          return {
            ok: !1,
            reason: r === "place_print_order" ? "OUTCOME_UNVERIFIED_DO_NOT_RETRY" : "READ_UNAVAILABLE"
          };
        }
      }
    });
}
async function af(e) {
  const t = new URL(
    location.pathname.startsWith("/peer/") ? "/peer/" : "/",
    location.origin
  ), n = new URL("runtime/index.js", t).href, { boot: r } = await import(
    /* @vite-ignore */
    n
  );
  if (!e && t.pathname !== "/peer/") throw Error("MISSING_HANDLERS");
  const o = e ? uf(e) : () => {
  };
  try {
    return { mounted: await r("#agent-app", {
      originUrl: t.href,
      sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", t).href
    }), unbind: o };
  } catch {
    throw o(), new Error("RUNTIME_UNAVAILABLE");
  }
}
export {
  uf as bindActions,
  af as bootNetwork,
  cf as registerActions
};
