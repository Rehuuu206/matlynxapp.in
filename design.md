# MATLYNX Design System & UI Specification (`DESIGN.md`)

**Version:** 1.0  
**Product:** MATLYNX (`matlynxapp.in`) — B2B Construction Materials Marketplace  
**Stack:** React, TypeScript, Vite, Tailwind CSS  
**Theme:** Engineering Blue + Crisp White  

---

## 1. Design Philosophy & Anti-Slop Mandate

MATLYNX connects construction material dealers with contractors across India. Users open this application on budget Android phones, iPhones, and shop desktops—often under harsh outdoor sunlight on construction sites or inside busy hardware stores.

### Core Principles
1. **Site-Ready Legibility:** High-contrast `#0F172A` text on `#FFFFFF` surfaces with `>= 44px` touch targets. Every card, price, and button must remain readable in bright daylight.
2. **Blueprint Precision:** Clean white surfaces structured by sharp `1px` `#E2E8F0` borders and authoritative `#1D4ED8` engineering blue accents.
3. **Zero E-Commerce Confusion:** MATLYNX does **not** process online payments, carts, or deliveries in MVP. Never use `"Buy Now"`, `"Add to Cart"`, `"Checkout"`, or `"Order Placed"`. Always use **`"Generate Inquiry"`**, **`"Estimated Total"`**, **`"Inquiry Receipt"`**, and **`"Contact Dealer"`**.
4. **Data Density Over Decoration:** Contractors scan for Material Name, Brand, Price, Unit, Stock Quantity, Shop Name, City, and WhatsApp/Call actions. Remove anything that delays those 8 data points.

### Strict Anti-Slop Rules (Banned Patterns)
- **NO** purple, indigo, violet, or cyan-blue gradients (`bg-gradient-to-r` is banned on buttons, headers, and cards).
- **NO** decorative background blobs, mesh gradients, abstract SVG waves, or stock-photo hero collages.
- **NO** glassmorphism (`backdrop-blur`), neon glows, or heavy multi-layered drop shadows (`shadow-lg`, `shadow-xl`, `shadow-2xl` are banned outside modal overlays).
- **NO** gratuitous animations (`animate-bounce`, `animate-pulse` on CTAs, or `hover:scale-105` card zooming).
- **NO** fake marketing copy ("AI-Powered Procurement!", fake testimonials, fake dealer counts).
- **NO** unrequested MVP features (no Wallet, Delivery Tracking, In-App Chat, Loyalty Points, or GST Tax Invoice builders).

---

## 2. Color System (Blue + White Tokens)

### Surfaces & Borders
| Token Role | Hex | Tailwind Class |
| :--- | :--- | :--- |
| Primary Card / Modal | `#FFFFFF` | `bg-white` |
| App Canvas | `#F8FAFC` | `bg-slate-50` |
| Muted Input / Table Head | `#F1F5F9` | `bg-slate-100` |
| Primary Border | `#E2E8F0` | `border-slate-200` |
| Divider / Receipt Border | `#CBD5E1` | `border-slate-300` |

### Brand Blue Accents
| Token Role | Hex | Usage |
| :--- | :--- | :--- |
| Primary Blue | `#1D4ED8` | Primary CTAs, active nav, prices |
| Primary Hover | `#1E40AF` | Hover/pressed state for primary buttons |
| Deep Navy | `#1E3A8A` | Receipt top bar, strong structural headers |
| Soft Blue Tint | `#EFF6FF` | Selected filter chips, price highlight box |
| Blue Tint Border | `#BFDBFE` | Borders around `bg-blue-50` containers |
| Focus Ring | `#2563EB` | `focus-visible:ring-2 focus-visible:ring-blue-600` |

### Typography Colors
| Token Role | Hex | Tailwind Class |
| :--- | :--- | :--- |
| Primary Text | `#0F172A` | `text-slate-900` |
| Secondary Specs / Meta | `#475569` | `text-slate-600` |
| Muted Hints / Units | `#64748B` | `text-slate-500` |
| Inverse Text (on Blue) | `#FFFFFF` | `text-white` |

### Semantic & Action Colors
| Token Role | Colors | Strict Rule |
| :--- | :--- | :--- |
| WhatsApp Action | `#16A34A` / hover `#15803D` | Reserved **exclusively** for WhatsApp buttons |
| Active / In Stock | `#DCFCE7` bg / `#166534` text | Active listing with stock above zero |
| Paused / Low Stock | `#FEF3C7` bg / `#92400E` text | Paused listing or low-quantity notice |
| Destructive / Error | `#DC2626` / `#FEF2F2` bg | Delete buttons, block actions, validation errors |

---

## 3. Typography & Numeric Formatting

### Font Stack
Load Google Fonts in `index.html`:
- **Primary UI & Headings:** `Plus Jakarta Sans` (weights 500, 600, 700) with `Inter` and `system-ui` fallback.
- **Monospace (Receipt Numbers & Codes):** `JetBrains Mono` (weights 500, 600) or `ui-monospace`.

### Type Scale
- **Page Title:** `text-xl md:text-2xl font-bold tracking-tight text-slate-900`
- **Section Header:** `text-base md:text-lg font-semibold text-slate-900`
- **Card Title (Material Name):** `text-[15px] font-semibold leading-snug text-slate-900 line-clamp-2`
- **Price Primary:** `text-lg md:text-xl font-bold text-blue-700 tabular-nums`
- **Price Unit Suffix:** `text-xs font-medium text-slate-500` (e.g., `/ Bag`)
- **Form Label:** `text-sm font-medium text-slate-700 mb-1.5 block`
- **Helper / Validation Error:** `text-xs font-medium mt-1`

### Indian Currency & Number Rules
- Apply `tabular-nums` (`font-variant-numeric: tabular-nums`) to **every** price, stock count, phone number, receipt ID, and table column so digits line up cleanly.
- Format all INR values using `en-IN` grouping (`₹1,25,000` / `₹385`):
  ```ts
  export function formatINR(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(amount);
  }
  ```

---

## 4. Layout, Grids & Touch Targets

### Containers & Breakpoints
- **Page Container:** `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`
- **Vertical Rhythm:** `py-4 md:py-6` (always include `pb-24 md:pb-8` on authenticated mobile pages so the fixed bottom nav never overlaps content).
- **Breakpoints:** Mobile default (`< 640px`), `sm` (`640px`), `md` (`768px`), `lg` (`1024px`), `xl` (`1280px`).

### Standard Grids
- **Contractor Marketplace Grid:** `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4`
- **Dealer Dashboard KPI Row:** `grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4`
- **Form Container (Auth, Add Material, Profile):** `max-w-2xl mx-auto bg-white border border-slate-200 rounded-xl p-5 md:p-6`

### Borders, Radii & Mobile Sizing
- **Cards & Panels:** `rounded-xl border border-slate-200 bg-white` (no heavy drop shadows).
- **Buttons, Inputs & Selects:** `rounded-lg`, minimum height **`h-11` (`44px`)** on mobile for comfortable thumb tapping.
- **Icon-Only Action Buttons:** Minimum `w-11 h-11` (`44x44px`) hit area.
- **Status Badges:** `rounded-md px-2 py-0.5 text-xs font-semibold`.

---

## 5. Navigation Architecture (Role-Based)

### Public Header (Logged Out)
- `h-16 bg-white border-b border-slate-200`
- **Left:** MATLYNX brand mark (solid geometric cube/grid icon in `#1D4ED8` + bold `#0F172A` wordmark).
- **Right:** `Log In` (`border border-slate-300 text-slate-800 hover:bg-slate-50`) and `Register` (`bg-blue-700 text-white hover:bg-blue-800`).

### Desktop Top Bar (`hidden md:block sticky top-0 z-30 h-16 bg-white border-b border-slate-200`)
- **Contractor Links:** `Marketplace`, `My Inquiries`, `Profile`
- **Dealer Links:** `Dashboard`, `My Materials`, `+ Add Material`, `Shop Profile`
- **Admin Links:** `Overview`, `Users`, `Listings`
- **Active Nav Item:** `text-blue-700 font-semibold border-b-2 border-blue-700 h-16 flex items-center`
- **Right Cluster:** User Name + Role Pill (`bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold px-2.5 py-1 rounded-md`) + `Logout` button.

### Mobile Navigation (`md:hidden`)
1. **Top Bar (`sticky top-0 z-30 h-14 bg-white border-b border-slate-200 px-4 flex items-center justify-between`):**
   - Left: MATLYNX Logo.
   - Right: Role badge + Logout button.
2. **Bottom Tab Bar (`fixed bottom-0 inset-x-0 z-30 h-16 bg-white border-t border-slate-200 grid grid-cols-3`):**
   - **Contractor Tabs:** `Marketplace` | `Inquiries` | `Profile`
   - **Dealer Tabs:** `Dashboard` | `Add Material` | `Profile`
   - Active tab: `text-blue-700 font-semibold` icon + label. Inactive tab: `text-slate-500`.

---

## 6. Screen-by-Screen Specifications

### A. Landing / Home View
Clean, direct B2B entry—no marketing filler:
- **Hero Section (`bg-white border-b border-slate-200 py-8 md:py-12`):**
  - Clear headline: *"Compare Construction Material Prices. Contact Dealers Directly."*
  - Subtext: *"Browse live rates from verified local dealers, generate inquiry receipts, and connect instantly on WhatsApp."*
  - Two buttons (`flex flex-col sm:flex-row gap-3`): **`Browse Materials`** (`bg-blue-700 text-white`) and **`List Your Shop (Dealer)`** (`border border-blue-700 text-blue-700 bg-white`).
- **Category Quick-Browse Grid:** Clean white tiles (`border border-slate-200 rounded-lg p-3 hover:border-blue-600`) for Cement, Steel, Bricks, Sand, Aggregates, Blocks, Plumbing, Electrical, Paints, Tiles.

### B. Authentication Pages (`/login`, `/register`, `/forgot-password`)
- **Wrapper:** Centered `max-w-md w-full bg-white border border-slate-200 rounded-xl p-6` on `#F8FAFC`.
- **Account Type Selector (Register):**
  - Two side-by-side clickable cards (`grid-cols-2 gap-3`):
    - **Contractor:** *"Buying materials for projects"*
    - **Dealer:** *"Selling materials from my shop"*
  - Selected: `border-2 border-blue-700 bg-blue-50 text-blue-900`.
  - Unselected: `border border-slate-200 bg-white text-slate-700`.
- **Fields:** Full Name, Phone Number (`+91` prefix), Email, City, Password (with show/hide eye toggle), Confirm Password.
- **Error Handling:** Inline `#DC2626` message directly under the invalid field + top alert banner for auth errors (e.g., invalid credentials).

---

### C. Contractor Marketplace (`/marketplace`)

#### 1. Sticky Search & Filter Bar
- Positioned below top bar (`bg-white border-b border-slate-200 py-3 sticky top-14 md:top-16 z-20`).
- **Controls:**
  - Search bar (`placeholder="Search cement, TMT steel, bricks, brand..."`) with clear `×` button.
  - Category filter (`All` + 11 standard categories).
  - City filter dropdown (dynamically populated from active dealers).
  - Sort selector (`Newest First`, `Price: Low to High`, `Price: High to Low`).
- **Active Filter Chips:** Show selected filters in `bg-blue-50 text-blue-700 border border-blue-200` with a one-tap `"Clear all"` link.

#### 2. Material Card Anatomy (4-Zone Layout)
Container: `bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between hover:border-blue-300 transition-colors`

1. **Image Zone (`aspect-[4/3] bg-slate-100 relative overflow-hidden`):**
   - Image (`w-full h-full object-cover`, `loading="lazy"`). Clean muted icon + category fallback if no image URL exists.
   - **Top-Left Badge:** Category (`bg-white/95 text-slate-800 border border-slate-200 text-[11px] font-semibold px-2 py-0.5 rounded`).
   - **Top-Right Badge:** `In Stock` (`bg-green-100 text-green-800 text-[11px] font-semibold px-2 py-0.5 rounded`). *(Paused listings must never appear in contractor search results).*
2. **Identity Zone (`p-3.5 pb-2`):**
   - Optional Brand (`text-[11px] font-semibold uppercase tracking-wider text-slate-500 truncate`).
   - Material Name (`text-[15px] font-semibold text-slate-900 line-clamp-2 mt-0.5`).
3. **Price & Dealer Zone (`px-3.5 pb-3 space-y-1.5`):**
   - **Price Line:** `₹385` (`text-xl font-bold text-blue-700 tabular-nums`) + `/ Bag` (`text-xs font-medium text-slate-500`).
   - **Available Qty:** `Available: 450 Bags` (`text-xs text-slate-600 tabular-nums`).
   - **Dealer Location:** Shop Name (`font-medium text-slate-800 truncate`) + City (`text-xs text-slate-500`).
4. **Action Bar (`p-3 pt-2.5 border-t border-slate-100 grid grid-cols-2 gap-2`):**
   - **Left (`View / Inquiry`):** `h-10 rounded-lg border border-blue-700 text-blue-700 bg-white hover:bg-blue-50 text-xs font-semibold flex items-center justify-center`.
   - **Right (`WhatsApp`):** `h-10 rounded-lg bg-green-600 hover:bg-green-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5`. *(Fetches dealer's registered WhatsApp number dynamically).*

---

### D. Material Detail, Dealer Shop Info & Inquiry Generator (`/materials/:id`)

#### Layout (`grid grid-cols-1 lg:grid-cols-12 gap-6`)
- **Left Column (`lg:col-span-7`):**
  - Main image (`aspect-[4/3] w-full rounded-xl border border-slate-200 bg-slate-100 object-cover`).
  - Thumbnail strip below (`flex gap-2 overflow-x-auto`) if multiple images exist; active thumbnail has `ring-2 ring-blue-700`.
  - Material description panel (`bg-white border border-slate-200 rounded-xl p-5 mt-4`).
- **Right Column (`lg:col-span-5 space-y-4`):**
  - **Title & Price Card (`bg-white border border-slate-200 rounded-xl p-5`):**
    - Category badge + Brand + Material Title (`text-xl md:text-2xl font-bold text-slate-900`).
    - Price highlight box (`bg-blue-50 border border-blue-200 rounded-lg p-3.5 mt-3`):
      - `₹385` (`text-2xl font-bold text-blue-700 tabular-nums`) `/ Bag`
      - Stock status: `450 Bags available`
  - **Inquiry Calculator Card (`bg-white border border-slate-200 rounded-xl p-5`):**
    - Label: `Enter Required Quantity`
    - Input with inline unit badge on right (e.g., `Bags`), numeric validation (`> 0`).
    - Live calculation row (`bg-slate-50 border border-slate-200 rounded-lg p-3 mt-3 flex justify-between items-center`):
      - `Estimated Total` → `₹38,500` (`text-lg font-bold text-slate-900 tabular-nums`)
    - Primary CTA: **`Generate Inquiry Receipt`** (`w-full h-11 mt-3 bg-blue-700 hover:bg-blue-800 text-white font-semibold rounded-lg`).
  - **Dealer Info Card (`bg-white border border-slate-200 rounded-xl p-5`):**
    - Shop image (`w-12 h-12 rounded-lg object-cover border border-slate-200`), Shop Name, Dealer Name, Address, City, PIN code.
    - `View all materials from this dealer →` (`text-blue-700 text-sm font-medium`).
    - Direct Contact Buttons (`grid grid-cols-2 gap-3 mt-4`):
      - `Call Dealer` (`tel:` link, `border border-slate-300 text-slate-900 hover:bg-slate-50 h-11 rounded-lg`)
      - `WhatsApp` (`https://wa.me/...`, `bg-green-600 hover:bg-green-700 text-white h-11 rounded-lg`)

---

### E. Inquiry Receipt Preview & Print/PDF Sheet (`/inquiries/:id`)

Styled strictly as a crisp white quotation document—never a dark or marketing-styled web widget.

- **Toolbar (`print:hidden max-w-2xl mx-auto mb-4 flex flex-wrap justify-between gap-3`):**
  - Left: `← Back`
  - Right: **`Download PDF`** (`bg-blue-700 hover:bg-blue-800 text-white h-11 px-4 rounded-lg`) + **`Share on WhatsApp`** (`bg-green-600 hover:bg-green-700 text-white h-11 px-4 rounded-lg`).
- **Receipt Document (`receipt-sheet bg-white border border-slate-300 rounded-none sm:rounded-xl max-w-2xl mx-auto overflow-hidden`):**
  1. **Header Band (`border-b-2 border-blue-900 p-6 flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3`):**
     - Left: MATLYNX Logo + `"MATERIAL INQUIRY RECEIPT"` (`text-xs font-bold tracking-wider uppercase text-blue-800 mt-1`).
     - Right: Receipt ID (`font-mono text-sm font-bold text-slate-900`, e.g., `MLNX-20261123-1042`) + Timestamp (`text-xs text-slate-500 tabular-nums`).
  2. **Parties Block (`grid grid-cols-1 sm:grid-cols-2 gap-4 p-6 bg-slate-50 border-b border-slate-200 text-sm`):**
     - **Contractor (Inquiry By):** Name, Phone (`tabular-nums`).
     - **Dealer (Supplier):** Shop Name, Dealer Name, Phone (`tabular-nums`), Full Shop Address, City, PIN.
  3. **Itemized Snapshot Table (`p-6`):**
     - 3 clean columns so mobile views never clip:
       - `Material` (Name + Category)
       - `Rate × Qty` (`₹385 × 100 Bags`, `tabular-nums`)
       - `Estimated Total` (`₹38,500`, `tabular-nums text-right font-semibold`)
     - **Total Summary Bar (`bg-blue-50 border-t-2 border-blue-900 p-4 flex justify-between items-center mt-4 rounded-b-lg`):**
       - `Estimated Total` (`font-semibold text-slate-900`)
       - `₹38,500` (`text-xl font-bold text-blue-900 tabular-nums`)
  4. **Mandatory Legal Disclaimer Footer (`px-6 py-4 border-t border-slate-200 text-[11px] leading-relaxed text-slate-500`):**
     > "This is an inquiry receipt generated through MATLYNX. It is not a payment confirmation or final tax invoice. Final pricing, availability, transportation, taxes and order terms must be confirmed directly with the dealer."

---

### F. Dealer Dashboard & Material Management (`/dealer/*`)

#### 1. Dealer Dashboard (`/dealer/dashboard`)
- **Top Header:** Shop Name + **`+ Add Material`** button (`bg-blue-700 hover:bg-blue-800 text-white h-11 px-4 rounded-lg font-semibold`).
- **KPI Grid (`grid-cols-2 lg:grid-cols-4 gap-3`):**
  - `Total Materials` (`text-slate-900`)
  - `Active Listings` (`text-green-700`)
  - `Paused Listings` (`text-amber-700`)
  - `Inquiries Received` (`text-blue-700`)
  - Card style: `bg-white border border-slate-200 rounded-xl p-4` with `text-xs font-medium text-slate-500` label and `text-2xl font-bold tabular-nums mt-1` metric.
- **My Materials Section:**
  - Status Filter Tabs: `All` | `Active` | `Paused` + inline search input.
  - **Desktop Table (`hidden md:block`):** Thumbnail + Name, Category, Price/Unit (`tabular-nums`), Stock (`tabular-nums`), Status Toggle (`Active` / `Paused`), Edit & Delete buttons.
  - **Mobile Cards (`md:hidden space-y-3`):** Compact horizontal card with `64x64` thumbnail, Title, Price (`tabular-nums`), Stock, quick **Active/Pause toggle**, and `44x44` Edit / Delete buttons.

#### 2. Add / Edit Material Form (`/dealer/materials/new`, `/dealer/materials/:id/edit`)
- **Fields:**
  - Material Name (required)
  - Category (required select: `Cement`, `Steel`, `Bricks`, `Sand`, `Aggregates`, `Blocks`, `Plumbing materials`, `Electrical materials`, `Paints`, `Tiles`, `Other construction materials`)
  - Brand (optional)
  - Price (`> 0`, numeric) + Unit (`Bags`, `Kg`, `Ton`, `Piece`, `Cubic feet`, `Cubic metre`, `Bundle`, `Box`, `Load`) side-by-side (`grid-cols-2 gap-3`).
  - Quantity Available (numeric)
  - Availability Status (`Active` / `Paused` segmented selector)
  - Description (textarea)
  - **Image Upload Zone:**
    - Dashed dropzone (`border-2 border-dashed border-slate-300 hover:border-blue-600 rounded-xl p-6 text-center bg-slate-50`).
    - Explicit constraint hint: `"JPG, PNG, or WebP • Max 5MB per image"`.
    - Immediate preview thumbnails with `×` remove button.

#### 3. Dealer Profile & Contractor Profile Forms
- **Dealer Profile (`/dealer/profile`):** Shop image upload (`80x80` preview), Dealer Name, Shop Name, Phone Number, WhatsApp Number (with `"Same as Phone Number"` toggle), Email, Shop Address, City, State, PIN Code, Short Description, Categories Sold.
- **Contractor Profile (`/contractor/profile`):** Full Name, Phone Number, City, Address.

---

### G. Admin Panel (`/admin`)
High-clarity moderation interface protected strictly by server/database role verification:
- **Navigation Tabs:** `Overview` | `Users` | `Dealers` | `Contractors` | `All Listings`
- **Data Tables:** White cards with crisp `1px` borders, `py-3 px-4` rows, search bar, and role/status filter pills.
- **Moderation Controls:**
  - `Block / Unblock Account` button (triggers confirmation modal).
  - `Delete Listing` button for fake/spam entries (triggers confirmation modal).

---

## 7. Interactive States & Error Handling

1. **Loading Skeletons:**
   - Match the exact layout of Material Cards or Dashboard rows using `bg-slate-200 animate-pulse rounded`. Never use full-screen blocking spinners on initial page loads.
   - Inside submit buttons: show disabled state + inline spinner + active verb (`"Saving..."`, `"Uploading..."`, `"Generating..."`).
2. **Empty States:**
   - White bordered container (`bg-white border border-slate-200 rounded-xl p-8 text-center`).
   - Direct title + 1-line explanation + 1 blue action button (e.g., `"No materials match your search"` + `"Clear Filters"`).
3. **Destructive Confirmation Dialogs:**
   - Required before **Delete Material** or **Block User**:
     - Modal card (`bg-white rounded-xl border border-slate-200 p-6 max-w-sm w-full`).
     - Clear title + consequence note + `Cancel` (`border border-slate-300 text-slate-700`) and `Delete` / `Block` (`bg-red-600 hover:bg-red-700 text-white`).
4. **Toast Notifications:**
   - Top-right (desktop) / top-center (mobile) white card with `border-l-4`: `#16A34A` for success, `#DC2626` for errors. Auto-dismiss after 4 seconds.

---

## 8. Accessibility & Performance Standards

- **WCAG AA Contrast:** Minimum `4.5:1` for all text. Never use light blue (`blue-300`, `blue-400`) for readable text on white backgrounds; use `#1D4ED8` (`blue-700`) or `#1E40AF` (`blue-800`).
- **Focus Visibility:** Every interactive control must retain `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2`.
- **Zero Layout Shift (CLS):** Always wrap listing images in fixed `aspect-[4/3]` containers with explicit dimensions.
- **Screen Reader Labels:** Every icon-only button (close modal, delete, menu toggle, clear search) must include `aria-label`. All form inputs must link cleanly via `<label htmlFor="...">`.

---

## 9. Global CSS & Print Rules (`src/index.css`)

```css
@import "tailwindcss";

@layer base {
  html {
    font-family: 'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, sans-serif;
    background-color: #F8FAFC;
    color: #0F172A;
    -webkit-font-smoothing: antialiased;
  }

  .tabular-nums {
    font-variant-numeric: tabular-nums;
  }
}

@media print {
  body {
    background-color: #FFFFFF !important;
  }
  .print\:hidden {
    display: none !important;
  }
  .receipt-sheet {
    border: none !important;
    box-shadow: none !important;
    max-width: 100% !important;
    margin: 0 !important;
    padding: 0 !important;
  }
}
```
