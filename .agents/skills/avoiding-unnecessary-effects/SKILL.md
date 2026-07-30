---
name: avoiding-unnecessary-effects
description: React useEffect discipline. Use whenever you write, modify, or review React function components — especially anything involving useState, useEffect, data synchronization, derived values, props-to-state copying, event handlers, subscriptions, or DOM side effects. Trigger even when the user does not explicitly mention Effects.
---

# React useEffect Discipline

Most `useEffect` calls in React code are mistakes. Before writing one — or before accepting one that already exists — walk this skill's decision flow. When an Effect is genuinely required, isolate non-reactive logic into `useEffectEvent` so the dependency array stays honest and the Effect only re-runs for the reasons you actually want.

This skill is an internal checklist. Apply it silently while writing code. Produce the correct version directly; do not narrate the decision tree unless the user asks.

## Why this matters

Effects run _after_ render and describe synchronization with systems outside React. When you reach for an Effect to compute a value, react to a user action, or cascade state, you are:

- adding an extra render pass (slower, visible stale frames),
- creating state that can drift from its source of truth,
- hiding logic from the call site where it actually belongs,
- and usually introducing a bug around stale closures or missed updates.

Render-time calculation, event handlers, and `useMemo` cover the vast majority of cases. Reserve `useEffect` for real external-system synchronization — and even then, split reactive from non-reactive values with `useEffectEvent`.

## Step 1 — Can you delete the Effect entirely?

Before writing `useEffect(...)`, ask which of these patterns you're looking at. If any match, the Effect should not exist.

### 1. Deriving state from props or other state

Compute during render. Do not mirror into `useState` + `useEffect`.

```tsx
// 🔴 Avoid
const [fullName, setFullName] = useState('');
useEffect(() => {
  setFullName(firstName + ' ' + lastName);
}, [firstName, lastName]);

// ✅ Derive
const fullName = firstName + ' ' + lastName;
```

### 2. Expensive calculation

Use `useMemo`, not an Effect that writes to state.

```tsx
// 🔴 Avoid
const [visibleTodos, setVisibleTodos] = useState([]);
useEffect(() => {
  setVisibleTodos(getFilteredTodos(todos, filter));
}, [todos, filter]);

// ✅ Memoize
const visibleTodos = useMemo(
  () => getFilteredTodos(todos, filter),
  [todos, filter],
);
```

Only reach for `useMemo` when profiling shows the calculation is actually expensive. Otherwise just compute inline.

### 3. Responding to a user event

If the logic runs _because the user did something_, it belongs in the event handler, not in an Effect that watches state the handler just set.

```tsx
// 🔴 Avoid: Effect reacts to a flag the handler just toggled
useEffect(() => {
  if (submitted) {
    post('/api/cart', { productId });
    showNotification('Added!');
  }
}, [submitted]);

// ✅ Put it where the intent lives
function handleBuyClick() {
  post('/api/cart', { productId });
  showNotification('Added!');
}
```

The rule: **"this runs because the component was displayed" → Effect. "This runs because the user clicked" → event handler.** A POST triggered by a click is not a synchronization; it's a command.

### 4. Chains of state updates

Effects that set state to trigger another Effect create fragile cascades and N extra renders. Compute what you can during render, and put the rest in the single event handler that started the chain.

```tsx
// 🔴 Avoid
useEffect(() => {
  if (card?.gold) setGoldCardCount((c) => c + 1);
}, [card]);
useEffect(() => {
  if (goldCardCount > 3) {
    setRound((r) => r + 1);
    setGoldCardCount(0);
  }
}, [goldCardCount]);
useEffect(() => {
  if (round > 5) setIsGameOver(true);
}, [round]);

// ✅ Derive what you can, update the rest together in the handler
const isGameOver = round > 5;
function handlePlaceCard(nextCard) {
  if (isGameOver) throw new Error('Game ended');
  setCard(nextCard);
  if (nextCard.gold) {
    if (goldCardCount < 3) setGoldCardCount(goldCardCount + 1);
    else {
      setGoldCardCount(0);
      setRound(round + 1);
    }
  }
}
```

### 5. Resetting state when a prop changes

Don't watch the prop with an Effect and call setters. Pass a `key` so React resets the subtree for you.

```tsx
// 🔴 Avoid
useEffect(() => {
  setComment('');
}, [userId]);

// ✅ Let React reset the component
<Profile userId={userId} key={userId} />;
```

### 6. Adjusting some state when a prop changes

If only part of state must reset, compute it during render and compare to a stored "previous" value. This is rare and usually a smell — prefer `key` or fully derived state first.

```tsx
// ✅ Adjust during render, not in an Effect
const [prevItems, setPrevItems] = useState(items);
const [selection, setSelection] = useState(null);
if (items !== prevItems) {
  setPrevItems(items);
  setSelection(null);
}
```

### 7. Notifying parent of a state change

Lift state up. Do not hold local state and `useEffect(() => onChange(value), [value])` — the parent will see a stale frame.

```tsx
// ✅ Single source of truth: parent owns the value, child is controlled
function Toggle({ isOn, onChange }) {
  /* ... */
}
```

### 8. Initializing the application

Module-scope guard, not an Effect that runs on every mount (or twice in StrictMode).

```tsx
let didInit = false;
if (!didInit) {
  didInit = true;
  loadDataFromLocalStorage();
  checkAuthToken();
}
```

### 9. Subscribing to an external store

Use `useSyncExternalStore`. It handles tearing and SSR correctly; a hand-rolled Effect does not.

### 10. Fetching data

Prefer the project's data-fetching layer (React Query / server components / loaders). If you must use an Effect, handle race conditions with an `ignore` flag in cleanup — but treat this as a last resort.

```tsx
useEffect(() => {
  let ignore = false;
  fetchResults(query, page).then((json) => {
    if (!ignore) setResults(json);
  });
  return () => {
    ignore = true;
  };
}, [query, page]);
```

## Step 2 — Decision checklist

Before every `useEffect` you are about to write, silently answer:

1. Am I computing a value from props/state? → render-time expression or `useMemo`.
2. Does this run _because of a user action_? → event handler.
3. Am I setting state that another Effect reads? → collapse into one handler or derived value.
4. Am I resetting state on a prop change? → `key` prop.
5. Am I notifying a parent? → lift state up.
6. Am I reading an external store? → `useSyncExternalStore`.
7. Am I fetching? → use the project's data layer; Effect is a fallback.
8. Am I truly synchronizing with something outside React (DOM node, timer, subscription, network socket, analytics ping tied to render)? → Effect is appropriate. Proceed to Step 3.

If none of 1–7 apply and Step 3 does, write the Effect. Otherwise, don't.

## Step 3 — Writing the Effect with useEffectEvent

Once you have established that an Effect is genuinely needed, the next question is: **which values should cause it to re-run, and which should it merely read the latest value of?**

The dependency array is not a cache-invalidation trick — it is a declaration of _reactivity_. Every reactive value the Effect uses must be listed, and the Effect will re-run whenever any of them change. If you find yourself wanting to omit a dependency to "avoid re-running," that value is **non-reactive** to this Effect, and it belongs inside a `useEffectEvent`.

### The pattern

```tsx
import { useEffect, useEffectEvent } from 'react';

function ChatRoom({ roomId, theme }) {
  // Non-reactive: we want the latest `theme` but don't want
  // reconnecting to the chat when the theme toggles.
  const onConnected = useEffectEvent(() => {
    showNotification('Connected!', theme);
  });

  useEffect(() => {
    const connection = createConnection(roomId);
    connection.on('connected', () => onConnected());
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]); // ✅ only reactive deps; onConnected is intentionally omitted
}
```

`useEffectEvent` returns a stable function that always "sees" the latest props and state. It is **never** listed in the dependency array — the linter knows this.

### When to reach for useEffectEvent

- A timer/interval/listener that should keep running across renders, but whose callback must read the latest value:

  ```tsx
  const onTick = useEffectEvent(() => setCount((c) => c + increment));
  useEffect(() => {
    const id = setInterval(onTick, 1000);
    return () => clearInterval(id);
  }, []); // interval should NOT reset when `increment` changes
  ```

- Logging / analytics that fires as part of a reactive flow but reads non-reactive context:

  ```tsx
  const onVisit = useEffectEvent((visitedUrl) => {
    logVisit(visitedUrl, numberOfItems); // latest numberOfItems
  });
  useEffect(() => {
    onVisit(url);
  }, [url]); // re-runs only per-url
  ```

- An event listener attached once, whose handler needs the latest state without re-attaching:

  ```tsx
  const onMove = useEffectEvent((e) => {
    if (canMove) setPosition({ x: e.clientX, y: e.clientY });
  });
  useEffect(() => {
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, []);
  ```

### Rules for useEffectEvent

- **Never** add it to a dependency array. It is stable by design and not reactive.
- **Only** call it from inside Effects (or other Effect Events). Don't pass it as a prop or call it during render — it has no meaningful value outside an Effect.
- Split logic cleanly: the Effect describes _when_ (dependencies); the Effect Event describes _what_ (latest values).
- If you find the Effect Event needs a value passed in _because_ it's reactive, pass it as an argument from the Effect rather than closing over it.

### Common mistakes to avoid

- Using `useEffectEvent` to silence the exhaustive-deps lint on a value that _is_ reactive. Ask: "if this value changes, should the Effect re-run?" If yes, it's a dependency. If no, it goes in the Effect Event.
- Wrapping the entire Effect body in `useEffectEvent` so nothing is reactive. The Effect must still have real reactive dependencies that describe when synchronization happens.
- Calling the Effect Event from render or from a regular event handler. Use a normal function or `useCallback` for those.

## Self-check before finishing

Whenever you write or modify a component:

1. Every `useEffect` survived Step 1 (no anti-pattern applies).
2. Every dependency array is complete — no intentional omissions.
3. Any value you were tempted to omit is wrapped in `useEffectEvent`.
4. No state exists that could be derived, memoized, or lifted instead.
5. User-initiated side effects live in event handlers, not Effects.

If any check fails, rewrite before moving on.
