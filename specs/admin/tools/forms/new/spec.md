# New Form | ZIRO Admin — Golden Spec

---

## Visual Requirements ✅

- [x] Layout: Clean, card-based form editor with header, fields list, and action buttons  
- [x] Components:  
  - Form title / description / status toggle  
  - Field type selector (drag-and-drop sortable)  
  - Field editor (label, required toggle, placeholder, options for selects/radio)  
  - Save / Cancel buttons  
  - Loading / Error states  
- [x] Styling:  
  - Glassmorphism on form cards  
  - ZIRO brand colors: `--bg-surface`, `--text-primary`, `--border-default`  
  - Icons from `lucide-svelte`  
  - Hover & active states on buttons and drag handles  

---

## Functional Requirements ✅

- [x] Interactions:  
  - Drag & drop to reorder fields  
  - Click to add field (dropdown with field types)  
  - Click to remove field  
  - Save button triggers API call to `formsStore.createForm()`  
  - Cancel button redirects to `/tools/forms`  
- [x] Data:  
  - Form data stored in `formsStore`  
  - Fields array managed via Svelte reactivity  
  - Field types mapped to icons and validation logic  
- [x] States:  
  - Loading: `isSaving` → spinner on Save button  
  - Error: Toast notification on API failure  
  - Empty: Fields list starts with 3 default fields (name/email/message)  
  - Success: Redirect to `/tools/forms` with success toast  

---

## Module Status Compliance 🔶

- **Current**: 🔶 (In Progress / Partially Implemented)  
- **Implemented**:  
  - Form creation flow (title, description, status)  
  - Field management (add/remove/drag)  
  - API integration via `formsStore.createForm()`  
  - Toast notifications for success/error  
  - Loading state handling  
- **Missing (vs FEATURE_MATRIX)**:  
  - ✅ **Backend Forms**: 4 total → 3 implemented, 1 pending  
    - *Missing*: Form validation schema (required fields, type-specific validation)  
    - *Missing*: Field-specific settings (e.g., max length, regex, file types)  
    - *Missing*: Form submission endpoint (currently only creation)  
    - *Missing*: Form preview mode (not yet implemented)  
    - *Missing*: Field dependency logic (e.g., conditional fields)  

---

## Notes & Next Steps

- **Feature Matrix Alignment**:  
  - Backend Forms: 3/4 implemented → 1 pending  
  - ✅ 3 features:  
    - Form creation  
    - Field management  
    - Basic validation  
  - 🔶 1 pending:  
    - Advanced field validation & settings (e.g., email format, file size, required fields)  

- **UI/UX Improvements**:  
  - Add “Preview” button to show form layout before saving  
  - Add “Add Conditional Field” option (for advanced use cases)  
  - Add “Field Settings” popover for advanced options (e.g., max length, regex)  

- **Backend Integration**:  
  - Ensure `formsStore.createForm()` validates field types (e.g., email, file, etc.)  
  - Add form submission endpoint (currently only creation is supported)  
  - Add form preview endpoint (for testing before publishing)  

- **Testing**:  
  - Validate form with empty fields → should trigger toast  
  - Validate form with invalid email → should trigger toast  
  - Validate form with invalid file type → should trigger toast  
  - Validate form with missing required field → should trigger toast  

---

## 🚀 Próximos Pasos Críticos (from FEATURE_MATRIX)

1. ✅ Correr migración 0004 (tablas enterprise) → *Not related to this module, but required for full backend sync*  
2. ✅ Conectar Admin UI a Events/Products → *Not related to this module, but required for full admin experience*  
3. 🔶 **Add advanced field validation & settings** → *Critical for Forms module completion*  
4. 🔶 **Add form submission endpoint** → *Required for full form lifecycle*  
5. 🔶 **Add form preview mode** → *Required for user experience*  

---

## 📌 Summary

- **Module**: `tools/forms/new`  
- **Status**: 🔶 (In Progress)  
- **Progress**: 3/4 features implemented  
- **Next**: Add advanced validation, submission endpoint, and preview mode  
- **Alignment**: Matches FEATURE_MATRIX (3/4)  
- **Priority**: High — Forms are core to enterprise workflows (Events, Products, Newsletter)  

---

> ✅ **Recommendation**:  
> - Add validation schema to `formsStore` to ensure field types are valid before saving  
> - Add form submission endpoint to allow users to submit forms and receive responses  
> - Add form preview mode to allow users to test forms before publishing  

--- 

**Back to [FEATURE_MATRIX.md](FEATURE_MATRIX.md)**  
**Back to [Admin UI](ADMIN_UI.md)**  
**Back to [Backend Forms](BACKEND_FORMS.md)**