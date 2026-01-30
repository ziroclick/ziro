# Onboarding Wizard — Golden Spec

## Visual Requirements
- [x] Layout: Clean, centered, full-width card with step-based flow (Welcome → Domain Input → Scan → Review)
- [x] Components: GlassCard, LiquidButton, GlossInput, Lucide icons (Globe, Upload, ArrowRight, Loader2, Check, Sparkles, X)
- [x] Styling: Glassmorphism with gradient text, soft shadows, rounded corners, consistent color palette (blue/purple accents)

## Functional Requirements
- [x] Interactions: 
  - Step navigation via button clicks
  - Domain input field (manual mode)
  - Transition animations (fade, fly)
  - Step state management via `onboardingStore`
- [x] Data: 
  - Stores domain input value
  - Tracks step state (`welcome`, `domain-check`, `scanning`, `review`)
  - Triggers next step on button click
- [x] States:
  - Loading state (via `Loader2` icon)
  - Error state (not implemented yet — placeholder)
  - Empty state (domain input required)
  - Success state (AI generation trigger)

## Module Status Compliance
- **Current**: ✅ Implemented (Partial)
- **Implemented**: 
  - Step 1 (Welcome) with two options: “I have a website” (scan) or “Start from scratch” (upload)
  - Step 2 (Domain Check) with manual input toggle
  - State management via `onboardingStore`
  - Visual transitions and component rendering
- **Missing (vs FEATURE_MATRIX)**:
  - ❌ No feature mapping to FEATURE_MATRIX (this is a UI module, not a backend feature)
  - ❌ No integration with scanning/uploading logic (next steps not implemented)
  - ❌ No AI generation or review step implemented
  - ❌ No error handling or validation (e.g., domain input required)

## Notes
- This module is **UI-only** and does not directly contribute to backend feature completeness.
- It is part of the **onboarding flow**, which is critical for user adoption and setup.
- Future work should include:
  - Connecting to scanning/uploading logic (backend API)
  - Adding AI generation step (review & generate)
  - Implementing validation and error states
  - Adding loading states for scanning/uploading

## Next Steps
1. Connect to scanning/uploading backend (via API Workers)
2. Implement AI generation step (review & generate)
3. Add validation and error handling
4. Add loading states for scanning/uploading

---

✅ **Module Status**: **Partial Implementation**  
📌 **Priority**: High (Critical for user onboarding)  
📌 **Feature Matrix Impact**: Not applicable (UI module)  
📌 **Next Step**: Connect to backend scanning logic (step 2 → step 3)