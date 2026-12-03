# P3 Project Status & Implementation Plan

## ✅ Completed
1. **Project Structure Created**
   - Created `P3-work/project/game` directory
   - Copied W3.10 reference starter as baseline
   - Set up evidence directory with templates

2. **Dependencies Installed**
   - Node.js v26.11.1 verified
   - npm packages installed (3 packages)
   - 0 vulnerabilities found

3. **Baseline Tests Passing**
   - All 29 tests PASS ✓
   - Test suite includes:
     - H01: Permitted moves accepted from model
     - H02: Fallback strategies for invalid moves
     - H03: Malformed response handling
     - H04: Timeout and provider failure handling
     - H05: Terminal state handling (won/lost)
     - H06: Legal validation checks
     - Signal: Instrumentation checks

4. **Development Server**
   - Started on http://127.0.0.1:4310
   - Running in success mode
   - Ready for testing

## 📋 P3 Requirements (540 minutes total)

### Requirement 1: Implement Hint Feature with Contextual Hints
- [ ] Implement hint system that shows allowed moves for current state
- [ ] Display contextual help explaining why hint is permitted
- [ ] Ensure hint continues to work even if model/advice fails
- [ ] Add fallback behavior when hint request fails

### Requirement 2: Refactor Bounded Component
- [ ] Identify one browser component to refactor
- [ ] Extract into independently testable function
- [ ] Define clear interface/contract
- [ ] Add acceptance tests for the refactored component

### Requirement 3: Handle Advice Failures Gracefully
- [ ] Demonstrate game play continues when advice fails
- [ ] Show fallback hint (allowed moves list)
- [ ] Log failures for evaluation record
- [ ] Update UI state appropriately

### Requirement 4: Evidence & Documentation
- [ ] `evidence.md`: Milestone checkpoints with commands and results
- [ ] `evaluation-record.md`: Representative advice cases (legal vs useful)
- [ ] `browser-checks.md`: Real-browser observations
- [ ] `review-record.md`: Local PR/review record (if doing pair work)
- [ ] `assistance-record.md`: If using AI assistance, document it

### Requirement 5: Pair Work & Branch Strategy
- [ ] Work in personal branch
- [ ] Individual explanation/evidence for pair contribution
- [ ] Use only synthetic game state (local testing)

## 🎯 Next Steps

### Phase 1: Understand Current Implementation (30 min)
- Review `request-hint.ts` adapter
- Review `validation.ts` for hint validation rules
- Review `browser/client.mjs` for hint UI interaction
- Review test cases in `tests/evaluation.test.mjs`

### Phase 2: Display Allowed Moves (60 min)
- Create new component: `AllowedMovesDisplay`
- Extract show logic from hints
- Display current allowed moves in UI
- Add styling for allowed moves

### Phase 3: Enhance Hint with Context (60 min)
- Enhance hint to include reason why move is allowed
- Handle different move categories (treasure required, exit-only, etc.)
- Add explanation generation

### Phase 4: Implement Fallback Hint (60 min)
- Create `FallbackHint` component
- Show allowed moves when model fails
- Track fallback events in signals
- Test timeout and error scenarios

### Phase 5: Add Acceptance Tests (60 min)
- Write tests for `AllowedMovesDisplay` component
- Write tests for hint flow with failures
- Write tests for fallback behavior
- Verify all 29 baseline tests still pass

### Phase 6: Browser Validation (45 min)
- Manual testing in browser
- Test server unavailability handling
- Test stale state refresh
- Document in `browser-checks.md`

### Phase 7: Evaluation & Evidence (60 min)
- Document 4+ representative test cases in `evaluation-record.md`
- Create evidence.md with milestone checkpoints
- Document refactoring decision in review-record.md
- Create submission package

## 📂 Key Files to Modify/Create

### Core Components
- [ ] `src/hint-display.ts` - New: Display allowed moves
- [ ] `src/fallback-hint.ts` - New: Fallback strategy
- [ ] `browser/app.mjs` - Modify: Integrate hint display
- [ ] `tests/hint-flow.test.mjs` - New: Hint acceptance tests

### Evidence Documents
- [ ] `evidence/evidence.md` - Milestone log
- [ ] `evidence/evaluation-record.md` - Test cases
- [ ] `evidence/browser-checks.md` - Browser observations
- [ ] `evidence/review-record.md` - Pair review
- [ ] `evidence/assistance-record.md` - If using assistance

## 🚀 Server Status
- ✅ Running on http://127.0.0.1:4310
- ✅ Mode: success (deterministic responses)
- ✅ Ready for browser testing

## ⏰ Time Budget
- Baseline setup: 15 min ✓
- Phase 1-7 implementation: 405 min
- Submission prep: 120 min
- **Total: 540 min**

---

**Last Updated**: 2026-11-30 09:43 AM
**Current Phase**: Setup Complete - Ready to begin Phase 1
