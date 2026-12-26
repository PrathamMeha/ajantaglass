import React, { useState } from "react";
import { edges } from "./catalogue";

export async function api(action, data = {}) {
  const r = await fetch("/api/" + encodeURIComponent(action), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const value = await r.json().catch(() => ({}));
  if (!r.ok) throw Error(value.error || "Public enquiry service is not connected yet.");
  return value;
}

export function Brand() {
  return (
    <a className="brand" href="/">
      <img src="/logo.png" alt="" />
      <div>AJANTA<small>Door & Window Systems</small></div>
    </a>
  );
}

export function fields(b, set) {
  return (key, title, options, required = false) => {
    const props = {
      value: b[key] ?? "",
      required,
      onChange: (e) => set((prev) => ({ ...prev, [key]: e.target.value })),
    };
    return (
      <label key={key}>
        {title}{required ? " *" : ""}
        {Array.isArray(options) ? (
          <select {...props}><option value="">Select</option>{options.map((v) => <option key={v} value={v}>{v}</option>)}</select>
        ) : options === "long" ? <textarea {...props} /> :
          <input {...props} type={options || "text"} step="any" min="0" />}
      </label>
    );
  };
}

export function Contact({ b, set }) {
  const f = fields(b, set);
  return <div className="grid">
    {f("name", "Name", "text", true)}
    {f("phone", "Phone", "tel", true)}
    {f("email", "Email", "email")}
    {f("address", "Project address")}
  </div>;
}

export const blank = (product) => ({
  product, quantity: 1, unit: "in", panels: 1,
});

export function Item({ i, set, s }) {
  const f = fields(i, set);
  return <div className="grid">
    {f("width", "Width", "number")}
    {f("height", "Height", "number")}
    {f("unit", "Unit", ["in", "ft", "mm", "cm"], true)}
    {f("quantity", "Quantity", "number", true)}
    {f("material", "Glass / material", [...(s.materials || []).map((x) => x.name), "Custom"])}
    {f("thickness", "Thickness", ["Standard", "5mm", "8mm", "10mm", "12mm", "Custom"])}
    {f("profile", "Profile", ["Aluminium", "uPVC", "Frameless", "Custom"])}
    {f("finish", "Frame finish request", ["Charcoal", "White", "Champagne", "Bronze", "Custom"])}
    {f("panels", "Panels", "number")}
    {f("opening", "Opening request", ["Sliding", "Casement", "Fixed", "Tilt-and-turn", "Custom"])}
    {f("edge", "Edgework", edges)}
    {f("hardware", "Hardware & accessories")}
    {f("requirements", "Requirements / custom details", "long")}
  </div>;
}

export function Form({ submit, children, label, alternate, disableAlternate = false, draft, disabled = false }) {
  const [busy, setBusy] = useState(false);
  const run = async (fn) => {
    if (busy || disabled) return;
    setBusy(true);
    try { await fn(); } catch (e) { alert(e.message || "Something went wrong"); }
    finally { setBusy(false); }
  };
  return <form onSubmit={(e) => { e.preventDefault(); run(() => submit(e.nativeEvent.submitter?.value === "send")); }}>
    {children}
    {draft && <button type="button" className="light" disabled={busy || disabled} onClick={() => run(() => submit(false))}>{draft}</button>}
    <button className={alternate ? "light" : undefined} disabled={busy || disabled}>{busy ? "Working…" : label}</button>
    {alternate && <button value="send" disabled={busy || disabled || disableAlternate}>{alternate}</button>}
  </form>;
}
