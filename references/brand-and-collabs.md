# Kafka (كافكا) Brand Identity, Collabs & Zine Poster Playbook

Read this file whenever creating **Kafka** social posts (`4:5`), pop-up / event announcements, brand collaborations, stylized illustrated teasers, or animating zine-style launch Reels.

---

## 1. Kafka Brand Identity Profile

- **Brand Name & Mark:** **Kafka** — circular crimson badge (`#DC2626` / `#9E111B`) with crisp white Urdu/Arabic calligraphic script **`كافكا`**. Always preserve accurate calligraphy (`ك + ا + ف + ك + ا` with dot over `ف`) and true circular geometry (never oval/squished).
- **Product Lines:**
  - **Clothing:** Jackets, caps, pants, tees, sweatshirts.
  - **Accessories:** Fragrances, testers, stitched canvas tote bags.
- **Core Palette:** **White & Red** (warm vintage cream `#F3EDE0` / gallery off-white `#F7F6F3` + matte crimson `#9E111B` / hero red `#DC2626` + charcoal ink `#1A1817`).
- **Golden Rule (From ITU EconQuest & Caffinity Audits):** **Always signal what Kafka sells.** Never ship a logo-only announcement with zero visual cue of apparel, caps, or fragrances—first-time viewers should immediately recognize clothing + scents.

---

## 2. Co-Branding & Collaboration Restraint Rules

Learned from real campaign audits (**Kafka × ITU EconQuest '26** and **Kafka × Caffinity Central Park Opening**):

1. **90/10 Palette Restraint (No 50/50 Clashes):** Do **not** let a partner's template (e.g., yellow/navy/checkerboard) or a loud 50/50 bright split swallow Kafka's identity. Keep **~90%** in Kafka's low-saturation **Crimson / Cream / Ink** aesthetic and introduce **only ~5–10% muted partner accent** (e.g., Caffinity's muted slate-blue `#325A96` on a coffee cup stripe and map pin).
2. **Low Saturation & Visual Calm:** Prefer matte, paper-grained, vintage-print tones over bright neon/primary saturation. Keep compositions focused on **one iconic hero cluster**—never cram a full busy room of 6+ competing props.
3. **Compact Top-Left Co-Brand Lockup:** For collabs, place a **small, short, true-circle** `كافكا × Partner` lockup in the **top-left corner** so the giant headline and hero centerpiece dominate the frame.
4. **Ruthless Copy Minimalism (No Boxes, No Filler Lines):**
   - **No boxed footer tables or heavy split banners** around Date/Location—typeset metadata cleanly and directly over the lower foreground/dark fabric or crimson ground.
   - **No redundant filler lines** (skip `"POP-UP STALL ANNOUNCEMENT"`, skip repeating `"Kafka Pop-Up at X Grand Opening"` when the headline + eyebrow already say it).
   - **No invented or unconfirmed hours/timing:** Only show Date & Location unless the user explicitly provides stall hours.
   - **One unified font family** across all metadata rows (never mix 3 different weights/typefaces across date/time/location).

---

## 3. Approved **Crimson Zine** 6-Layer Architecture (`4:5` Posters & Reels)

Validated in `kafka-caffinity-post/kafka_x_caffinity_popup_v3_4x5.png` (exact `1080×1350`):

| Layer (Back → Front) | Visual Spec |
| :--- | :--- |
| **1. Background** | Matte deep vintage crimson (`#9E111B` → `#8A0D16`), subtle organic tonal contour waves + fine tactile paper grain. |
| **2. Top-Left Mark + Micro-Eyebrow** | Compact true-circle `كافكا × Partner` lockup in top-left corner; centered tracked cream micro-line below (`• EVENT NAME •`). |
| **3. Giant Sculptural Display Type** | 2-line ultra-chunky bulbous retro-modern cream display font (`#F3EDE0`, ~88% canvas width, tight leading, e.g. `KAFKA` / `POP-UP`). Positioned **behind** the upper cutout so the hero overlaps the lower half of Line 2. |
| **4. Paper-Cutout Hero Centerpiece** | Stylized 2D editorial/animated illustration (for initial no-photo teasers: expressive streetwear character interacting with both brands—e.g. sipping partner coffee in one hand + holding Kafka fragrance bottle in the other, plus only a **subtle side glimpse** of the clothing rack, cap & stitched tote). Wrapped in a **crisp hand-cut angular cream paper border** extending down to the bottom edge. |
| **5. Lower Foreground CTA** | Matching chunky cream display line (`VISIT OUR STALL`) floating cleanly **over** the dark lower torso/foreground of the cutout. |
| **6. Unboxed Event Details** | Clean single-font cream sans-serif directly over the bottom foreground: Date (`THIS FRIDAY / Dec 11th`) + Location (`TOTAL PARCO / Central Park, Gate No.2`) with minimal icons (tiny muted partner accent on pin). Zero boxes. |

---

## 4. Exact `4:5` Delivery & Surgical Post-Production QA

When generating illustrated social posts or cover frames via AI image generation:

1. **Exact `4:5` (`1080×1350`) Pipeline:** Image generators typically output `3:4` (`864×1152`). Leave pure matte background along the left/right edges so you can **seamlessly mirror-extend left & right edges (`+28px` each → `920×1150`)** and Lanczos-upscale to **`1080×1350`**—preserving generous top/bottom margins around corner logos and footer text instead of cramping them with a tight vertical crop.
2. **Mandatory Static/Illustration QA Checklist (Inspect via `read_file`):**
   - [ ] **Zero Typos:** Audit every letter on the poster (historically caught `DISCOCUNTS` and `POR-UP`!).
   - [ ] **Cutout-vs-Letter Separation:** Verify white/cream paper-cutout borders do **not** fuse visually into cream display letters (e.g., turning `P` into an optical `R`). Keep a clear crimson separation gap under curved bowls.
   - [ ] **Deterministic Local Repair:** When an image model fails after 2–3 attempts on a tiny local letter or edge defect, fix it deterministically in Python/Pillow using grain-matched local background sampling rather than re-rolling and breaking good anatomy.
   - [ ] **Anatomy & Logos:** Strictly 2 natural arms/hands on characters (zero floating hands); crisp `كافكا` calligraphy and circular partner crest.
   - [ ] **Non-Destructive Exports:** Save versioned files (`v1`, `v2`, `v3`) as both **high-res PNG** and **Instagram JPG (quality 95, `subsampling=0`)**.

---

## 5. Active Partner & Reference Log

- **Caffinity (`CAFFINITY · LHR · 2025 · COFFEE CULTURE COMMUNITY`):**
  - Offering: Specialty coffee, teas, cakes & pastries (24H service).
  - Brand theme: White & Blue; circular sunbeam coffee-bean crest.
  - 2nd Branch Launch: **Total Parco — Central Park, Gate No. 2, Lahore** (**This Friday, Dec 11th**).
  - Approved final post: `kafka-caffinity-post/kafka_x_caffinity_popup_v3_4x5.png` (and `.jpg`).
