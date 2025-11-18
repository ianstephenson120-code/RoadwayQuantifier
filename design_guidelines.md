# Roadway Plan Sheet Analysis - Design Guidelines

## Design Approach

**Selected System**: Material Design-inspired approach optimized for data-intensive professional applications

**Core Principles**: 
- Clarity and efficiency for construction professionals
- Structured hierarchy for complex multi-phase data
- Scannable interfaces for rapid information processing
- Professional credibility through purposeful restraint

---

## Typography System

**Font Families**:
- Primary: Inter (headings, UI labels, data tables)
- Monospace: JetBrains Mono (measurements, quantities, technical data)

**Scale & Usage**:
- Page titles: text-3xl font-bold
- Section headers: text-xl font-semibold  
- Subsection headers: text-lg font-medium
- Body text: text-base
- Data labels: text-sm font-medium
- Secondary text: text-sm
- Table data: text-sm (monospace for numerical values)

---

## Layout System

**Spacing Primitives**: Use Tailwind units of 2, 4, 6, 8, and 12 consistently
- Component padding: p-6 or p-8
- Section gaps: gap-6 or gap-8
- Card spacing: space-y-4
- Tight groupings: gap-2 or gap-4

**Container Strategy**:
- Main content: max-w-7xl mx-auto px-6
- Full-width panels: w-full with inner max-w-7xl
- Sidebar panels: w-80 fixed height

---

## Component Library

### File Upload Zone
- Large dropzone area (min-h-64) with dashed border
- Upload icon centered with supporting text
- File type indicators (PDF, PNG, JPG accepted)
- Progress indicators for multi-file uploads
- Thumbnail preview grid (grid-cols-4 md:grid-cols-6 lg:grid-cols-8)

### Page Organization Interface
- Two-column layout: Page thumbnails (left) + Category assignment (right)
- Thumbnail grid with page numbers overlay
- Multi-select checkboxes for batch categorization
- Category chips with distinct visual treatment
- Drag-and-drop reordering capability

### Phase Definition Panel
- Accordion-style phase sections
- Phase header with edit/delete controls
- Page number tags showing assigned sheets
- Add phase button prominently placed
- Phase summary counts (total pages, categories)

### Analysis Results Display
- Tabbed interface for phase navigation
- Nested table structure: Phase > Category > Line items
- Measurement columns with units (LF, SF, CY, EA)
- Subtotal rows with emphasized styling
- Grand total summary card at top

### Data Tables
- Striped rows for readability
- Fixed header on scroll
- Sort indicators on column headers
- Right-aligned numerical data
- Unit labels in column headers
- Hover state for row selection

### Action Buttons
- Primary CTA: Large button (px-8 py-3) for "Analyze Plans"
- Secondary actions: Standard size (px-4 py-2)
- Icon + text combinations for clarity
- Grouped button sets with gap-2 spacing

### Status Indicators
- Processing spinner with progress percentage
- Success/error toast notifications
- Category badges (rounded-full px-3 py-1)
- Phase status chips (active, complete, pending)

---

## Layout Structure

### Main Application Layout
Three-panel structure:
1. **Left Sidebar** (w-80): Navigation, phase selector, quick filters
2. **Center Content**: Primary workspace (file upload, results display)
3. **Right Panel** (conditional, w-96): Detail view, category assignment

### Upload Flow Layout
1. Upload zone (centered, max-w-4xl)
2. Uploaded files grid with thumbnails
3. Organization interface below upload zone
4. Fixed action bar at bottom with "Continue" button

### Results Layout
1. Summary cards row (grid-cols-3): Total quantities by major category
2. Phase tabs navigation
3. Collapsible category sections within each phase
4. Detailed line item tables
5. Export controls in header

---

## Information Hierarchy

**Visual Weight Priority**:
1. Phase totals and summary metrics (largest, boldest)
2. Category subtotals (medium weight)
3. Individual line items (standard weight)
4. Supporting metadata (smaller, lighter)

**Emphasis Techniques**:
- Background shading for totals rows
- Borders to separate major sections
- Icon indicators for item types (linear/area/count)
- Badge styling for phase/category labels

---

## Interaction Patterns

- Click thumbnails to view full-size page
- Checkbox selection for multi-page operations
- Inline editing for phase names
- Expandable/collapsible sections for data organization
- Keyboard shortcuts for power users (documented)
- Contextual help tooltips for technical terms

---

## Images

**None required** - This is a data-driven application where user-uploaded plan sheets are the primary visual content. The interface focuses on efficient data organization and display rather than marketing imagery.

---

## Responsive Behavior

- Desktop (lg): Three-panel layout
- Tablet (md): Collapsible sidebar, two-column tables
- Mobile: Stacked single column, horizontal scroll for tables, bottom sheet for actions