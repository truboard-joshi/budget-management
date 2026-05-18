# RCA — Legend Drawer Malfunction When Toggling "View Graph" Modal

## Summary

The `LegendDrawer` component in `GraphWrapper` exhibited broken behavior when the user opened the "View Graph" modal and interacted with the legend. Three distinct bugs stacked:

1. The "Show/Hide Legend" button toggled state erratically.
2. The drawer did not appear on the modal view.
3. After the modal closed, the card-view drawer was left in a broken state.

---

## Root Causes

### 1. Duplicate rendering of `props.children`

`GraphWrapper` renders `props.children` in **two** places simultaneously:

- Inside the card body — [GraphWrapper.tsx:407](src/layouts/tailwind/common/GraphWrapper.tsx#L407)
- Inside the full-screen `Modal` — [GraphWrapper.tsx:453](src/layouts/tailwind/common/GraphWrapper.tsx#L453)

This means the chart (and its legend trigger button) were mounted **twice** when the modal was open. Both instances executed `ref={legendButtonRef}` on the same ref owned by the consumer.

**Consequence:** `legendButtonRef.current` was overwritten by the last-mounted instance (the modal's copy). Clicks on the card's button computed drawer position relative to the wrong DOM node.

### 2. Click-outside handler misfiring

`LegendDrawer` closes on any outside click:

```ts
// LegendDrawer.tsx:166-171
if (drawerRef.current?.contains(target)) return;
if (triggerElementRef?.current?.contains(target)) return;
handleApplyAndClose();
```

With two trigger buttons mounted and only one registered in `triggerElementRef`, clicking *either* button was frequently classified as "outside," causing the drawer to close immediately after opening. This explained the "Show/Hide button behaves improperly" symptom.

### 3. Drawer positioned relative to the card, not the modal

`LegendDrawer` positions itself using `.closest(".relative")` on the trigger ref ([LegendDrawer.tsx:61](src/layouts/tailwind/common/LegendDrawer.tsx#L61)), which resolves to the card container. When the modal was open:

- The drawer was rendered as a sibling of the card children — a separate stacking context from the modal overlay.
- It was visually hidden behind the modal, giving the impression it "did not open."

### 4. Shared state across views

The consumer (`gen-loss-graph.tsx`) owned `isLegendDrawerOpen` and `legendProps`. Both the card and modal instances of the chart read and mutated the same state, so actions in one view leaked into the other.

---

## Secondary Bug — Missing Legend Labels in Modal

After fixing the drawer issue by rendering Recharts' `<Legend content={<CustomLegend />}>` inside the modal, labels rendered blank.

**Cause:** Recharts clones the `content` element and **injects its own `payload` prop** (shape `{ value, dataKey, color, ... }`), overwriting any `payload` passed by the caller. Our `CustomLegend` expected `{ key, label, color }` entries, so `entry.label` resolved to `undefined`.

**Fix:** Renamed the prop from `payload` → `entries`. Recharts only overrides `payload`, so a differently-named prop passes through untouched.

---

## Fixes Applied

### [GraphWrapper.tsx](src/layouts/tailwind/common/GraphWrapper.tsx)

Guard `LegendDrawer` rendering with `!modalOpened` so the drawer never mounts while the modal is open:

```tsx
{legendsAsDrawer && !modalOpened && (
  <LegendDrawer ... />
)}
```

### [gen-loss-graph.tsx](src/modules/dashboards/performance-v2/downtime%20analysis/components/graphs/gen-loss-graph.tsx)

1. **Track modal state in the consumer** via the existing `onModalOpen` callback:

   ```tsx
   const handleModalOpen = useCallback((val: boolean) => {
     setIsModalOpen(val);
     setBrushVisible(val);
     if (val) setIsLegendDrawerOpen(false); // force-close drawer
   }, []);
   ```

2. **Gate `legendsAsDrawer`** — only pass it to `GraphWrapper` when not in modal view, so the drawer component never mounts in the modal.

3. **Hide the "Show Legend" trigger button** when in modal view (eliminates the duplicate-ref problem entirely).

4. **Render a Recharts `<Legend>` with a custom component** inside the chart when modal is open, providing the "old-style" inline legend behavior:

   ```tsx
   {isModalOpen && (
     <Legend content={<CustomLegend entries={legendEntries} legendProps={legendProps} onLegendClick={handleLegendClick} />} />
   )}
   ```

5. **Immediate-apply semantics** on legend click (matches the old custom legend UX):

   ```tsx
   const handleLegendClick = useCallback((key: string) => {
     setLegendProps(prev => ({ ...prev, [key]: !prev[key] }));
   }, []);
   ```

6. **Avoided Recharts' `payload` override** by naming the prop `entries` instead of `payload`, so the custom component's typed data flows through cloning intact.

---

## Why The Duplicate-Render Pattern Exists

The `GraphWrapper.Modal` was designed to show a larger preview of the same chart. The simplest implementation — rendering `props.children` in both the card and the modal — works fine for charts with **no external DOM state** (refs, portals, absolute-positioned overlays). It breaks as soon as a child component holds a ref or participates in a sibling portal, as `LegendDrawer` does.

---

## Lessons / Guardrails

- **Any component passed as `children` to `GraphWrapper` must not hold DOM refs intended to be unique**, because it may mount twice.
- When building components that are cloned by a parent library (Recharts, Tooltip, etc.), **avoid prop names the library is known to override** (`payload`, `active`, `coordinate`, etc.). Use a different name and close over data via component scope.
- For future refactors, consider lifting the "modal view" into a separate render path that takes a different `children` tree — or using a portal-based approach so only one instance of the chart ever exists in the DOM at a time.
