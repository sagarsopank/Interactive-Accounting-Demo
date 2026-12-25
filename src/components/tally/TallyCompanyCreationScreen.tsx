import React from 'react';
import { TallyDimmedGatewayBackdrop } from './TallyGatewayScreen';

interface TallyCompanyCreationScreenProps {
  formState: Record<string, string>;
  activeField?: string;
  highlightTarget?: string;
  isStateListOpen?: boolean;
  onToggleStateList?: () => void;
  onFieldChange: (key: string, value: string) => void;
  onTargetClick?: () => void;
}

export const TallyCompanyCreationScreen: React.FC<TallyCompanyCreationScreenProps> = ({
  formState,
  activeField,
  highlightTarget,
  isStateListOpen = false,
  onToggleStateList,
  onFieldChange,
  onTargetClick,
}) => {
  const inputClass = (field: string) =>
    `px-1 h-[19px] text-[11px] font-bold text-[#111827] outline-none border ${
      highlightTarget === field
        ? 'bg-[#fdf2c6] border-transparent tally-target-active'
        : activeField === field
          ? 'bg-[#fdf2c6] border-[#2c649c]'
          : 'bg-transparent border-transparent focus:bg-[#fdf2c6] focus:border-[#2c649c]'
    }`;

  return (
    <div className="relative flex-1 overflow-hidden tally-stage-font flex">
      <TallyDimmedGatewayBackdrop />
      {/* Main white Company Creation panel anchored top-left over dimmed Gateway */}
      <div
        data-keep-clear="company-form-panel"
        className="relative z-10 w-[61.6%] min-h-[58%] self-start bg-white border-r border-b border-[#64748b]/50 shadow-sm px-2.5 py-2 text-[11px] text-[#111827] flex flex-col justify-between gap-2"
      >
        <div>
          {/* Data path */}
          <div className="flex items-center pb-2.5 border-b border-[#cbd5e1] mb-2">
            <span className="w-[18%] min-w-[100px] text-[10.5px]">Company Data Path</span>
            <span className="mr-1">:</span>
            <span className="font-bold text-[10.5px]">C:\Users\Public\TallyPrime\data</span>
          </div>

          {/* Two columns: left company identity, right financial year */}
          <div className="grid grid-cols-[1.18fr_0.82fr] gap-4">
            <div className="space-y-1">
              <div className="flex items-center">
                <label htmlFor="tally-company-name" className="w-[36%] text-[10.5px]">
                  Company Name
                </label>
                <span className="mr-1">:</span>
                <input
                  id="tally-company-name"
                  data-walkthrough-target="companyName"
                  type="text"
                  value={formState.companyName || ''}
                  onChange={(e) => {
                    onFieldChange('companyName', e.target.value);
                    if (!formState.mailingName || formState.mailingName === formState.companyName) {
                      onFieldChange('mailingName', e.target.value);
                    }
                  }}
                  placeholder="_"
                  className={`flex-1 min-w-0 ${inputClass('companyName')}`}
                />
              </div>

              <div className="flex items-center">
                <label htmlFor="tally-mailing-name" className="w-[36%] text-[10.5px]">
                  Mailing Name
                </label>
                <span className="mr-1">:</span>
                <input
                  id="tally-mailing-name"
                  type="text"
                  value={formState.mailingName || ''}
                  onChange={(e) => onFieldChange('mailingName', e.target.value)}
                  className={`flex-1 min-w-0 ${inputClass('mailingName')}`}
                />
              </div>

              <div className="flex items-start">
                <label htmlFor="tally-address" className="w-[36%] text-[10.5px] pt-0.5">
                  Address
                </label>
                <span className="mr-1 pt-0.5">:</span>
                <input
                  id="tally-address"
                  data-walkthrough-target="address"
                  type="text"
                  value={formState.address || ''}
                  onChange={(e) => onFieldChange('address', e.target.value)}
                  className={`flex-1 min-w-0 ${inputClass('address')}`}
                />
              </div>

              <div className="h-4" />

              <div className="flex items-center">
                <label htmlFor="tally-state" className="w-[36%] text-[10.5px]">
                  State
                </label>
                <span className="mr-1">:</span>
                <button
                  id="tally-state"
                  data-walkthrough-target="state"
                  type="button"
                  role="combobox"
                  aria-expanded={isStateListOpen}
                  aria-haspopup="listbox"
                  aria-label="State"
                  onClick={onToggleStateList}
                  className={`flex-1 min-w-0 text-left flex items-center justify-between cursor-pointer ${
                    isStateListOpen
                      ? 'px-1 h-[19px] text-[11px] font-bold text-[#111827] bg-white border border-[#2c649c] outline-none'
                      : inputClass('state')
                  }`}
                >
                  <span className="truncate">
                    {(formState.state || 'Not Applicable') === 'Not Applicable'
                      ? '♦ Not Applicable'
                      : formState.state}
                  </span>
                </button>
              </div>

              <div className="flex items-center">
                <span className="w-[36%] text-[10.5px]">Country</span>
                <span className="mr-1">:</span>
                <span className="font-bold px-1">{formState.country || 'India'}</span>
              </div>

              <div className="flex items-center">
                <label htmlFor="tally-pincode" className="w-[36%] text-[10.5px]">
                  Pincode
                </label>
                <span className="mr-1">:</span>
                <input
                  id="tally-pincode"
                  type="text"
                  value={formState.pincode || ''}
                  onChange={(e) => onFieldChange('pincode', e.target.value)}
                  className={`w-[40%] ${inputClass('pincode')}`}
                />
              </div>

              <div className="flex items-center">
                <label htmlFor="tally-mobile" className="w-[36%] text-[10.5px]">
                  Mobile
                </label>
                <span className="mr-1">:</span>
                <span className="font-bold text-[10.5px] mr-1">+91 -</span>
                <input
                  id="tally-mobile"
                  type="text"
                  value={formState.mobile || ''}
                  onChange={(e) => onFieldChange('mobile', e.target.value)}
                  className={`flex-1 min-w-0 ${inputClass('mobile')}`}
                />
              </div>

              <div className="flex items-center">
                <label htmlFor="tally-email" className="w-[36%] text-[10.5px]">
                  E-mail
                </label>
                <span className="mr-1">:</span>
                <input
                  id="tally-email"
                  data-walkthrough-target="email"
                  type="text"
                  value={formState.email || ''}
                  onChange={(e) => onFieldChange('email', e.target.value)}
                  className={`flex-1 min-w-0 ${inputClass('email')}`}
                />
              </div>
            </div>

            <div className="space-y-1 self-start" data-keep-clear="fy-dates">
              <div className="flex items-center">
                <span className="w-[62%] text-[10.5px]">Financial year beginning from</span>
                <span className="mr-1">:</span>
                <button
                  id="tally-fy-from"
                  data-walkthrough-target="fyFrom"
                  type="button"
                  onClick={highlightTarget === 'fyFrom' ? onTargetClick : undefined}
                  className={`font-bold px-1 h-[19px] leading-[17px] tabular-nums whitespace-nowrap shrink-0 border text-left ${
                    highlightTarget === 'fyFrom'
                      ? 'bg-[#fdf2c6] border-transparent tally-target-active cursor-pointer'
                      : activeField === 'fyFrom'
                        ? 'bg-[#fdf2c6] border-[#2c649c]'
                        : 'border-transparent cursor-default'
                  }`}
                >
                  {formState.fyFrom || '1-Apr-26'}
                </button>
              </div>

              <div className="flex items-center">
                <span className="w-[62%] text-[10.5px]">Books beginning from</span>
                <span className="mr-1">:</span>
                <span className="font-bold px-1 tabular-nums whitespace-nowrap shrink-0 border border-transparent">
                  {formState.booksFrom || '1-Apr-26'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Base Currency Footer */}
        <div
          data-keep-clear="company-base-currency"
          className="border-t border-[#cbd5e1] pt-1.5 space-y-0.5 text-[10.5px]"
        >
          <div className="flex items-center">
            <span className="w-[18%] min-w-[100px]">Base Currency symbol</span>
            <span className="mr-1">:</span>
            <span className="font-bold">₹</span>
          </div>
          <div className="flex items-center">
            <span className="w-[18%] min-w-[100px]">Formal name</span>
            <span className="mr-1">:</span>
            <span className="font-bold">INR</span>
          </div>
        </div>
      </div>
    </div>
  );
};
