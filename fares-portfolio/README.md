# Fares Mohamed — Backend .NET Developer Portfolio

Welcome to the source code repository of my personal portfolio. This is a high-end, premium developer portfolio website designed to showcase my experience, projects, skills, and achievements as a Backend .NET Developer. It is built using **Next.js**, **three.js**, **GSAP**, and **Framer Motion** to deliver a cutting-edge interactive user experience.

---

## ✨ Features & Interactive Details

### 🧊 3D Scenes
* **Travelling Graduation Cap:** Rises out of the book at the end of the hero video and follows the visitor down the page, from one `CapStop` to the next, until it lands on my name in the footer.
* **Clean Architecture Tour (Architecture):** Four nested shells that come apart as you scroll, one layer at a time: API, Infrastructure, Application, Domain. It ends with a dive into the core.
* **Follow a Request (Architecture):** The e-commerce microservices platform in 3D. Pick what a shopper does and watch the request cross the gateway, services, RabbitMQ and databases.
* **Graduation Story:** The cap turns to show its gold lettering, then settles on the bound project book.
* **Fallbacks:** The scenes load only when they are near the screen. Visitors without WebGL or who prefer reduced motion get static layouts.

### 🎨 Visual Aesthetics & Custom Animations
* **Scroll-Driven Hero Video:** The video plays as you scroll and rewinds as you scroll back, with my name standing behind the person in it. The footage started as a Higgsfield AI clip, then was relit and composited with the book light, the gold dust and the 3D cap. Phones get their own portrait version.
* **Handwritten Signature Loader:** My signature draws itself in gold while the page loads, then the dark opens onto the hero.
* **Gold Dust Cursor:** A gold dot that leaves fine gold particles behind it, on mouse and touch.
* **Scroll-Linked Sections:** Every section has its own entrance: the photo opens like a curtain, career entries swing in around the gold line, project cards stand up in 3D.

### 📱 Responsive Navigation
* **Fixed Header:** The search and menu buttons stay at the top of the screen on every device. On wide screens the section links sit beside them until you scroll.
* **Command Palette:** Press `Ctrl+K` (or `Cmd+K`) to jump to a section, open my CV or copy my email.
* **Mobile Ready:** Phones get the same scenes and animations as desktop.

### 💼 Professional Assets & Sections
* **Services:** Backend and microservices architecture, database and performance engineering, and cloud, DevOps and observability.
* **Experience:** Timeline with company logos (Tawjeh, Fodwa Shop, DEPI, Link Development, Route) that link to each company on LinkedIn.
* **Achievements:** 2nd place in the DEPI competition, ECPC, and my Computer Science degree.
* **Projects:** Filter by microservices, Web APIs, MVC or full-stack. Each project opens its details, with links to the code, live demo or Swagger where available.
* **Resume Download:** Direct integration allowing visitors to open my CV (`cv.pdf`) directly from the Hero section.

---

## 🛠️ Tech Stack

* **Framework:** Next.js 16 (App Router, static export) and React 19
* **Styling:** Tailwind CSS v4
* **3D:** three.js, React Three Fiber and drei
* **Animation Suite:**
  * GSAP (GreenSock Animation Platform) + ScrollTrigger
  * Framer Motion (scroll-linked scenes and the custom cursor)
* **Components:** ui-sdk (dialogs, command palette, toasts)
* **Icons:** Lucide React and custom SVGs

---

## 🚀 Getting Started

To run the development server locally:

```bash
# Navigate to the portfolio folder
cd fares-portfolio

# Install dependencies
npm install

# Run the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the live site.

### 🏗️ Production Build

To build the optimized static production bundle:

```bash
npm run build
```

### ✅ Checks

```bash
npm run lint
npm test
```
