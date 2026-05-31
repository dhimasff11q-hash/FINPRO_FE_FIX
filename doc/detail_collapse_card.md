# TASK

Act as a Senior Frontend Engineer and UI Engineer.

I want to refactor the Dashboard Admin page from a table-based layout into a modern expandable card-based task management interface.

Please follow the provided references exactly:

* Wireframe Collapse Card: collapse_card.png
* Wireframe Expanded Card: extend_card.png
* Detailed Specification: detail_collapse_card.md

Do not redesign the layout. Implement the UI according to the provided wireframes and specifications.

---

# OBJECTIVE

Replace the current table view with responsive task cards.

Each task represents:

* Brand
* Task Title
* Category
* Worker
* Priority
* Deadline
* Progress
* Status
* Reference Link
* Attachment
* Revision Detail

Users should be able to quickly scan tasks in collapsed mode and view additional information by expanding the card.

---

# TECH STACK

Use:

* React(jsx) with vite
* TailwindCSS
* Framer Motion
* Lucide icons (for icons)

Do not use:

* Bootstrap
* Material UI
* Ant Design

Keep existing project architecture and code style.

---

# RESPONSIVE LAYOUT

Use TailwindCSS Grid.

Container:

grid
grid-cols-1
md:grid-cols-2
xl:grid-cols-3
2xl:grid-cols-4
gap-4

Card minimum width:
min-w-[320px]
---

# COLLAPSED CARD STRUCTURE

The collapsed card MUST contain:

Top Row:

Left:

* Brand Name

Right:

* Status Badge (Adjust it to match the previous version, as it has already been integrated with BE)

Example:

Shopee A          🟡 On Progress

---

Main Content:

Task Title

Example:

Membuat Carousel
Campaign 6.6

---

Progress Section

Display a progress status bar.

Status mapping:

- Not Started → Gray
- On Progress → Yellow
- Resolved → Green

The progress bar should fill 100% width of the card.

Show text label inside or beside the bar.

Examples:

[Gray] Not Started
[Yellow] On Progress
[Green] Resolved

Do not display percentage values because the backend currently provides status-based progress only.

---

Bottom Information Section

Row 1:

📅 Deadline | 🔥 Priority

Row 2:

🎨 Category | 👤 Worker

Example:

📅 28 Mei 2026 | 🔥 High
🎨 Carousel | 👤 Creative 1

---

# EXPANDED CARD STRUCTURE

When card expands, show:

## INFORMASI

Worker
Deadline 
Priority
Category

Example:

Worker      Creative 1
Deadline    28 Mei 2026
Priority    High (low, medium, high, urgent)
Category    Carousel

---

## DESKRIPSI

Task description content.

---

## REFERENCE

Reference link section.

---

## ATTACHMENT

Attachment section.

---

## DETAIL REVISI

Revision detail section.

---

The expanded content should appear directly below the collapsed content inside the same card.

Do NOT open a modal.
Do NOT navigate to another page.

---

# ANIMATION REQUIREMENTS

Animation Requirements

Use Framer Motion AnimatePresence.

Expanded content animation:

initial:
- opacity: 0
- height: 0

animate:
- Use AnimatePresence.
- Wrap only the expandable content area with motion components.
- The outer card container should not remount when expanded.
- Prevent animation flickering during state changes.

exit:
- opacity: 0
- height: 0

Transition:
- duration: 0.25s
- ease: easeInOut

The animation must feel smooth and not jump.

Each card should maintain its own expanded state.

Multiple cards can be expanded simultaneously.

The component must NOT behave like an accordion.

Required animation:

# EXPANSION BEHAVIOR

- Clicking a card toggles its expanded state.
- Expanded content appears inside the same card.
- Multiple cards may remain expanded.
- Expanding one card must NOT collapse other cards.
- No modal.
- No drawer.
- No page navigation.

---

# VISUAL DESIGN RULES

Card:

* Rounded XL corners
* Soft shadow
* White background
* Border: subtle gray
* Consistent spacing

Status Badge (Header)

Use existing backend values.

Do not create new status values.

Do not transform backend values.

Only map existing backend values to UI colors.

Examples:
- ACC
- Revision
- Pending Check (worker side)

This status badge is independent from Progress.

Progress Section

Source: task progress state.

Examples:
- Not Started
- On Progress
- Resolved

Priority Badge:

Urgent:

* Red

High:

* Orange

Medium:

* Yellow

Low:

* Green

---

Category Badge:

Carousel
Video


Use consistent badge styles.

---

# UX REQUIREMENTS

1. The entire collapsed card area should be clickable.

2. Clicking anywhere on the collapsed card toggles the expanded state.

3. Expansion should not trigger page refresh.

4. Expansion state should be managed per-card.

5. Multiple cards may stay expanded simultaneously.

6. Animation must remain smooth even with many cards.

7. Avoid layout shifts as much as possible.

---

# CODE QUALITY

Suggested folder structure

components/dashboard/tasks/

├── TaskCard.jsx
├── TaskCardHeader.jsx
├── TaskCardContent.jsx
├── ProgressBar.jsx
├── StatusBadge.jsx
├── PriorityBadge.jsx
├── CategoryBadge.jsx

Avoid duplicated code.

Use clean component composition.

---

# IMPORTANT

Follow the provided wireframes and markdown specification as the source of truth.

Do not redesign the UI.

Do not add extra sections.

Do not change information hierarchy.

Do not modify:

- Existing API calls
- Existing backend integration
- Existing data fetching logic
- Existing pagination logic
- Existing filtering logic
- Existing sorting logic

Only replace the presentation layer from table view to card view.

Implement exactly as specified while maintaining clean, reusable, production-ready code.

# LOADING STATE

Preserve existing loading behavior.

If loading skeletons already exist:
- Reuse them.

Otherwise:
- Create card skeletons matching the new card layout.

# WIREFRAME

Collapse Card
┌──────────────────────────────────────────────────┐
│ Shopee A         🟡 Status (ACC / revisi)       │
│                                                  │
│ Membuat Carousel                                 │
│ Campaign 6.6                                     │
│                                                  │
│ Progress ( not started, On Progres Resolved)                                         │
│                                                  │
│ 📅 28 Mei                 | 🔥 High             │
│ 🎨 Carousel               | 👤 Creative 1       │
└──────────────────────────────────────────────────┘

extend collapse
┌──────────────────────────┐
│ Shopee A      🟡 Not Started (Gray)
On Progress (Yellow)
Resolved (Green) │
│                          │
│ Membuat Carousel         │
│ Campaign 6.6             │
├──────────────────────────┤
│ INFORMASI                │
│ Worker      Creative 1   │
│ Deadline    28 Mei 2026  │
│ Priority    High         │
│ Category    Carousel     │
├──────────────────────────┤
│ DESKRIPSI                │
│ ....                     │
├──────────────────────────┤
│ REFERENCE                │
│ ....                     │
├──────────────────────────┤
│ ATTACHMENT               │
│ ....                     │
├──────────────────────────┤
│ DETAIL REVISI            │
│ ....                     │
└──────────────────────────┘


