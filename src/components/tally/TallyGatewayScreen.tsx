import React from 'react';

interface TallyGatewayScreenProps {
  companyName: string;
  showCompanyDropdown: boolean;
  highlightTarget?: string;
  onSelectCreateCompany?: () => void;
  onSelectFeatures?: () => void;
  onSelectGatewayCreate?: () => void;
  onSelectGatewayAlter?: () => void;
  onSelectGatewayVouchers?: () => void;
  onSelectGatewayReports?: () => void;
  allowUnguidedClicks?: boolean;
}

interface MenuEntry {
  prefix: string;
  hotkey: string;
  suffix: string;
  rightLabel?: string;
  active?: boolean;
  disabled?: boolean;
  target?: string;
  highlighted?: boolean;
  onClick?: () => void;
}

const GatewayRow: React.FC<MenuEntry> = ({
  prefix,
  hotkey,
  suffix,
  active,
  disabled,
  target,
  highlighted,
  onClick,
}) => (
  <button
    type="button"
    data-walkthrough-target={target}
    disabled={disabled}
    onClick={onClick}
    className={`w-full text-left px-7 py-[1.5px] text-[11px] leading-[1.35] transition-colors ${
      active || highlighted
        ? 'bg-[#ffc93c] text-[#111827] font-medium'
        : disabled
          ? 'text-[#94a3b8] cursor-default'
          : 'text-[#111827] hover:bg-[#cde3f5]'
    } ${highlighted ? 'tally-target-active font-semibold cursor-pointer' : ''}`}
  >
    {prefix}
    <span className={active || highlighted ? 'text-[#111827] font-semibold' : 'text-[#1d5b91] font-semibold'}>
      {hotkey}
    </span>
    {suffix}
  </button>
);

export const TallyGatewayScreen: React.FC<TallyGatewayScreenProps> = ({
  companyName,
  showCompanyDropdown,
  highlightTarget,
  onSelectCreateCompany,
  onSelectFeatures,
  onSelectGatewayCreate,
  onSelectGatewayAlter,
  onSelectGatewayVouchers,
  onSelectGatewayReports,
  allowUnguidedClicks = false,
}) => {
  const displayCompany = companyName.trim() || 'Tavish Electronics';

  return (
    <div className="relative flex-1 flex bg-white overflow-hidden tally-stage-font select-none">
      {/* Left pane: Period, Date, Selected Companies */}
      <div className="w-[49.8%] border-r border-[#bfd6e8] px-3 pt-4 flex flex-col">
        <div className="flex items-start justify-between text-[10.5px] pb-3">
          <div>
            <div className="text-[#1d5b91] font-semibold text-[9.5px] tracking-wide">
              CURRENT PERIOD
            </div>
            <div className="font-bold text-[#111827] mt-0.5 tabular-nums">
              1-Apr-26 to 31-Mar-27
            </div>
          </div>
          <div className="text-right">
            <div className="text-[#1d5b91] font-semibold text-[9.5px] tracking-wide">
              CURRENT DATE
            </div>
            <div className="font-bold text-[#111827] mt-0.5 tabular-nums">
              Wednesday, 1-Apr-2026
            </div>
          </div>
        </div>

        <div className="border-t border-b border-[#7fb2d4] py-1 flex items-center justify-between text-[9.5px] font-semibold text-[#1d5b91] tracking-wide">
          <span>NAME OF COMPANY</span>
          <span>DATE OF LAST ENTRY</span>
        </div>

        <div className="pt-2 flex items-center justify-between text-[11px] text-[#111827] font-bold">
          <span className="truncate">{displayCompany}</span>
          <span className="text-[10.5px] font-semibold text-[#111827]">(Schedule Backup)</span>
          <span className="tabular-nums">1-Apr-26</span>
        </div>
      </div>

      {/* Right pane: Gateway of Tally centered pale-blue menu box */}
      <div className="w-[50.2%] flex items-center justify-center bg-white">
        <div className="w-[42%] min-w-[205px] bg-[#dfeef9] border border-[#9fc4de] shadow-sm">
          <div className="bg-[#2c649c] text-white text-center py-1 text-[11.5px] font-medium">
            Gateway of Tally
          </div>

          <div className="py-2.5 space-y-2.5">
            <div>
              <div className="px-7 text-[9px] font-semibold text-[#3f75a5] tracking-wider mb-0.5">
                MASTERS
              </div>
              <GatewayRow
                prefix=""
                hotkey="C"
                suffix="reate"
                active={!highlightTarget || highlightTarget === 'gwCreate' || highlightTarget === 'kCompany' || highlightTarget === 'menuCreate' || highlightTarget === 'menuFeatures'}
                target="gwCreate"
                highlighted={highlightTarget === 'gwCreate'}
                onClick={
                  highlightTarget === 'gwCreate' || allowUnguidedClicks
                    ? onSelectGatewayCreate
                    : undefined
                }
              />
              <GatewayRow
                prefix=""
                hotkey="A"
                suffix="lter"
                target="gwAlter"
                highlighted={highlightTarget === 'gwAlter'}
                onClick={
                  highlightTarget === 'gwAlter' || allowUnguidedClicks
                    ? onSelectGatewayAlter
                    : undefined
                }
              />
              <GatewayRow prefix="C" hotkey="H" suffix="art of Accounts" />
            </div>

            <div>
              <div className="px-7 text-[9px] font-semibold text-[#3f75a5] tracking-wider mb-0.5">
                TRANSACTIONS
              </div>
              <GatewayRow
                prefix=""
                hotkey="V"
                suffix="ouchers"
                target="gwVouchers"
                highlighted={highlightTarget === 'gwVouchers'}
                onClick={
                  highlightTarget === 'gwVouchers' || allowUnguidedClicks
                    ? onSelectGatewayVouchers
                    : undefined
                }
              />
              <GatewayRow prefix="Day Boo" hotkey="K" suffix="" />
            </div>

            <div>
              <div className="px-7 text-[9px] font-semibold text-[#3f75a5] tracking-wider mb-0.5">
                UTILITIES
              </div>
              <GatewayRow prefix="Ba" hotkey="N" suffix="king" />
            </div>

            <div>
              <div className="px-7 text-[9px] font-semibold text-[#3f75a5] tracking-wider mb-0.5">
                REPORTS
              </div>
              <GatewayRow prefix="" hotkey="B" suffix="alance Sheet" />
              <GatewayRow prefix="" hotkey="P" suffix="rofit & Loss A/c" />
              <GatewayRow prefix="" hotkey="S" suffix="tock Summary" />
              <GatewayRow prefix="" hotkey="R" suffix="atio Analysis" />
            </div>

            <div className="pt-0.5">
              <GatewayRow
                prefix=""
                hotkey="D"
                suffix="isplay More Reports"
                target="gwDisplayMoreReports"
                highlighted={highlightTarget === 'gwDisplayMoreReports'}
                onClick={highlightTarget === 'gwDisplayMoreReports' ? onSelectGatewayReports : undefined}
              />
              <GatewayRow prefix="Dashb" hotkey="O" suffix="ard" />
              <GatewayRow prefix="" hotkey="Q" suffix="uit" />
              <GatewayRow prefix="" hotkey="G" suffix="STR-9 Working" />
            </div>
          </div>
        </div>
      </div>

      {/* Dimmed overlay + K: Company dropdown */}
      {showCompanyDropdown && (
        <div className="absolute inset-0 bg-[#64748b]/45 z-10 flex items-start">
          <div
            className="ml-[13%] w-[14.2%] min-w-[155px] bg-[#dfeef9] border border-[#8fb9d9] shadow-lg text-[11px] py-0.5"
            role="menu"
            aria-label="Company menu"
          >
            <button
              type="button"
              data-walkthrough-target="menuCreate"
              onClick={onSelectCreateCompany}
              className={`w-full text-left px-3 py-[2px] bg-[#ffc93c] text-[#111827] font-medium flex items-center justify-between cursor-pointer ${
                highlightTarget === 'menuCreate' ? 'tally-target-active' : ''
              }`}
            >
              <span>Create</span>
            </button>
            <button
              type="button"
              className="w-full text-left px-3 py-[2px] hover:bg-[#cde3f5] text-[#111827] flex items-center justify-between"
            >
              <span>
                <span className="text-[#1d5b91] font-semibold">A</span>lter
              </span>
            </button>
            <button
              type="button"
              className="w-full text-left px-3 py-[2px] hover:bg-[#cde3f5] text-[#111827] flex items-center justify-between"
            >
              <span>
                Chan<span className="text-[#1d5b91] font-semibold">G</span>e
              </span>
              <span className="text-[#1d5b91] text-[10px]">F3</span>
            </button>
            <button
              type="button"
              className="w-full text-left px-3 py-[2px] hover:bg-[#cde3f5] text-[#111827] flex items-center justify-between"
            >
              <span>
                <span className="text-[#1d5b91] font-semibold">S</span>elect
              </span>
              <span className="text-[#1d5b91] text-[10px]">Alt+F3</span>
            </button>
            <button
              type="button"
              className="w-full text-left px-3 py-[2px] hover:bg-[#cde3f5] text-[#111827] flex items-center justify-between"
            >
              <span>
                S<span className="text-[#1d5b91] font-semibold">H</span>ut
              </span>
              <span className="text-[#1d5b91] text-[10px]">Ctrl+F3</span>
            </button>

            <div className="mt-2 mb-0.5 px-3 text-[8.5px] font-semibold text-[#3f75a5] tracking-wider">
              ONLINE ACCESS
            </div>
            {['COnnect', 'Disconnect', 'ConnectiVity Status', 'ReMote Access', 'Browser Access'].map(
              (item) => {
                const disabled = item === 'Disconnect' || item === 'ConnectiVity Status';
                return (
                  <div
                    key={item}
                    className={`px-3 py-[1.5px] text-[10.5px] ${
                      disabled ? 'text-[#94a3b8]' : 'text-[#111827]'
                    }`}
                  >
                    {item}
                  </div>
                );
              },
            )}

            <div className="mt-2 mb-0.5 px-3 text-[8.5px] font-semibold text-[#3f75a5] tracking-wider">
              CONFIGURE
            </div>
            <button
              type="button"
              data-walkthrough-target="menuFeatures"
              onClick={onSelectFeatures}
              className={`w-full text-left px-3 py-[2px] hover:bg-[#cde3f5] text-[#111827] flex items-center justify-between cursor-pointer ${
                highlightTarget === 'menuFeatures' ? 'tally-target-active' : ''
              }`}
            >
              <span>
                <span className="text-[#1d5b91] font-semibold">F</span>eatures
              </span>
              <span className="text-[#1d5b91] text-[10px] font-semibold">F11</span>
            </button>
            <div className="px-3 py-[1.5px] text-[10.5px] text-[#111827]">
              S<span className="text-[#1d5b91] font-semibold">E</span>curity
            </div>
            <div className="px-3 py-[1.5px] text-[10.5px] text-[#111827]">TallyVault</div>
            <div className="px-3 py-[1.5px] text-[10.5px] text-[#111827] pb-1">
              O<span className="text-[#1d5b91] font-semibold">N</span>line Access
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Authentic dimmed Gateway of Tally background shown behind Company Creation,
 * Master Creation (List of Masters), and Group Creation screens in real TallyPrime.
 */
export const TallyDimmedGatewayBackdrop: React.FC<{
  companyName?: string;
  financialYear?: string;
}> = ({ companyName, financialYear = '1-Apr-26 to 31-Mar-27' }) => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 overflow-hidden bg-[#a7afb8]/75 flex select-none tally-stage-font"
  >
    <div className="w-[49.8%] border-r border-[#8d96a1]/50 px-3 pt-4 opacity-30">
      <div className="flex items-start justify-between text-[10.5px] pb-3 text-[#2f3b49]">
        <div>
          <div className="font-semibold text-[9.5px] tracking-wide">CURRENT PERIOD</div>
          <div className="font-bold mt-0.5 tabular-nums">{financialYear}</div>
        </div>
        <div className="text-right">
          <div className="font-semibold text-[9.5px] tracking-wide">CURRENT DATE</div>
          <div className="font-bold mt-0.5 tabular-nums">1-Apr-26</div>
        </div>
      </div>
      <div className="border-t border-b border-[#64748b]/40 py-1 flex items-center justify-between text-[9.5px] font-semibold text-[#334155]">
        <span>NAME OF COMPANY</span>
        <span>DATE OF LAST ENTRY</span>
      </div>
      {companyName && (
        <div className="pt-2 flex items-center justify-between text-[11px] text-[#334155] font-bold">
          <span className="truncate">{companyName}</span>
          <span className="text-[10px]">(Schedule Backup)</span>
        </div>
      )}
    </div>
    <div className="w-[50.2%] flex items-center justify-center opacity-25">
      <div className="w-[42%] min-w-[205px] bg-[#9eb3c4] border border-[#738392]">
        <div className="bg-[#64798c] text-[#d5e0ea] text-center py-1 text-[11px] font-medium">
          Gateway of Tally
        </div>
        <div className="py-2.5 space-y-2 text-[10px] text-[#334155] px-6">
          <div>
            <div className="text-[8.5px] font-semibold mb-0.5">MASTERS</div>
            <div className="bg-[#bfb28b] px-1 -mx-1 font-medium">Create</div>
            <div>Alter</div>
            <div>Chart of Accounts</div>
          </div>
          <div>
            <div className="text-[8.5px] font-semibold mb-0.5">TRANSACTIONS</div>
            <div>Vouchers</div>
            <div>Day Book</div>
          </div>
          <div>
            <div className="text-[8.5px] font-semibold mb-0.5">UTILITIES</div>
            <div>Banking</div>
          </div>
          <div>
            <div className="text-[8.5px] font-semibold mb-0.5">REPORTS</div>
            <div>Balance Sheet</div>
            <div>Profit &amp; Loss A/c</div>
            <div>Stock Summary</div>
            <div>Ratio Analysis</div>
          </div>
          <div className="pt-0.5">
            <div>Display More Reports</div>
            <div>DashBoard</div>
          </div>
          <div className="pt-1">Quit</div>
        </div>
      </div>
    </div>
  </div>
);

