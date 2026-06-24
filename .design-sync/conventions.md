# haru-app Component Conventions

## Wrapping & Setup

Most components need no wrapper. **BottomNav is the exception** — it uses `useLocation` internally and must be wrapped in `MemoryRouter`. Import `MemoryRouter` from `'haru-app'` (NOT from `'react-router-dom'` directly — they must share the same bundled instance):

```jsx
import { BottomNav, MemoryRouter } from "haru-app";

<MemoryRouter initialEntries={["/chat"]}>
  <BottomNav />
</MemoryRouter>;
```

## Styling Idiom

This library uses **Tailwind CSS v4** utility classes. No CSS modules, no style props — use Tailwind classes for all layout glue you write around the components. Key tokens in use:

| Purpose               | Classes                                                                            |
| --------------------- | ---------------------------------------------------------------------------------- |
| Primary / interactive | `bg-violet-500`, `text-violet-600`, `hover:bg-violet-600`, `focus:ring-violet-100` |
| Consent / warning     | `bg-amber-50`, `border-amber-100`, `text-amber-800`, `text-amber-700`              |
| Support resources     | `bg-teal-50`, `border-teal-200`, `text-teal-800`, `text-teal-600`                  |
| Error state           | `bg-red-50`, `border-red-100`, `text-red-500`, `text-red-600`                      |
| Surfaces / borders    | `bg-white`, `border-gray-100`, `text-gray-400`, `text-gray-800`                    |
| Radius                | `rounded-xl`, `rounded-2xl`                                                        |

Read `styles.css` and `_ds_bundle.css` for the full token set before adding layout CSS.

## Component Reference

Per-component API and usage examples are in each component's `.prompt.md` file. Key points:

- **HaruAvatar** — `size` prop is a number (pixels). Default 64.
- **CharacterAvatar** — `size` prop is `"sm" | "md" | "lg"`. Renders a sunflower emoji in an amber circle.
- **ChatBubble** — requires a `message` object `{id, role: "user"|"assistant", content, timestamp}`. Use `isFirst`/`isLast` to control avatar and timestamp display in grouped messages.
- **ChatInput** — pass `onSend(text: string)`. Add `hasError` + `onRetry` to show the retry bar. `disabled` fades the send button.
- **ConsentCard** — pass `onChoice(consent: "granted"|"declined")` and `onClose`. Renders declined button first by design (no consent nudging).
- **SupportCard** — pass `resource: {id, name, description, type: "phone"|"web"|"npo", contact?, url?}`.
- **BottomNav** — no props; reads active route from router context. Always wrap in `MemoryRouter`.

## Idiomatic Example

```jsx
import { ChatBubble, ChatInput, HaruAvatar, MemoryRouter } from "haru-app";

function ChatScreen() {
  const messages = [
    {
      id: "1",
      role: "assistant",
      content: "こんにちは！",
      timestamp: new Date().toISOString(),
    },
    {
      id: "2",
      role: "user",
      content: "最近つらくて…",
      timestamp: new Date().toISOString(),
    },
  ];

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <div className="flex-1 overflow-y-auto px-4 py-2 space-y-1">
        {messages.map((msg, i) => (
          <ChatBubble
            key={msg.id}
            message={msg}
            isFirst={i === 0 || messages[i - 1].role !== msg.role}
            isLast={
              i === messages.length - 1 || messages[i + 1].role !== msg.role
            }
          />
        ))}
      </div>
      <ChatInput onSend={(text) => console.log(text)} />
    </div>
  );
}
```
