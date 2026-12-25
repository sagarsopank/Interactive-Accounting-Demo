import React, { useLayoutEffect, useRef, useState } from 'react';
import type { DemoStep } from '../types/demo';
import {
  computeCardAndArrowLayout,
  type LayoutRect,
  type PlacementSide,
  type WalkthroughLayoutResult,
} from '../utils/walkthroughLayout';

interface WalkthroughOverlayProps {
  step: DemoStep;
  stepIndex: number;
  totalSteps: number;
  stepLabel?: string;
  highlightTarget?: string;
  stageRef: React.RefObject<HTMLDivElement | null>;
  validationError: string | null;
  popupStateKey?: string;
  onHotspotClick?: () => void;
  hintVisible?: boolean;
  onToggleHint?: () => void;
  noteText?: string;
}

function toRelativeRect(el: Element, stageRect: DOMRect): LayoutRect {
  const r = el.getBoundingClientRect();
  return {
    left: r.left - stageRect.left,
    top: r.top - stageRect.top,
    width: r.width,
    height: r.height,
  };
}

function getPreferredSides(step: DemoStep, highlightTarget?: string): PlacementSide[] {
  if (highlightTarget === 'accept') return ['above', 'right', 'left', 'below'];
  if (step.screenType === 'gateway') return ['left', 'below', 'right', 'above'];
  if (step.screenType === 'company-menu') return ['right', 'below', 'above', 'left'];
  if (step.screenType === 'master-creation') return ['right', 'left', 'below', 'above'];
  if (step.screenType === 'group-creation') {
    if (highlightTarget === 'groupUnder') return ['below', 'left', 'right', 'above'];
    return ['below', 'right', 'left', 'above'];
  }
  if (step.screenType === 'tds-nature-creation') return ['right', 'below', 'above', 'left'];
  if (step.screenType === 'ledger-creation') {
    if (highlightTarget === 'ledgerPan') return ['left', 'below', 'above', 'right'];
    return ['below', 'right', 'left', 'above'];
  }
  if (step.screenType === 'voucher-journal' || step.screenType === 'voucher-payment') {
    if (highlightTarget === 'vchAcceptPopup') return ['left', 'above', 'below', 'right'];
    if (highlightTarget === 'vchNarration') return ['above', 'right', 'left', 'below'];
    if (highlightTarget?.includes('Amount') || highlightTarget === 'vchDate') {
      return ['left', 'below', 'above', 'right'];
    }
    return ['below', 'right', 'left', 'above'];
  }
  if (
    step.screenType === 'unit-creation' ||
    step.screenType === 'stock-group-creation' ||
    step.screenType === 'stock-category-creation' ||
    step.screenType === 'godown-creation' ||
    step.screenType === 'stock-item-creation'
  ) {
    return ['right', 'below', 'left', 'above'];
  }
  if (step.screenType === 'item-invoice-voucher') {
    if (highlightTarget === 'invNarration') return ['above', 'right', 'left', 'below'];
    if (highlightTarget === 'gaAccept') return ['above', 'right', 'left', 'below'];
    if (highlightTarget?.startsWith('ga')) return ['right', 'below', 'left', 'above'];
    if (highlightTarget === 'invDate' || highlightTarget?.startsWith('invQty-') || highlightTarget?.startsWith('invRate-')) {
      return ['below', 'left', 'right', 'above'];
    }
    return ['below', 'right', 'left', 'above'];
  }
  if (
    step.screenType === 'display-more-reports' ||
    step.screenType === 'statutory-reports' ||
    step.screenType === 'tds-reports'
  ) {
    return ['left', 'right', 'below', 'above'];
  }
  if (step.screenType === 'tds-outstandings') return ['below', 'above', 'right', 'left'];
  if (step.screenType === 'company-creation') {
    if (highlightTarget === 'companyName') return ['below', 'right', 'above', 'left'];
    if (highlightTarget === 'state') return ['below', 'right', 'left', 'above'];
    return ['right', 'below', 'left', 'above'];
  }
  if (step.screenType === 'gst-details') return ['below', 'right', 'left', 'above'];
  return ['right', 'below', 'left', 'above'];
}

function collectObstacles(
  stageEl: HTMLElement,
  stageRect: DOMRect,
  step: DemoStep,
  targetEl: Element,
  highlightTarget?: string,
): {
  obstacles: LayoutRect[];
  anchorRightOf: LayoutRect | null;
  secondaryBelowRect: LayoutRect | null;
  preferGentleBend: boolean;
} {
  const obstacles: LayoutRect[] = [];
  let anchorRightOf: LayoutRect | null = null;
  let secondaryBelowRect: LayoutRect | null = null;
  let preferGentleBend = false;

  // Keep open menu and nearby rows unobstructed; anchor right of the menu for menu steps.
  const openMenu = stageEl.querySelector('[role="menu"]');
  if (openMenu && step.screenType === 'company-menu') {
    const menuRect = toRelativeRect(openMenu, stageRect);
    obstacles.push(menuRect);
    anchorRightOf = menuRect;
  }

  // For Company Creation steps, keep State dropdown and FY date rows readable.
  if (step.screenType === 'company-creation') {
    const stateEl = stageEl.querySelector('#tally-state');
    const fyDatesEl = stageEl.querySelector('[data-keep-clear="fy-dates"]');
    const fyRow = fyDatesEl ? toRelativeRect(fyDatesEl, stageRect) : null;

    if (highlightTarget === 'companyName') {
      if (stateEl) {
        obstacles.push(toRelativeRect(stateEl, stageRect));
      }
      if (fyRow) {
        obstacles.push(fyRow);
        // Clear space below Company Name & Books beginning from, right of State dropdown
        if (stateEl) {
          const stateRect = toRelativeRect(stateEl, stageRect);
          secondaryBelowRect = {
            left: Math.max(fyRow.left, stateRect.left + stateRect.width + 24),
            top: fyRow.top + fyRow.height + 22,
            width: 0,
            height: 0,
          };
          preferGentleBend = true;
        }
      }
      // Keep the left form labels readable
      const companyLabel = stageEl.querySelector('label[for="tally-company-name"]');
      if (companyLabel) {
        obstacles.push(toRelativeRect(companyLabel, stageRect));
      }
    } else if (highlightTarget === 'fyFrom' && fyRow) {
      obstacles.push(fyRow);
      anchorRightOf = fyRow;
    } else if (highlightTarget === 'state') {
      const stateLabel = stageEl.querySelector('label[for="tally-state"]');
      if (stateLabel) obstacles.push(toRelativeRect(stateLabel, stageRect));
      if (fyRow) obstacles.push(fyRow);
      const stateListPanel = stageEl.querySelector('[data-keep-clear="state-list"]');
      if (stateListPanel) {
        obstacles.push(toRelativeRect(stateListPanel, stageRect));
      }
      // Keep the entire white Company Creation form bottom (Pincode/Mobile/E-mail/Base Currency) clear!
      const formPanel = stageEl.querySelector('[data-keep-clear="company-form-panel"]');
      if (formPanel) {
        obstacles.push(toRelativeRect(formPanel, stageRect));
      }
      const currencyRow = stageEl.querySelector('[data-keep-clear="company-base-currency"]');
      if (currencyRow) {
        obstacles.push(toRelativeRect(currencyRow, stageRect));
      }
    }
  }

  // For Select Company step, keep the entire Select Company list readable.
  if (highlightTarget === 'selectCompanyTarget') {
    const selectPanel = stageEl.querySelector('[data-keep-clear="select-company-panel"]');
    if (selectPanel) {
      const panelRect = toRelativeRect(selectPanel, stageRect);
      obstacles.push(panelRect);
      anchorRightOf = panelRect;
    }
  } else if (step.screenType === 'gateway') {
    // For Gateway step, keep Current Period & Company Name rows readable when possible.
    const leftPaneHeader = stageEl.querySelector('.border-r');
    if (leftPaneHeader && leftPaneHeader.children.length >= 3) {
      for (let i = 0; i < 3; i++) {
        obstacles.push(toRelativeRect(leftPaneHeader.children[i], stageRect));
      }
    }
  }

  // For centered statutory modals, anchor right of the modal (and any open Yes/No popup) so labels & options stay clear.
  if (
    step.screenType === 'f11-features' ||
    step.screenType === 'tds-details' ||
    step.screenType === 'person-responsible'
  ) {
    const modal = targetEl.closest('.shadow-lg');
    if (modal) {
      const modalRect = toRelativeRect(modal, stageRect);
      obstacles.push(modalRect);
      anchorRightOf = modalRect;
    }
    const yesNoPopup = stageEl.querySelector('[data-keep-clear="yesno-popup"]');
    if (yesNoPopup) {
      const popupRect = toRelativeRect(yesNoPopup, stageRect);
      obstacles.push(popupRect);
      if (anchorRightOf && popupRect.left + popupRect.width > anchorRightOf.left + anchorRightOf.width) {
        anchorRightOf = {
          left: anchorRightOf.left,
          top: Math.min(anchorRightOf.top, popupRect.top),
          width: popupRect.left + popupRect.width - anchorRightOf.left,
          height: Math.max(anchorRightOf.height, popupRect.height),
        };
      }
    }
  }

  // For GST Details, keep Registration Types popup and left/right columns clear.
  if (step.screenType === 'gst-details') {
    const leftCol = stageEl.querySelector('[data-keep-clear="gst-left-col"]');
    if (leftCol && highlightTarget === 'registrationType') {
      obstacles.push(toRelativeRect(leftCol, stageRect));
    }
    const popup = stageEl.querySelector('[data-keep-clear="reg-popup"]');
    if (popup) {
      const popupRect = toRelativeRect(popup, stageRect);
      obstacles.push(popupRect);
    }
    const gstinInput = stageEl.querySelector('#tally-gstin');
    if (gstinInput && highlightTarget === 'registrationType') {
      obstacles.push(toRelativeRect(gstinInput, stageRect));
    }
    const regSelect = stageEl.querySelector('#tally-reg-type');
    if (regSelect && highlightTarget === 'gstin') {
      obstacles.push(toRelativeRect(regSelect, stageRect));
      // Keep bottom of GST Details readable: place below/right of GSTIN
      const gstinRect = toRelativeRect(targetEl, stageRect);
      secondaryBelowRect = {
        left: gstinRect.left + gstinRect.width + 24,
        top: gstinRect.top + gstinRect.height + 24,
        width: 0,
        height: 0,
      };
    }
    // Keep the top e-Way Bill rows readable on the right side
    const modal = targetEl.closest('.shadow-lg');
    if (modal && highlightTarget !== 'accept') {
      const grids = modal.querySelectorAll('.grid > div');
      if (grids.length >= 2) {
        obstacles.push(toRelativeRect(grids[1], stageRect));
      }
    }
    if (modal && highlightTarget === 'registrationType') {
      const modalRect = toRelativeRect(modal, stageRect);
      anchorRightOf = null;
      secondaryBelowRect = {
        left: modalRect.left + modalRect.width - 252,
        top: modalRect.top + modalRect.height * 0.48,
        width: 0,
        height: 0,
      };
      preferGentleBend = true;
    }
  }

  // Never let the peach instruction card overlap TallyPrime's top bar or light-blue sub-header.
  const topBarEl = stageEl.querySelector('[data-keep-clear="tally-topbar"]');
  if (topBarEl) {
    obstacles.push(toRelativeRect(topBarEl, stageRect));
  }

  // Keep right-docked Module 2 searchable lists unobstructed at all times.
  const rightListEl = stageEl.querySelector('[data-keep-clear="right-list"]');
  if (rightListEl) {
    obstacles.push(toRelativeRect(rightListEl, stageRect));
  }

  // Master Creation / List of Masters overlay: anchor card cleanly to the right of the menu box.
  if (step.screenType === 'master-creation') {
    const masterListEl = stageEl.querySelector('[data-keep-clear="master-list"]');
    if (masterListEl) {
      const menuRect = toRelativeRect(masterListEl, stageRect);
      obstacles.push(menuRect);
      anchorRightOf = menuRect;
    }
  }

  // Group Creation: keep white left form unobstructed when possible.
  if (step.screenType === 'group-creation' && highlightTarget !== 'accept') {
    const groupPanel = stageEl.querySelector('[data-keep-clear="group-form-panel"]');
    const rightList = stageEl.querySelector('[data-keep-clear="right-list"]');
    if (groupPanel && !rightList) {
      const panelRect = toRelativeRect(groupPanel, stageRect);
      obstacles.push(panelRect);
      anchorRightOf = panelRect;
    }
  }

  // TDS Nature of Payment Creation: anchor card cleanly to the right of the top-left white panel.
  if (step.screenType === 'tds-nature-creation' && highlightTarget !== 'accept') {
    const nopPanelEl = stageEl.querySelector('[data-keep-clear="tds-nop-panel"]');
    if (nopPanelEl) {
      const panelRect = toRelativeRect(nopPanelEl, stageRect);
      obstacles.push(panelRect);
      anchorRightOf = panelRect;
    }
  }

  // Ledger Creation: keep any open Yes/No popup and Statutory Details labels/values readable.
  if (step.screenType === 'ledger-creation') {
    const yesNoPopup = stageEl.querySelector('[data-keep-clear="yesno-popup"]');
    if (yesNoPopup) {
      const popupRect = toRelativeRect(yesNoPopup, stageRect);
      obstacles.push(popupRect);
    }
    const ledgerNameLabel = stageEl.querySelector('label[for="ledger-name"]');
    if (ledgerNameLabel && highlightTarget === 'ledgerName') {
      obstacles.push(toRelativeRect(ledgerNameLabel, stageRect));
    }
    if (highlightTarget === 'ledgerUnder') {
      const statutoryBlock = stageEl.querySelector('[data-keep-clear="ledger-statutory"]');
      if (statutoryBlock) {
        obstacles.push(toRelativeRect(statutoryBlock, stageRect));
      }
    }
  }

  // Voucher Creation: keep Dr/Cr entry rows (for fixed Module 2 layouts) and Narration footer readable.
  if (step.screenType === 'voucher-journal' || step.screenType === 'voucher-payment') {
    const isDynamicVoucherTarget = Boolean(
      highlightTarget &&
        (highlightTarget === 'vchTypeBadge' ||
          highlightTarget === 'vchDate' ||
          highlightTarget === 'billRef' ||
          highlightTarget === 'vchNarration' ||
          highlightTarget === 'vchAcceptPopup' ||
          highlightTarget.startsWith('vchLedger-') ||
          highlightTarget.startsWith('vchAmount-')),
    );
    const vchRows = stageEl.querySelector('[data-keep-clear="voucher-rows"]');
    if (vchRows && highlightTarget !== 'accept' && !isDynamicVoucherTarget) {
      obstacles.push(toRelativeRect(vchRows, stageRect));
    }
    const vchNarration = stageEl.querySelector('[data-keep-clear="voucher-narration"]');
    if (vchNarration && highlightTarget !== 'vchNarration' && highlightTarget !== 'vchAcceptPopup') {
      obstacles.push(toRelativeRect(vchNarration, stageRect));
    }
  }

  // TDS Outstandings report: keep the verified summary note unobstructed below the highlighted row.
  if (step.screenType === 'tds-outstandings') {
    const noteEl = stageEl.querySelector('[data-keep-clear="tds-report-note"]');
    if (noteEl) {
      obstacles.push(toRelativeRect(noteEl, stageRect));
    }
  }

  // Reports stacked menus: keep the left Company pane summary rows clear when placing left.
  if (
    step.screenType === 'display-more-reports' ||
    step.screenType === 'statutory-reports' ||
    step.screenType === 'tds-reports'
  ) {
    const leftPaneHeader = stageEl.querySelector('.border-r');
    if (leftPaneHeader && leftPaneHeader.children.length >= 3) {
      for (let i = 0; i < 3; i++) {
        obstacles.push(toRelativeRect(leftPaneHeader.children[i], stageRect));
      }
    }
  }

  return { obstacles, anchorRightOf, secondaryBelowRect, preferGentleBend };
}

export const WalkthroughOverlay: React.FC<WalkthroughOverlayProps> = ({
  step,
  stepIndex,
  totalSteps,
  stepLabel,
  highlightTarget,
  stageRef,
  validationError,
  popupStateKey = '',
  onHotspotClick,
  hintVisible = false,
  onToggleHint,
  noteText,
}) => {
  const { top, left, width, height } = step.hotspot;
  const isScreenshotStep = Boolean(step.screenshotUrl);
  const cardRef = useRef<HTMLDivElement>(null);
  const hotspotRef = useRef<HTMLButtonElement>(null);
  const [layout, setLayout] = useState<WalkthroughLayoutResult | null>(null);
  const [stageSize, setStageSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });

  useLayoutEffect(() => {
    const updateLayout = () => {
      const stageEl = stageRef.current;
      const cardEl = cardRef.current;
      if (!stageEl || !cardEl) {
        setLayout(null);
        return;
      }

      // Explicitly target the active control via data-walkthrough-target so duplicate labels
      // (such as "Create" on Gateway vs inside the open Company menu) are never confused.
      const targetEl = isScreenshotStep
        ? hotspotRef.current
        : highlightTarget
          ? stageEl.querySelector<HTMLElement>(`[data-walkthrough-target="${highlightTarget}"]`)
          : stageEl.querySelector<HTMLElement>('.tally-target-active, .tally-target-active-inset');

      if (!targetEl) {
        setLayout(null);
        return;
      }

      const stageRect = stageEl.getBoundingClientRect();
      const cardRect = cardEl.getBoundingClientRect();
      const openYesNoEl = stageEl.querySelector<HTMLElement>('[data-keep-clear="yesno-popup"]');
      const arrowAnchorEl =
        openYesNoEl &&
        (highlightTarget === 'enableGst' ||
          highlightTarget === 'enableTds' ||
          highlightTarget === 'setAlterPersonResp' ||
          highlightTarget === 'ledgerIsTdsDeductible')
          ? openYesNoEl
          : targetEl;
      const targetRect = toRelativeRect(arrowAnchorEl, stageRect);
      const isInsetTarget = highlightTarget === 'accept';

      const { obstacles, anchorRightOf, secondaryBelowRect, preferGentleBend } =
        collectObstacles(stageEl, stageRect, step, targetEl, highlightTarget);

      setStageSize({ w: stageRect.width, h: stageRect.height });
      setLayout(
        computeCardAndArrowLayout({
          stageWidth: stageRect.width,
          stageHeight: stageRect.height,
          target: targetRect,
          cardWidth: cardRect.width || 236,
          cardHeight: cardRect.height || 86,
          obstacles,
          anchorRightOf,
          preferredSides: getPreferredSides(step, highlightTarget),
          isInsetTarget,
          tipGap: isInsetTarget ? 5 : 6,
          cardOffset: isInsetTarget ? 22 : 24,
          margin: 12,
          preferGentleBend,
          secondaryBelowRect,
        }),
      );
    };

    const rafId = window.requestAnimationFrame(updateLayout);
    // Re-measure once more shortly after screen/menu paint settles
    const settleTimer = window.setTimeout(updateLayout, 40);

    const stageEl = stageRef.current;
    const cardEl = cardRef.current;
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => updateLayout())
        : null;
    if (ro && stageEl) ro.observe(stageEl);
    if (ro && cardEl) ro.observe(cardEl);

    window.addEventListener('resize', updateLayout);
    document.addEventListener('fullscreenchange', updateLayout);

    const vv = window.visualViewport;
    vv?.addEventListener('resize', updateLayout);
    vv?.addEventListener('scroll', updateLayout);

    // Watch browser zoom (devicePixelRatio) changes
    let dprMedia: MediaQueryList | null = null;
    const bindDprListener = () => {
      if (typeof window.matchMedia !== 'function') return;
      if (dprMedia) dprMedia.removeEventListener('change', onDprChange);
      dprMedia = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
      dprMedia.addEventListener('change', onDprChange);
    };
    const onDprChange = () => {
      updateLayout();
      bindDprListener();
    };
    bindDprListener();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(settleTimer);
      ro?.disconnect();
      window.removeEventListener('resize', updateLayout);
      document.removeEventListener('fullscreenchange', updateLayout);
      vv?.removeEventListener('resize', updateLayout);
      vv?.removeEventListener('scroll', updateLayout);
      if (dprMedia) dprMedia.removeEventListener('change', onDprChange);
    };
  }, [highlightTarget, hintVisible, isScreenshotStep, noteText, popupStateKey, stageRef, step, validationError]);

  const markerId = `tally-arrow-${stepIndex}`;

  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      {/* Crisp 2px blue pointer arrow (clicks pass through completely) */}
      {layout && stageSize.w > 0 && stageSize.h > 0 && (
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${stageSize.w} ${stageSize.h}`}
          className="pointer-events-none absolute inset-0 w-full h-full z-20 overflow-visible"
        >
          <defs>
            <marker
              id={markerId}
              viewBox="0 0 8 8"
              refX="7.5"
              refY="4"
              markerWidth="8"
              markerHeight="8"
              markerUnits="userSpaceOnUse"
              orient="auto"
            >
              <path d="M 0.5 1 L 7.5 4 L 0.5 7 z" fill="#2563EB" />
            </marker>
          </defs>
          <path
            d={layout.arrow.d}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.88"
          />
          <path
            d={layout.arrow.d}
            fill="none"
            stroke="#2563EB"
            strokeWidth="2"
            strokeLinecap="round"
            markerEnd={`url(#${markerId})`}
          />
        </svg>
      )}

      {/* Percentage hotspot overlay is used ONLY for optional screenshot-backed steps. */}
      {isScreenshotStep && (
        <button
          ref={hotspotRef}
          type="button"
          onClick={onHotspotClick}
          aria-label={`Click highlighted area: ${step.title}`}
          title={`${step.title} (${step.shortcut})`}
          style={{
            top: `${top}%`,
            left: `${left}%`,
            width: `${width}%`,
            height: `${height}%`,
          }}
          className="pointer-events-auto absolute tally-target-active bg-transparent cursor-pointer focus:outline-none z-20"
        />
      )}

      {/* Light Peach Step Card (no navigation buttons) */}
      <div
        ref={cardRef}
        role="dialog"
        aria-label={`Step ${stepIndex + 1} instruction: ${step.title}`}
        data-placement-side={layout?.side ?? 'measuring'}
        style={
          layout
            ? { left: `${layout.cardLeft}px`, top: `${layout.cardTop}px` }
            : { left: '12px', top: '12px', visibility: 'hidden' }
        }
        className="pointer-events-auto absolute z-30 w-[236px] max-w-[calc(100%-24px)] rounded-[10px] bg-[#FFF1E5] border border-[#F2BA8C] shadow-[0_8px_22px_-6px_rgba(148,80,32,0.18),0_2px_6px_-2px_rgba(51,40,32,0.08)] px-3 py-2.5 text-[#332820]"
      >
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[11px] font-semibold text-[#945020] tabular-nums">
            {stepLabel ?? `Step ${stepIndex + 1} of ${totalSteps}`}
          </span>
          <kbd className="inline-flex items-center font-mono text-[10.5px] font-semibold text-[#332820] bg-[#FFF9F3] border border-[#E6C3A5] rounded px-1.5 py-0.5 leading-none shrink-0">
            {step.shortcut}
          </kbd>
        </div>

        <h3 className="text-[13.5px] font-bold text-[#332820] leading-tight mb-0.5">
          {step.title}
        </h3>
        <p className="text-[12px] leading-snug text-[#332820]">
          {step.instruction}
        </p>

        {noteText && (
          <p className="mt-1.5 px-2 py-1 rounded bg-[#FFF9F3] border border-[#E6C3A5] text-[10.5px] leading-snug text-[#7C4A22]">
            {noteText}
          </p>
        )}

        {step.hintText && onToggleHint && (
          <div className="mt-1.5 pt-1 border-t border-[#F2BA8C]/60">
            <button
              type="button"
              onClick={onToggleHint}
              className="text-[11px] font-semibold text-[#945020] hover:text-[#6E3610] underline underline-offset-2 cursor-pointer"
            >
              {hintVisible ? 'Hide hint' : 'Show hint'}
            </button>
            {hintVisible && (
              <p className="mt-1 text-[11px] leading-snug text-[#4A3423] font-medium whitespace-pre-line">
                {step.hintText}
              </p>
            )}
          </div>
        )}

        {validationError && (
          <p
            role="alert"
            className="mt-2 px-2 py-1.5 rounded-md bg-rose-50 border border-rose-200 text-rose-700 text-[11.5px] font-semibold leading-snug"
          >
            {validationError}
          </p>
        )}
      </div>
    </div>
  );
};
